"""Thống kê toàn cảnh; không theo dõi hoặc chấm điểm từng người."""

from dataclasses import dataclass

from .utils import JsonResult


@dataclass(frozen=True)
class SceneStatistics(JsonResult):
    current_counts: dict[str, int]
    window_mean_counts: dict[str, float]
    appearance_duration_s: dict[str, float]
    observed_duration_s: float
    unknown_gap_s: float
    dropped_frames: int
    window_s: float
