from types import SimpleNamespace

import pytest

from ai_engine.config import EngineConfig
from ai_engine.pose_estimator import PoseEstimator


def test_landmarks_visibility_rgb_and_release(image):
    class Task:
        closed = False
        def detect(self, rgb):
            assert rgb.shape == image.shape
            point = SimpleNamespace(x=.2,y=.3,z=-.1,visibility=.8,presence=.9)
            return SimpleNamespace(pose_landmarks=[[point]])
        def close(self): self.closed = True
    task = Task()
    with PoseEstimator(EngineConfig(),landmarker=task) as estimator:
        poses = estimator.estimate(image,2,.2)
        assert poses[0].landmarks[0].visibility == .8
        assert poses[0].to_dict()["landmarks"][0]["z"] == -.1
        assert estimator.last_processing_ms >= 0
    estimator.close()
    assert task.closed
    with pytest.raises(RuntimeError):
        estimator.estimate(image,3,.3)


def test_empty_pose_is_valid(image):
    task = SimpleNamespace(detect=lambda _:SimpleNamespace(pose_landmarks=[]),close=lambda:None)
    with PoseEstimator(EngineConfig(),landmarker=task) as estimator:
        assert estimator.estimate(image,0,0) == []


def test_missing_model_never_downloads(tmp_path):
    with pytest.raises(FileNotFoundError):
        PoseEstimator(EngineConfig(pose_model_path=tmp_path/"missing.task"))
