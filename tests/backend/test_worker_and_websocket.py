import asyncio
from dataclasses import replace
import time

from fastapi.testclient import TestClient
import pytest
from starlette.websockets import WebSocketDisconnect

from backend.app.catalog import Catalog
from backend.app.main import create_app
from backend.app.websocket import ConnectionManager
from .conftest import FakeFactory, create, wait_terminal


@pytest.mark.parametrize("fail_after", [None,2])
def test_initialization_or_inference_failure_is_explicit(config,fail_after):
    factory=FakeFactory(fail=fail_after is None,fail_after=fail_after)
    app=create_app(config,adapter_factory=factory,catalog_factory=lambda cfg:Catalog(cfg,gpu_probe=lambda:False,check_weights=False))
    with TestClient(app) as client:
        identifier=create(client)["sessionId"]
        assert client.post(f"/api/v1/sessions/{identifier}/start").status_code==202
        result=wait_terminal(client,identifier)
        assert result["status"]=="failed" and result["stopReason"]=="ai_error"
        assert factory.closed==1


def test_websocket_messages_disconnect_reconnect_and_invalid_id(client,application):
    identifier=create(client)["sessionId"]
    with client.websocket_connect(f"/ws/v1/sessions/{identifier}") as ws:
        first=ws.receive_json()
        assert first["type"]=="connection.status" and first["sequence"]==1
        client.post(f"/api/v1/sessions/{identifier}/start")
        messages=[]
        while True:
            value=ws.receive_json()
            messages.append(value)
            if value["type"]=="session.status" and value["data"]["status"] in {"completed","failed"}:
                break
        assert any(value["type"]=="event.created" for value in messages)
        assert any(value["type"]=="metrics.tick" for value in messages)
        assert [v["sequence"] for v in messages]==sorted(v["sequence"] for v in messages)
        event=next(v for v in messages if v["type"]=="event.created")
        assert set(event["data"])=={"event_id","session_id","event_type","start_offset_ms","end_offset_ms","confidence","review_status"}
    with client.websocket_connect(f"/ws/v1/sessions/{identifier}") as ws:
        assert ws.receive_json()["sequence"]==1
        ws.send_text("ping")
        assert ws.receive_json()["type"]=="heartbeat"
    with pytest.raises(WebSocketDisconnect) as exc:
        with client.websocket_connect("/ws/v1/sessions/missing"):
            pass
    assert exc.value.code==4404
    with pytest.raises(WebSocketDisconnect) as exc:
        with client.websocket_connect(f"/ws/v1/sessions/{identifier}",headers={"origin":"https://untrusted.example"}):
            pass
    assert exc.value.code==4403


def test_disconnect_does_not_stop_worker(client,factory):
    factory.frames=100
    identifier=create(client)["sessionId"]
    with client.websocket_connect(f"/ws/v1/sessions/{identifier}") as ws:
        ws.receive_json()
        client.post(f"/api/v1/sessions/{identifier}/start")
    assert client.get(f"/api/v1/sessions/{identifier}").json()["status"] in {"starting","running"}
    client.post(f"/api/v1/sessions/{identifier}/stop")
    assert wait_terminal(client,identifier)["status"]=="completed"


def test_stop_transaction_cannot_overwrite_worker_terminal_state(client, application, factory, monkeypatch):
    factory.frames = 100
    worker = application.state.worker
    original = worker.request_stop
    def delayed_stop():
        original()
        # Producer được phép kết thúc trong khi transaction stop chưa flush/commit.
        # Trạng thái terminal phải là ghi cuối, không bị stopping ghi đè.
        time.sleep(.1)
    monkeypatch.setattr(worker, "request_stop", delayed_stop)
    identifier = create(client)["sessionId"]
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code == 202
    assert client.post(f"/api/v1/sessions/{identifier}/stop").status_code == 200
    final = wait_terminal(client, identifier)
    assert final["status"] == "completed" and final["stopReason"] == "user"
    assert worker.finished.wait(1) and worker.active_id is None


def test_slow_client_queue_is_bounded_and_independent(config):
    async def scenario():
        manager=ConnectionManager(replace(config,ws_queue_size=2))
        slow=manager.subscribe("session")
        fast=manager.subscribe("session")
        for i in range(100):
            manager.publish("session","metrics.tick",{"value":i})
            await fast.queue.get()
        assert slow.queue.qsize()==2 and slow.dropped==98
        assert fast.dropped==0 and len(manager.clients)==2
        manager.remove(slow)
        manager.remove(fast)
        assert not manager.clients
    asyncio.run(scenario())


def test_send_timeout_releases_connection(config):
    class StalledSocket:
        async def accept(self): pass
        async def send_json(self, data): await asyncio.Event().wait()
        async def receive(self): await asyncio.Event().wait()
        async def close(self): pass
    async def scenario():
        manager=ConnectionManager(replace(config,send_timeout_s=.01))
        await asyncio.wait_for(manager.serve(StalledSocket(),"session"),1)
        assert not manager.clients
    asyncio.run(scenario())


def test_close_handshake_timeout_does_not_hold_connection(config):
    class Socket:
        async def accept(self): pass
        async def send_json(self, data): pass
        async def receive(self): return {"type": "websocket.disconnect"}
        async def close(self): await asyncio.Event().wait()
    async def scenario():
        manager = ConnectionManager(replace(config, send_timeout_s=.01))
        await asyncio.wait_for(manager.serve(Socket(), "session"), 1)
        assert not manager.clients
    asyncio.run(scenario())


def test_connection_count_is_bounded(config):
    from backend.app.errors import DomainError
    manager=ConnectionManager(replace(config,max_ws_clients=1))
    first=manager.subscribe("session")
    with pytest.raises(DomainError):
        manager.subscribe("session")
    manager.remove(first)
    assert not manager.clients


def test_many_sessions_release_single_worker(client,factory,application):
    factory.frames=2
    for _ in range(8):
        identifier=create(client)["sessionId"]
        assert client.post(f"/api/v1/sessions/{identifier}/start").status_code==202
        wait_terminal(client,identifier)
        deadline=time.monotonic()+2
        while application.state.worker.active_id and time.monotonic()<deadline:
            time.sleep(.005)
    assert factory.created==factory.closed==8
    assert not application.state.worker.thread.is_alive()
