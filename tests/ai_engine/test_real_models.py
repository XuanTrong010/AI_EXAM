"""Smoke thật tách khỏi test mock; chỉ bật rõ ràng qua biến môi trường."""

from contextlib import closing
import os
from pathlib import Path

import cv2
import numpy as np
import pytest

from ai_engine.config import EngineConfig
from ai_engine.pipeline import AIPipeline
from ai_engine.video_capture import Frame

pytestmark = [pytest.mark.real_model,pytest.mark.skipif(os.environ.get("AI_ENGINE_REAL_MODELS") != "1",reason="Bật AI_ENGINE_REAL_MODELS=1 sau khi tải trọng số chính thức; không tải trong pytest.")]


@pytest.mark.parametrize("mode", ["yolo","pose","combined"])
def test_official_models_on_synthetic_person(mode):
    root = Path(__file__).resolve().parents[2]
    source = root/".tools/fixtures/synthetic_person.png"
    assert source.is_file(), "Cần ảnh người tổng hợp cục bộ theo hướng dẫn smoke test"
    image = cv2.imdecode(np.fromfile(source,dtype=np.uint8),cv2.IMREAD_COLOR)
    config = EngineConfig(detection_enabled=mode != "pose",pose_enabled=mode != "yolo",image_size=320)
    with AIPipeline(config) as pipeline:
        result = pipeline.process_frame(Frame(image,0,0)).result
        assert isinstance(result.to_json(),str)
        if config.detection_enabled:
            assert any(item.class_name == "person" for item in result.detections)
        if config.pose_enabled:
            assert len(result.pose_results) >= 1
            assert len(result.pose_results[0].landmarks) == 33
        pipeline.reset()
        blank = pipeline.process_frame(Frame(np.zeros((320,320,3),dtype=np.uint8),0,0)).result
        assert blank.detections == [] and blank.pose_results == []
