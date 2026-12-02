from dataclasses import replace
from types import SimpleNamespace

import pytest

from backend.app.worker import convert_result
from .conftest import create,wait_terminal


def test_non_square_resized_xyxy_to_normalized_xywh():
    box=SimpleNamespace(class_name="cell phone",confidence=.8,bbox=(20,10,100,50))
    result=SimpleNamespace(frame_size=(200,100),timestamp=1.25,frame_index=5,fps=50,
                           processing_time={"total_ms":20,"yolo_inference_ms":10},detections=[box])
    value=convert_result(result,1,20,True)
    item=value.detections[0]
    assert value.offset_ms==1250
    assert (item["x"],item["y"],item["width"],item["height"])==(.1,.1,.4,.4)
    result.detections[0].bbox=(0,0,200,100)
    item=convert_result(result,1,20,True).detections[0]
    assert (item["x"],item["y"],item["width"],item["height"])==(0,0,1,1)


def test_sampling_is_not_reported_as_frame_loss(client):
    identifier=create(client,config={"frameStep":2})["sessionId"]
    client.post(f"/api/v1/sessions/{identifier}/start")
    wait_terminal(client,identifier)
    result=client.get(f"/api/v1/metrics?session_id={identifier}").json()
    assert result["total"]==4
    sampling=result["items"][-1]["sampling"]
    assert sampling=={"frame_step":2,"intentional_skipped_frames":3,"unexpected_index_gaps":0}
    assert "dropped_frames" not in str(result)


def test_short_bursts_are_not_promoted_to_events(client):
    identifier=create(client,config={"eventMinDurationMs":1000})["sessionId"]
    client.post(f"/api/v1/sessions/{identifier}/start")
    wait_terminal(client,identifier)
    assert client.get(f"/api/v1/sessions/{identifier}/events").json()["total"]==0
    assert client.get(f"/api/v1/metrics?session_id={identifier}").json()["total"]==8


def test_cooldown_merges_short_missing_detection_without_inventing_tail(client):
    identifier=create(client,config={"eventCooldownMs":350})["sessionId"]
    client.post(f"/api/v1/sessions/{identifier}/start")
    wait_terminal(client,identifier)
    phone=client.get(f"/api/v1/sessions/{identifier}/events?event_type=phone_visible").json()
    assert phone["total"]==1
    assert phone["items"][0]["startOffsetMs"]==0 and phone["items"][0]["endOffsetMs"]==600
