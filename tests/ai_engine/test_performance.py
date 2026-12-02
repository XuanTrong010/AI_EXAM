import pytest

from ai_engine.performance import PerformanceMonitor
from ai_engine.utils import intersection_over_union


def test_metrics_window_percentile_and_reset():
    monitor = PerformanceMonitor(window=2)
    monitor.record({"total_ms":10,"read_ms":1})
    result = monitor.record({"total_ms":30,"read_ms":3})
    assert result["processing_fps"] == 50
    assert result["p50_latency_ms"] == 20
    assert result["stage_mean_ms"]["read_ms"] == 2
    assert monitor.record({"total_ms":50})["processed_frames"] == 3
    monitor.reset()
    assert monitor.summary()["processed_frames"] == 0


@pytest.mark.parametrize("stages", [{},{"total_ms":-1},{"total_ms":float("nan")}])
def test_invalid_timing(stages):
    with pytest.raises(ValueError): PerformanceMonitor().record(stages)


def test_iou_geometry_and_zero_area():
    assert intersection_over_union((0,0,2,2),(1,1,3,3)) == pytest.approx(1/7)
    assert intersection_over_union((0,0,0,0),(0,0,0,0)) == 0
    with pytest.raises(ValueError): intersection_over_union((2,0,1,1),(0,0,1,1))
