"""Fixture tổng hợp; không tải dữ liệu và không mở webcam trong test mặc định."""

from types import SimpleNamespace

import numpy as np
import pytest

from ai_engine.detection_result import DetectionResult


def pytest_configure(config):
    config.addinivalue_line("markers", "real_model: cần trọng số thật và AI_ENGINE_REAL_MODELS=1")


@pytest.fixture
def image():
    return np.full((96,128,3), 80, dtype=np.uint8)


@pytest.fixture
def detection():
    return DetectionResult(7,"cell phone",0.9,(10.0,12.0,30.0,42.0),0,0.0)


class FakeDetector:
    def __init__(self, fail=False):
        self.closed = False
        self.fail = fail

    def detect(self, image, frame_index, timestamp):
        if self.fail:
            raise RuntimeError("Lỗi suy luận giả lập")
        return [DetectionResult(7,"cell phone",0.9,(10.0,12.0,30.0,42.0),frame_index,timestamp)]

    def close(self):
        self.closed = True


class FakePose:
    def __init__(self):
        self.closed = False

    def estimate(self, *_):
        return []

    def close(self):
        self.closed = True
