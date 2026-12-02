"""Nguồn/preview dùng ảnh tổng hợp và camera giả; không mở thiết bị vật lý."""

import asyncio
from dataclasses import replace
import threading
import time
from types import SimpleNamespace

import cv2
import numpy as np
import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from ai_engine.camera_sources import CameraDevice, CameraSource
from ai_engine.video_capture import Frame, VideoCapture
from backend.app.catalog import Catalog
from backend.app.config import AppConfig
from backend.app.errors import DomainError
from backend.app.main import create_app
from backend.app.preview import PreviewFrame, PreviewStore, encode_preview
from .conftest import create, wait_terminal, FakeFactory


def image_source(application):
    path = application.state.config.source_root / "scene.png"
    cv2.imwrite(str(path), np.full((80, 160, 3), 180, dtype=np.uint8))
    return {"videoSource": "scene.png", "sourceType": "image", "consentConfirmed": True}


def wait_preview(client, owner, *, ended=False):
    deadline = time.monotonic() + 3
    while time.monotonic() < deadline:
        value = client.get(f"/api/v1/previews/{owner}").json()
        if value["status"] in {"completed", "failed"} if ended else value.get("frameIndex") is not None:
            return value
        time.sleep(.01)
    raise AssertionError(value)


def test_inventory_does_not_open_capture(client, monkeypatch):
    monkeypatch.setattr("ai_engine.camera_sources.enumerate_cameras", lambda: [CameraDevice(3, "Camera giả", "a" * 64)])
    monkeypatch.setattr(cv2, "VideoCapture", lambda *a: pytest.fail("GET danh sách không được bật camera"))
    data = client.get("/api/v1/cameras").json()
    assert data["enabled"] is False and data["enumerationSupported"] is True
    assert data["devices"][0]["sourceId"] == "webcam:3"
    assert data["devices"][0]["captureStatus"] == "not_tested"


def test_inventory_failure_is_not_fake_empty_success(client, monkeypatch):
    def fail():
        raise OSError("private-device-path")
    monkeypatch.setattr("ai_engine.camera_sources.enumerate_cameras", fail)
    value = client.get("/api/v1/cameras").json()
    assert not value["enumerationSupported"] and value["errorCode"] == "CAMERA_ENUMERATION_UNAVAILABLE"
    assert "private" not in str(value)


def test_source_check_reads_real_image_and_releases(client, application):
    response = client.post("/api/v1/sources/check", json=image_source(application))
    assert response.status_code == 200
    value = response.json()
    assert (value["width"], value["height"], value["sourceFps"]) == (160, 80, 0)
    assert value["readable"] and value["frameIndex"] == value["offsetMs"] == 0
    assert not application.state.services.sources.busy()


@pytest.mark.parametrize("body,status", [
    ({"videoSource": "../secret.avi", "sourceType": "video", "consentConfirmed": True}, 422),
    ({"videoSource": "webcam:1", "sourceType": "webcam", "consentConfirmed": True, "activateWebcam": True}, 403),
    ({"videoSource": "synthetic.avi", "sourceType": "video", "consentConfirmed": False}, 422),
    ({"videoSource": "synthetic.avi", "sourceType": "video", "consentConfirmed": True}, 409),
])
def test_source_checks_reject_unsafe_or_unreadable_input(client, body, status):
    response = client.post("/api/v1/sources/check", json=body)
    assert response.status_code == status and set(response.json()) == {"error"}


def test_source_preview_jpeg_mjpeg_and_no_ai(client, application, factory):
    before = factory.created
    value = client.post("/api/v1/previews", json=image_source(application))
    assert value.status_code == 202
    owner = value.json()["previewId"]
    result = wait_preview(client, owner, ended=True)
    assert result["status"] == "completed" and result["overlayRendered"] is False
    jpeg = client.get(f"/api/v1/previews/{owner}/frame.jpg", headers={"Origin": "http://localhost:5173"})
    assert jpeg.status_code == 200 and jpeg.content.startswith(b"\xff\xd8")
    decoded = cv2.imdecode(np.frombuffer(jpeg.content, np.uint8), cv2.IMREAD_COLOR)
    assert decoded.shape[:2] == (480, 960)
    assert jpeg.headers["X-Frame-Index"] == "0" and jpeg.headers["Cache-Control"] == "no-store"
    assert "X-Frame-Index" in jpeg.headers["access-control-expose-headers"]
    stream = client.get(f"/api/v1/previews/{owner}/stream.mjpeg")
    assert stream.status_code == 200 and "boundary=frame" in stream.headers["content-type"]
    assert b"X-Frame-Index: 0" in stream.content and b"--frame--" in stream.content
    assert len(application.state.services.sources.store.clients) == 0 and factory.created == before
    assert client.get(f"/api/v1/previews/{owner}/frame.jpg?frame_index=1").status_code == 409
    assert client.post(f"/api/v1/previews/{owner}/stop").status_code == 200
    assert client.get(f"/api/v1/previews/{owner}/frame.jpg").status_code == 404


def test_preview_explicit_stop_and_source_exclusion(client, application):
    body = image_source(application)
    entered, released = threading.Event(), threading.Event()

    class SlowCapture:
        def __init__(self, *a, **kw): pass
        def __enter__(self):
            entered.set()
            self.fps = 30
            return self
        def read(self):
            released.wait(2)
            return None
        def __exit__(self, *a): released.set()

    application.state.services.sources.capture_factory = SlowCapture
    owner = client.post("/api/v1/previews", json=body).json()["previewId"]
    assert entered.wait(1)
    identifier = create(client)["sessionId"]
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code == 409
    assert client.post("/api/v1/previews", json=body).status_code == 409
    assert client.post("/api/v1/sources/check", json=body).status_code == 409
    assert client.post(f"/api/v1/previews/{owner}/stop").json()["status"] == "stopping"
    released.set()
    assert wait_preview(client, owner, ended=True)["status"] == "completed"


def test_probe_excludes_another_source_until_capture_released(client, application):
    manager = application.state.services.sources
    manager.inspection_active = True
    try:
        identifier = create(client)["sessionId"]
        assert client.post(f"/api/v1/sessions/{identifier}/start").status_code == 409
    finally:
        manager.inspection_active = False


def test_active_ai_excludes_preview_and_probe(client, application, factory):
    factory.frames, factory.delay = 100, .01
    identifier = create(client)["sessionId"]
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code == 202
    body = image_source(application)
    assert client.post("/api/v1/previews", json=body).status_code == 409
    assert client.post("/api/v1/sources/check", json=body).status_code == 409
    client.post(f"/api/v1/sessions/{identifier}/stop")
    wait_terminal(client, identifier)


def test_preview_failure_and_unknown_resource_are_explicit(client, application):
    value = client.post("/api/v1/previews", json={"videoSource": "synthetic.avi", "sourceType": "video", "consentConfirmed": True})
    owner = value.json()["previewId"]
    state = wait_preview(client, owner, ended=True)
    assert state["status"] == "failed" and state["errorCode"] == "SOURCE_READ_FAILED"
    assert client.get("/api/v1/previews/missing").status_code == 404
    identifier = create(client)["sessionId"]
    assert client.get(f"/api/v1/sessions/{identifier}/preview.jpg").status_code == 409


def test_preview_ttl_capacity_no_late_publish_and_size_limit(tmp_path):
    config = replace(AppConfig(data_dir=tmp_path), preview_ttl_s=.01, max_preview_clients=1)
    store = PreviewStore(config)
    frame = PreviewFrame(b"jpeg", 0, 0, 100, 50, True)
    store.begin("one")
    store.put("one", frame)
    lease = store.reserve()
    with pytest.raises(DomainError) as error: store.reserve()
    assert error.value.status == 429
    lease.close()
    lease.close()
    store.updated -= 1
    with pytest.raises(DomainError): store.get("one")
    assert store.frame is None
    store.finish("one", clear=True)
    store.put("one", frame)
    assert store.frame is None
    with pytest.raises(ValueError): store.put("one", replace(frame, jpeg=b"0" * (config.preview_max_bytes + 1)))


def test_mjpeg_client_disconnect_releases_lease(tmp_path):
    store = PreviewStore(AppConfig(data_dir=tmp_path))
    store.begin("source")
    store.put("source", PreviewFrame(b"jpeg", 0, 0, 1, 1, False))
    class Request:
        async def is_disconnected(self): return True
    async def exercise():
        lease = store.reserve()
        stream = store.mjpeg("source", Request(), lease)
        chunks = [item async for item in stream]
        assert chunks == [b"--frame--\r\n"] and not store.clients
    asyncio.run(exercise())


def test_camera_token_selection_and_recheck_before_dshow_open(tmp_path, monkeypatch):
    device = CameraDevice(2, "Thiết bị tổng hợp", "b" * 64)
    monkeypatch.setattr("ai_engine.camera_sources.enumerate_cameras", lambda: [device])
    catalog = Catalog(replace(AppConfig(data_dir=tmp_path), webcam_enabled=True))
    with pytest.raises(DomainError) as err:
        catalog.resolve_source("webcam:2", "webcam", True, "a" * 64)
    assert err.value.code == "CAMERA_SELECTION_CHANGED"
    source = catalog.resolve_source("webcam:2", "webcam", True, device.device_token)
    calls = []
    class Capture:
        def isOpened(self): return True
        def get(self, prop): return 30
        def read(self): return False, None
        def release(self): calls.append("released")
    monkeypatch.setattr(cv2, "VideoCapture", lambda index, backend: calls.append((index, backend)) or Capture())
    with VideoCapture(source, allow_webcam=True) as capture:
        with pytest.raises(OSError): capture.read()
    assert calls == [(2, cv2.CAP_DSHOW), "released"]
    monkeypatch.setattr("ai_engine.camera_sources.enumerate_cameras", lambda: [])
    with pytest.raises(OSError): VideoCapture(source, allow_webcam=True).open()
    assert len(calls) == 2


def test_preview_encoding_preserves_aspect_ratio_and_maximum_width(tmp_path):
    config = AppConfig(data_dir=tmp_path)
    frame = encode_preview(np.zeros((1000, 2000, 3), np.uint8), 7, 123, config, overlay_rendered=True)
    assert (frame.width, frame.height, frame.frame_index, frame.offset_ms) == (960, 480, 7, 123)
    assert frame.overlay_rendered and len(frame.jpeg) < config.preview_max_bytes


def test_websocket_invalid_message_and_oversize(client):
    identifier = create(client)["sessionId"]
    with client.websocket_connect(f"/ws/v1/sessions/{identifier}") as ws:
        ws.receive_json()
        ws.send_text("start webcam")
        assert ws.receive_json()["data"]["code"] == "INVALID_MESSAGE"
        ws.send_text("x" * 1025)
        with pytest.raises(WebSocketDisconnect) as err: ws.receive_json()
        assert err.value.code == 1009


def test_consumer_survives_metadata_failure_when_recording_error_also_fails(client, application, factory, monkeypatch):
    services = application.state.services
    original = services.consume_worker_item
    failed = []
    factory.frames, factory.delay = 100, .005
    def consume(owner, kind, data, queued):
        if kind == "frame" and not failed:
            failed.append(True)
            raise OSError("temporary-database-failure-private-path")
        return original(owner, kind, data, queued)
    def fail_to_record(*a):
        raise OSError("database-also-unavailable")
    monkeypatch.setattr(services, "consume_worker_item", consume)
    monkeypatch.setattr(services, "fail_session", fail_to_record)
    identifier = create(client)["sessionId"]
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code == 202
    value = wait_terminal(client, identifier)
    assert value["status"] == "failed" and value["stopReason"] == "metadata_error"
    assert application.state.worker.finished.wait(1)
    assert application.state.worker.active_id is None and factory.created == factory.closed


def test_openapi_error_and_preview_media_types_match_runtime(client):
    schema = client.get("/openapi.json").json()
    error = schema["paths"]["/api/v1/sessions"]["post"]["responses"]["422"]["content"]["application/json"]["schema"]
    assert error["$ref"].endswith("/ErrorRead")
    content = schema["paths"]["/api/v1/sessions/{identifier}/preview.jpg"]["get"]["responses"]["200"]["content"]
    assert "image/jpeg" in content


def test_preview_duration_expires_and_releases_source(tmp_path):
    config = replace(AppConfig(data_dir=tmp_path/"data", source_root=tmp_path/"sources"), preview_duration_s=1)
    config.source_root.mkdir()
    cv2.imwrite(str(config.source_root/"image.png"), np.zeros((20, 20, 3), np.uint8))
    app = create_app(config, adapter_factory=FakeFactory(), catalog_factory=lambda c: Catalog(c, gpu_probe=lambda: False, check_weights=False))
    released = []
    class ContinuousCapture:
        fps = 30
        def __init__(self,*a,**kw): self.index = 0
        def __enter__(self): return self
        def read(self):
            self.index += 1
            return Frame(np.zeros((20,20,3),np.uint8),self.index,self.index/30)
        def __exit__(self,*a): released.append(True)
    with TestClient(app) as client:
        app.state.services.sources.capture_factory = ContinuousCapture
        owner = client.post("/api/v1/previews", json={"videoSource":"image.png","sourceType":"image","consentConfirmed":True}).json()["previewId"]
        state = wait_preview(client, owner, ended=True)
        assert state["status"] == "completed" and state["expiresInSeconds"] == 0 and released
