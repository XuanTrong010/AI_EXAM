"""CGI + AI thật + JPEG/MJPEG, phân biệt rõ với kiểm thử thiết bị vật lý."""

from dataclasses import replace
import os
from pathlib import Path
import shutil

import cv2
import numpy as np
import pytest
from fastapi.testclient import TestClient

from backend.app.config import AppConfig
from backend.app.main import create_app
from .conftest import wait_terminal


@pytest.mark.skipif(os.environ.get("BACKEND_REAL_AI") != "1", reason="Cần BACKEND_REAL_AI=1 và fixture/model thật cục bộ.")
@pytest.mark.parametrize("device", ["cpu", "gpu"])
def test_real_preview_has_same_frame_identity_and_does_not_persist_media(tmp_path, device):
    import torch
    if device == "gpu" and not torch.cuda.is_available():
        pytest.skip("CUDA chưa khả dụng; không suy ra GPU đã được kiểm chứng.")
    root = Path(__file__).resolve().parents[2]
    source = root / ".tools/fixtures/synthetic_person.png"
    assert source.is_file()
    sources = tmp_path / "sources"
    sources.mkdir()
    shutil.copyfile(source, sources / "cgi.png")
    app = create_app(AppConfig(data_dir=tmp_path / "data", source_root=sources, ws_interval_s=.01))
    with TestClient(app) as client:
        body = {"name": "Preview CGI thật", "videoSource": "cgi.png", "sourceType": "image", "consentConfirmed": True,
                "config": {"modelName": "combined", "computeDevice": device, "detectionEnabled": True, "poseEnabled": True,
                           "inputImageSize": 320, "previewEnabled": True}}
        response = client.post("/api/v1/sessions", json=body)
        assert response.status_code == 201, response.text
        owner = response.json()["sessionId"]
        with client.websocket_connect(f"/ws/v1/sessions/{owner}") as ws:
            assert ws.receive_json()["type"] == "connection.status"
            assert client.post(f"/api/v1/sessions/{owner}/start").status_code == 202
            messages = []
            while True:
                value = ws.receive_json()
                messages.append(value)
                if value["type"] == "session.status" and value["data"]["status"] in {"completed", "failed"}:
                    break
            available = next(x["data"] for x in messages if x["type"] == "frame.available")
        final = wait_terminal(client, owner, timeout=45)
        assert final["status"] == "completed" and final["isMock"] is False
        jpeg = client.get(f"/api/v1/sessions/{owner}/preview.jpg")
        assert jpeg.status_code == 200, jpeg.text
        image = cv2.imdecode(np.frombuffer(jpeg.content, np.uint8), cv2.IMREAD_COLOR)
        metadata = client.get(f"/api/v1/sessions/{owner}/frame").json()
        assert int(jpeg.headers["X-Frame-Index"]) == available["frame_index"] == metadata["frameIndex"] == 0
        assert int(jpeg.headers["X-Offset-Ms"]) == available["offset_ms"] == metadata["offsetMs"] == 0
        assert image.shape[1] == available["width"] == int(jpeg.headers["X-Frame-Width"])
        assert image.shape[0] == available["height"] == int(jpeg.headers["X-Frame-Height"])
        assert jpeg.headers["X-Overlay-Rendered"] == "true" and metadata["poseKeypoints"] == []
        assert any(d["label"] == "person" for d in metadata["detections"])
        stream = client.get(f"/api/v1/sessions/{owner}/preview.mjpeg")
        assert b"X-Frame-Index: 0" in stream.content and b"X-Overlay-Rendered: true" in stream.content
        assert not app.state.services.sources.store.clients
        stored = list((tmp_path / "data").rglob("*"))
        assert not any(p.suffix.lower() in {".png", ".jpg", ".avi", ".mp4"} for p in stored)
