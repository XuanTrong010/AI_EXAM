from dataclasses import replace

import numpy as np
import cv2
import pytest

from ai_engine.config import EngineConfig
from ai_engine.pose_result import Landmark,PoseResult
from ai_engine.visualization import draw_overlay


def test_overlay_does_not_modify_input(image,detection):
    before = image.copy()
    output = draw_overlay(image,[detection],[],config=EngineConfig(draw_metrics=False))
    assert np.array_equal(image,before)
    assert not np.array_equal(output,before)


def test_all_overlay_switches_off(image,detection):
    config = EngineConfig(draw_boxes=False,draw_labels=False,draw_confidence=False,draw_pose=False,draw_metrics=False)
    assert np.array_equal(draw_overlay(image,[detection],[],config=config),image)


def test_low_visibility_and_outside_points_not_drawn(image):
    poses = [PoseResult(0,(Landmark(11,.1,.1,0,.1),Landmark(12,2,.1,0,.9)),0,0)]
    assert np.array_equal(draw_overlay(image,[],poses,config=EngineConfig(draw_metrics=False)),image)


def test_metrics_have_readable_dark_panel_on_light_background(image):
    image[:] = 240
    output = draw_overlay(image,[],[],config=EngineConfig(),metrics={"fps":20,"latency_ms":50})
    assert np.array_equal(output[0,0],[25,25,25])
    assert np.array_equal(image[0,0],[240,240,240])


@pytest.mark.parametrize("fps,latency", [(False,True),(True,False),(False,False)])
def test_fps_and_latency_visibility_are_independent(image, monkeypatch, fps, latency):
    text = []
    monkeypatch.setattr(cv2, "putText", lambda frame, label, *args: text.append(label) or frame)
    draw_overlay(image, [], [], config=EngineConfig(draw_fps=fps, draw_latency=latency), metrics={"fps":20,"latency_ms":50})
    rendered = " ".join(text)
    assert ("FPS" in rendered) is fps
    assert ("latency" in rendered) is latency
