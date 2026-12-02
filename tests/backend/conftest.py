"""Database riêng và adapter giả có provenance rõ; không dùng database của người dùng."""

from pathlib import Path
import threading
import time
from types import SimpleNamespace

from fastapi.testclient import TestClient
import pytest

from backend.app.catalog import Catalog
from backend.app.config import AppConfig
from backend.app.main import create_app


class FakeFactory:
    def __init__(self, *, frames=8, delay=0.005, fail=False, fail_after=None):
        self.frames, self.delay, self.fail, self.fail_after = frames, delay, fail, fail_after
        self.created = self.closed = 0
        self.thread_ids = []

    def __call__(self):
        factory = self
        factory.created += 1

        class Adapter:
            is_mock = True

            def results(self, source, processing, stop):
                factory.thread_ids.append(threading.get_ident())
                try:
                    if factory.fail:
                        raise RuntimeError("synthetic initialization failure")
                    yield None
                    for index in range(factory.frames):
                        if stop.wait(factory.delay):
                            break
                        if index % processing.frame_step:
                            continue
                        if factory.fail_after is not None and index >= factory.fail_after:
                            raise RuntimeError("synthetic inference failure")
                        detections = []
                        if index < 3 or 5 <= index < 7:
                            detections.append(SimpleNamespace(class_name="cell phone", confidence=.8, bbox=(10,10,20,20)))
                        if index < 5:
                            detections += [SimpleNamespace(class_name="person", confidence=.9, bbox=(0,0,40,40)) for _ in range(2)]
                        yield SimpleNamespace(frame_index=index, timestamp=index/10, fps=50.0,
                                              processing_time={"total_ms":20.0,"yolo_inference_ms":10.0,"pose_ms":0.0},
                                              frame_size=(100,100), detections=detections)
                finally:
                    factory.closed += 1

        return Adapter()


@pytest.fixture
def config(tmp_path):
    sources = tmp_path / "sources"
    sources.mkdir()
    (sources / "synthetic.avi").write_bytes(b"mock-only video marker")
    return AppConfig(data_dir=tmp_path / "data", source_root=sources, worker_queue_size=2, ws_queue_size=3,
                     ws_interval_s=.005, heartbeat_s=.05, send_timeout_s=.1, shutdown_timeout_s=3)


@pytest.fixture
def factory():
    return FakeFactory()


@pytest.fixture
def application(config, factory):
    return create_app(config, adapter_factory=factory, catalog_factory=lambda value: Catalog(value, gpu_probe=lambda: False, check_weights=False))


@pytest.fixture
def client(application):
    with TestClient(application) as client:
        yield client


def create(client, **changes):
    body = {"name":"Phiên mô phỏng", "videoSource":"synthetic.avi", "consentConfirmed": True}
    body.update(changes)
    response = client.post("/api/v1/sessions", json=body)
    assert response.status_code == 201, response.text
    return response.json()


def wait_terminal(client, identifier, timeout=8):
    deadline=time.monotonic()+timeout
    while time.monotonic()<deadline:
        response=client.get(f"/api/v1/sessions/{identifier}")
        assert response.status_code==200, response.text
        if response.json()["status"] in {"completed","failed"}:
            return response.json()
        time.sleep(.01)
    raise AssertionError("Worker không kết thúc trong thời hạn test")
