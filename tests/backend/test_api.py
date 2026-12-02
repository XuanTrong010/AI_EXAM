import json
import threading
import time

import pytest

from .conftest import create, wait_terminal


def test_health_docs_and_empty_analytics(client):
    assert client.get("/health").json()=={"status":"ok","service":"ai-exam-guard"}
    for path in ("/docs","/redoc","/openapi.json"):
        assert client.get(path).status_code==200
    dashboard=client.get("/api/v1/dashboard/summary").json()
    assert dashboard["totalSessions"]==0 and dashboard["avgFps"] is None and not dashboard["hasData"]
    analytics=client.get("/api/v1/analytics/performance").json()
    assert analytics["realEvaluationResults"]==[] and analytics["timeSeries"]==[]
    assert client.get("/api/v1/reports").json()==[]


def test_create_does_not_start_and_session_search_sort_pagination(client,factory):
    first=create(client,name="Alpha",notes="Ghi chú nghiên cứu")
    create(client,name="Beta")
    assert first["status"]=="created" and first["startedAt"] is None and first["avgFps"] is None
    assert factory.created==0
    page=client.get("/api/v1/sessions?page_size=1&sort=name&order=asc").json()
    assert page["total"]==2 and page["totalPages"]==2 and page["items"][0]["name"]=="Alpha"
    assert client.get("/api/v1/sessions?search=nghiên").json()["total"]==1
    assert client.get("/api/v1/sessions?sort=source_id").status_code==422
    assert client.get("/api/v1/sessions?page=0").status_code==422


def test_patch_session_and_defaults_snapshot(client):
    first=create(client)
    assert client.patch("/api/v1/settings",json={"confidenceThreshold":.75}).status_code==200
    second=create(client)
    assert first["config"]["confidenceThreshold"]==.25
    assert second["config"]["confidenceThreshold"]==.75
    response=client.patch(f"/api/v1/sessions/{first['sessionId']}",json={"name":"Tên mới","notes":"Đã sửa"})
    assert response.json()["name"]=="Tên mới"


@pytest.mark.parametrize("changes", [
    {"name":" "}, {"consentConfirmed":False}, {"confidenceThreshold":.5},
    {"modelName":"yolov8n-sim-demo"}, {"videoSource":"../private.avi"},
    {"videoSource":"C:\\Windows\\private.avi"}, {"videoSource":"https://example.com/video.avi"},
    {"videoSource":"missing.avi"}, {"computeDevice":"gpu"},
])
def test_invalid_create_is_rejected(client,changes):
    body={"name":"Mô phỏng","videoSource":"synthetic.avi","consentConfirmed":True,**changes}
    response=client.post("/api/v1/sessions",json=body)
    assert response.status_code==422
    assert set(response.json())=={"error"}
    assert "C:\\Windows" not in response.text


@pytest.mark.parametrize("body", [{"confidenceThreshold":-1},{"inputImageSize":333},{"modelUrl":"https://example.com/model.pt"},
                                      {"privacy":{"storeVideoByDefault":True}},{"computeDevice":"gpu"},{"poseEnabled":True}])
def test_invalid_settings(client,body):
    assert client.patch("/api/v1/settings",json=body).status_code==422


def test_single_worker_transition_cleanup_and_metrics(client,factory,application):
    factory.frames=100
    identifier=create(client)["sessionId"]
    other=create(client)["sessionId"]
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code==202
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code==409
    assert client.post(f"/api/v1/sessions/{other}/start").status_code==409
    assert client.patch("/api/v1/settings",json={"confidenceThreshold":.4}).status_code==409
    assert client.patch(f"/api/v1/sessions/{identifier}",json={"modelName":"combined"}).status_code==409
    time.sleep(.05)
    assert client.post(f"/api/v1/sessions/{identifier}/stop").status_code==200
    result=wait_terminal(client,identifier)
    assert result["status"]=="completed" and result["stopReason"]=="user" and result["isMock"]
    assert factory.created==factory.closed==1
    assert application.state.worker.max_queue_depth<=2
    assert factory.thread_ids[0]!=threading.get_ident()
    assert client.post(f"/api/v1/sessions/{identifier}/start").status_code==409
    assert client.post(f"/api/v1/sessions/{identifier}/stop").status_code==200


def test_observations_review_filter_cursor_and_reports(client):
    identifier=create(client,name="=FORMULA",notes="@unsafe spreadsheet formula")["sessionId"]
    client.post(f"/api/v1/sessions/{identifier}/start")
    result=wait_terminal(client,identifier)
    assert result["status"]=="completed" and result["totalFrames"]==8 and result["isMock"]
    events=client.get(f"/api/v1/sessions/{identifier}/events?limit=1").json()
    assert events["total"]==3 and events["nextCursor"]
    cursor=events["nextCursor"]
    second=client.get(f"/api/v1/sessions/{identifier}/events",params={"limit":1,"cursor":cursor}).json()
    assert second["page"]==2 and second["items"][0]["eventId"]!=events["items"][0]["eventId"]
    event=events["items"][0]
    response=client.patch(f"/api/v1/events/{event['eventId']}/review",json={"review_status":"uncertain","reviewer_note":"Cần xem lại"})
    assert response.status_code==200 and response.json()["reviewedAt"].endswith("Z")
    assert client.get("/api/v1/events?review_status=uncertain").json()["total"]==1
    assert client.get(f"/api/v1/events/{event['eventId']}").status_code==200
    assert client.get("/api/v1/events?cursor=bad").status_code==422
    assert client.get("/api/v1/events?limit=1&page_size=2").status_code==422
    metrics=client.get(f"/api/v1/metrics?session_id={identifier}").json()
    assert metrics["total"]==8 and metrics["items"][0]["latencyMs"]==20
    analytics=client.get(f"/api/v1/analytics/performance?session_id={identifier}").json()
    assert analytics["avgFps"]==50 and analytics["avgLatencyMs"]==20 and analytics["isMock"]
    assert analytics["realEvaluationResults"]==[] and analytics["objectClassStats"]
    report=client.get(f"/api/v1/reports/{identifier}").json()
    assert report["observationSummary"]["total"]==3 and report["evaluationResults"]==[]
    assert client.get(f"/api/v1/reports/{identifier}/export?format=json").json()["sessionId"]==identifier
    csv=client.get(f"/api/v1/reports/{identifier}/export?format=csv")
    assert "'=FORMULA" in csv.text and "'@unsafe" in csv.text
    snapshot=client.post(f"/api/v1/reports/{identifier}/snapshots")
    assert snapshot.status_code==201
    assert client.get(f"/api/v1/report-snapshots/{snapshot.json()['reportId']}").json()["sessionId"]==identifier
    assert client.get("/api/v1/reports").json()[0]["sessionId"]==identifier


def test_frame_cache_only_latest_and_no_landmarks_persisted(client,application):
    identifier=create(client)["sessionId"]
    client.post(f"/api/v1/sessions/{identifier}/start")
    wait_terminal(client,identifier)
    frame=client.get(f"/api/v1/sessions/{identifier}/frame?offset_ms=700")
    assert frame.status_code==200 and frame.json()["poseKeypoints"]==[]
    assert client.get(f"/api/v1/sessions/{identifier}/frame").json()["offsetMs"]==700
    assert frame.json()["detectionEnabled"] is True
    assert client.get(f"/api/v1/sessions/{identifier}/frame?offset_ms=0").status_code==404
    with application.state.services.database.session() as db:
        from backend.app.models import Observation
        from sqlalchemy import select
        for row in db.scalars(select(Observation)):
            assert "landmark" not in json.dumps(row.scene_statistics)
            assert "bbox" not in json.dumps(row.scene_statistics)


def test_source_catalog_security_and_timezone_validation(client,config):
    assert client.get("/api/v1/sources").json()[0]["sourceId"]=="synthetic.avi"
    assert client.get("/api/v1/sessions?since=2026-01-01T00:00:00").status_code==422
    assert client.get("/api/v1/metrics?since=2026-12-02T00:00:00Z&until=2026-12-01T00:00:00Z").status_code==422
    assert client.get("/api/v1/sessions?since=2026-01-01T00:00:00Z").status_code==200
    for method,path in (("get","/api/v1/sessions/missing"),("post","/api/v1/sessions/missing/stop"),("post","/api/v1/sessions/missing/start"),
                        ("get","/api/v1/events/missing"),("get","/api/v1/reports/missing")):
        response=getattr(client,method)(path)
        assert response.status_code==404 and response.json()["error"]["code"]=="NOT_FOUND"


def test_model_catalog_webcam_and_cors(client):
    models=client.get("/api/v1/models").json()
    assert models["cpuAvailable"] and not models["gpuAvailable"]
    identifier=create(client,videoSource="webcam:0",sourceType="webcam")["sessionId"]
    assert client.post(f"/api/v1/sessions/{identifier}/start",json={"activateWebcam":True}).status_code==403
    good=client.options("/api/v1/sessions",headers={"Origin":"http://localhost:5173","Access-Control-Request-Method":"POST"})
    assert good.headers["access-control-allow-origin"]=="http://localhost:5173"
    bad=client.options("/api/v1/sessions",headers={"Origin":"https://untrusted.example","Access-Control-Request-Method":"POST"})
    assert "access-control-allow-origin" not in bad.headers


def test_unexpected_error_does_not_expose_input_or_traceback(client,application,monkeypatch,caplog):
    def fail():
        raise RuntimeError("private-user-source-path")
    monkeypatch.setattr(application.state.services,"settings",fail)
    response=client.get("/api/v1/settings")
    assert response.status_code==500
    assert response.json()["error"]["code"]=="INTERNAL_ERROR"
    assert "private-user-source-path" not in response.text+caplog.text
    assert float(response.headers["x-process-time-ms"])>=0
