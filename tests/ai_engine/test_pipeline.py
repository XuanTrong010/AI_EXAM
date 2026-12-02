from contextlib import closing
from dataclasses import replace
import json

import cv2
import pytest

from ai_engine.config import EngineConfig
from ai_engine.demo import main
from ai_engine.pipeline import AIPipeline
from ai_engine.video_capture import Frame
from conftest import FakeDetector,FakePose


def test_combined_mock_pipeline_json_and_lifecycle(image):
    detector,pose = FakeDetector(),FakePose()
    with AIPipeline(EngineConfig(pose_enabled=True,visualize=True),detector=detector,pose_estimator=pose) as pipeline:
        output = pipeline.process_frame(Frame(image,0,0))
        result = json.loads(output.result.to_json())
        assert result["detections"][0]["class_name"] == "cell phone"
        assert result["frame_size"] == [128,96]
        assert result["pose_enabled"] is True
        assert result["processing_time"]["total_ms"] > 0
        assert result["fps"] > 0
        assert output.image.shape == image.shape
    assert detector.closed and pose.closed


def test_error_closes_models(image):
    detector,pose = FakeDetector(fail=True),FakePose()
    with pytest.raises(RuntimeError):
        with AIPipeline(EngineConfig(pose_enabled=True),detector=detector,pose_estimator=pose) as pipeline:
            pipeline.process_frame(Frame(image,0,0))
    assert detector.closed and pose.closed


def test_failed_pose_initialization_closes_detector(monkeypatch):
    detector = FakeDetector()
    def fail(_): raise RuntimeError("init pose failed")
    monkeypatch.setattr("ai_engine.pipeline.PoseEstimator",fail)
    with pytest.raises(RuntimeError):
        AIPipeline(EngineConfig(pose_enabled=True),detector=detector).open()
    assert detector.closed


def test_source_switch_resets_temporal_and_disabled_models(tmp_path,image):
    path = tmp_path/"image.png"
    cv2.imwrite(str(path),image)
    with AIPipeline(EngineConfig(detection_enabled=False,pose_enabled=False)) as pipeline:
        for _ in range(2):
            results = list(pipeline.run(path))
            assert results[0].result.frame_index == 0
            assert results[0].result.detection_enabled is False
            assert pipeline.performance.processed_frames == 1


def test_demo_headless_metadata_and_refuses_overwrite(tmp_path,image,capsys):
    path = tmp_path/"image.png"
    cv2.imwrite(str(path),image)
    output = tmp_path/"results.jsonl"
    args = ["--image",str(path),"--mode","none","--jsonl",str(output)]
    assert main(args) == 0
    assert json.loads(output.read_text())["detections"] == []
    assert main(args) == 1
    assert main(["--image",str(tmp_path/"missing.png"),"--mode","none"]) == 1
    assert not list(tmp_path.glob("*.mp4"))


def test_demo_help_and_bad_config():
    with pytest.raises(SystemExit) as result: main(["--help"])
    assert result.value.code == 0
    assert main(["--image","missing.png","--confidence","2"]) == 1
    with pytest.raises(ValueError): EngineConfig(image_size=33)


def test_pipeline_requires_open_and_invalid_frame_step(image):
    pipeline = AIPipeline(EngineConfig(detection_enabled=False))
    with pytest.raises(RuntimeError): pipeline.process_frame(Frame(image,0,0))
    with pipeline:
        with pytest.raises(ValueError): list(pipeline.run("missing",frame_step=0))
