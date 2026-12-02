"""Cấu hình camera và thứ tự ưu tiên; không mở camera vật lý."""

import cv2
from fastapi.testclient import TestClient
import pytest

from ai_engine.camera_sources import CameraDevice, CameraSource
from backend.app import config as config_module
from backend.app.catalog import Catalog
from backend.app.config import AppConfig
from backend.app.errors import DomainError
from backend.app.main import create_app


@pytest.fixture
def config_root(tmp_path, monkeypatch):
    monkeypatch.setattr(config_module, "ROOT", tmp_path)
    monkeypatch.delenv("AEG_WEBCAM_ENABLED", raising=False)
    return tmp_path


def test_default_is_closed_and_example_is_not_an_active_config(config_root):
    (config_root / ".env.example").write_text("AEG_WEBCAM_ENABLED=true\n", encoding="utf-8")
    assert AppConfig.from_env().webcam_enabled is False


def test_local_dotenv_enables_permission(config_root):
    (config_root / ".env").write_text("AEG_WEBCAM_ENABLED=true\n", encoding="utf-8")
    assert AppConfig.from_env().webcam_enabled is True


@pytest.mark.parametrize("process_value,expected", [("false", False), ("true", True), ("TRUE", True), ("", False)])
def test_process_environment_overrides_local_dotenv(config_root, monkeypatch, process_value, expected):
    (config_root / ".env").write_text(f"AEG_WEBCAM_ENABLED={'false' if expected else 'true'}\n", encoding="utf-8")
    monkeypatch.setenv("AEG_WEBCAM_ENABLED", process_value)
    assert AppConfig.from_env().webcam_enabled is expected


def test_dotenv_is_read_from_backend_root_not_current_directory(config_root, monkeypatch):
    (config_root / ".env").write_text("AEG_WEBCAM_ENABLED=true\n", encoding="utf-8")
    other = config_root / "other-checkout"
    other.mkdir()
    (other / ".env").write_text("AEG_WEBCAM_ENABLED=false\n", encoding="utf-8")
    monkeypatch.chdir(other)
    assert AppConfig.from_env().webcam_enabled is True


def test_existing_configuration_is_a_snapshot_until_reload(config_root):
    path = config_root / ".env"
    path.write_text("AEG_WEBCAM_ENABLED=false\n", encoding="utf-8")
    before = AppConfig.from_env()
    path.write_text("AEG_WEBCAM_ENABLED=true\n", encoding="utf-8")
    assert before.webcam_enabled is False and AppConfig.from_env().webcam_enabled is True


@pytest.mark.parametrize("index,name", [(0, "Webcam laptop giả"), (4, "Camera USB giả"), (7, "DroidCam giả")])
def test_enabled_camera_selection_preserves_activation_and_token_guards(config_root, monkeypatch, index, name):
    (config_root / ".env").write_text("AEG_WEBCAM_ENABLED=true\n", encoding="utf-8")
    device = CameraDevice(index, name, "a" * 64)
    monkeypatch.setattr("ai_engine.camera_sources.enumerate_cameras", lambda: [device])
    monkeypatch.setattr(cv2, "VideoCapture", lambda *a, **k: pytest.fail("Chọn thiết bị không được mở camera"))
    catalog = Catalog(AppConfig.from_env(), gpu_probe=lambda: False, check_weights=False)
    with pytest.raises(DomainError) as missing_activation:
        catalog.resolve_source(f"webcam:{index}", "webcam", False, device.device_token)
    assert missing_activation.value.status == 403
    with pytest.raises(DomainError) as wrong_token:
        catalog.resolve_source(f"webcam:{index}", "webcam", True, "b" * 64)
    assert wrong_token.value.status == 409
    selected = catalog.resolve_source(f"webcam:{index}", "webcam", True, device.device_token)
    assert isinstance(selected, CameraSource) and selected.index == index


def test_enabled_server_does_not_open_camera_on_startup_inventory_or_invalid_request(config_root, monkeypatch):
    (config_root / ".env").write_text("AEG_WEBCAM_ENABLED=true\n", encoding="utf-8")
    device = CameraDevice(3, "USB camera giả", "c" * 64)
    monkeypatch.setattr("ai_engine.camera_sources.enumerate_cameras", lambda: [device])
    monkeypatch.setattr(cv2, "VideoCapture", lambda *a, **k: pytest.fail("Không được mở camera ngầm"))
    app = create_app(AppConfig.from_env())
    with TestClient(app) as client:
        data = client.get("/api/v1/cameras").json()
        assert data["enabled"] is True and data["devices"][0]["sourceId"] == "webcam:3"
        body = {"videoSource": "webcam:3", "sourceType": "webcam", "cameraToken": device.device_token}
        assert client.post("/api/v1/sources/check", json={**body, "consentConfirmed": False, "activateWebcam": True}).status_code == 422
        assert client.post("/api/v1/sources/check", json={**body, "consentConfirmed": True, "activateWebcam": False}).status_code == 403
        assert app.state.worker.active_id is None and app.state.services.sources.thread is None
