"""Tích hợp thật tách khỏi adapter giả; không tải trọng số hoặc mở webcam trong test."""

import os
from pathlib import Path
import shutil

from fastapi.testclient import TestClient
import pytest

from backend.app.config import AppConfig
from backend.app.main import create_app
from .conftest import create, wait_terminal


@pytest.mark.skipif(os.environ.get("BACKEND_REAL_AI")!="1",reason="Bật BACKEND_REAL_AI=1 khi có trọng số chính thức và fixture CGI Phase1.")
def test_backend_real_combined_pipeline_sqlite_metadata(tmp_path):
    root=Path(__file__).resolve().parents[2]
    source=root/".tools/fixtures/synthetic_person.png"
    assert source.is_file(), "Thiếu fixture CGI cục bộ; không tự tải dữ liệu trong pytest"
    sources=tmp_path/"sources"
    sources.mkdir()
    shutil.copyfile(source,sources/"synthetic.png")
    app=create_app(AppConfig(data_dir=tmp_path/"data",source_root=sources,model_root=root/"ai_engine/models",ws_interval_s=.01))
    with TestClient(app) as client:
        models=client.get("/api/v1/models").json()
        assert all(model["available"] for model in models["models"])
        identifier=create(client,videoSource="synthetic.png",sourceType="image",modelName="combined",
                          config={"modelName":"combined","detectionEnabled":True,"poseEnabled":True,"inputImageSize":320})["sessionId"]
        with client.websocket_connect(f"/ws/v1/sessions/{identifier}") as ws:
            assert ws.receive_json()["type"]=="connection.status"
            response=client.post(f"/api/v1/sessions/{identifier}/start")
            assert response.status_code==202, response.text
            messages=[]
            while True:
                value=ws.receive_json()
                messages.append(value)
                if value["type"]=="session.status" and value["data"]["status"] in {"completed","failed"}:
                    break
            measured=next(value["data"] for value in messages if value["type"]=="metrics.tick")
            assert measured["isMock"] is False and measured["classCounts"].get("person",0)>=1
            assert "landmarks" not in str(messages)
        result=wait_terminal(client,identifier,timeout=45)
        assert result["status"]=="completed" and result["totalFrames"]==1 and result["isMock"] is False
        metrics=client.get(f"/api/v1/metrics?session_id={identifier}").json()
        assert metrics["total"]==1 and metrics["items"][0]["classCounts"].get("person",0)>=1
        assert metrics["items"][0]["processingTime"]["pose_ms"]>0
        assert "ultralytics" in result["modelVersions"]
        assert client.get(f"/api/v1/sessions/{identifier}/frame?offset_ms=0").json()["poseKeypoints"]==[]
