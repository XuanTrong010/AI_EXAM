"""Thống kê theo thời gian nguồn, không ghép vật thể với danh tính."""

from collections import Counter, deque

from .detection_result import DetectionResult
from .event_result import SceneStatistics
from .utils import validate_position


class TemporalAnalyzer:
    """Giữ trạng thái mẫu trước trên khoảng ngắn; gap lớn là unknown, không nội suy."""

    def __init__(self, window_s: float = 5.0, max_gap_s: float = 0.5):
        import math
        if not all(math.isfinite(v) and v > 0 for v in (window_s, max_gap_s)):
            raise ValueError("window_s và max_gap_s phải dương, hữu hạn.")
        self.window_s = window_s
        self.max_gap_s = max_gap_s
        self.reset()

    def reset(self) -> None:
        self._last_timestamp = None
        self._last_index = None
        self._last_counts = {}
        self._segments = deque()
        self._durations = Counter()
        self._observed = self._unknown = 0.0
        self._dropped = 0

    def update(self, detections: list[DetectionResult], frame_index: int, timestamp: float) -> SceneStatistics:
        validate_position(frame_index, timestamp)
        if self._last_timestamp is not None and (timestamp <= self._last_timestamp or frame_index <= self._last_index):
            raise ValueError("Timestamp/frame_index phải tăng; reset khi chuyển nguồn.")
        if any(d.frame_index != frame_index or d.timestamp != timestamp for d in detections):
            raise ValueError("Detection không thuộc frame hiện tại.")
        counts = dict(Counter(d.class_name for d in detections))
        if self._last_timestamp is not None:
            elapsed = timestamp - self._last_timestamp
            self._dropped += frame_index - self._last_index - 1
            if elapsed <= self.max_gap_s:
                self._observed += elapsed
                for name, count in self._last_counts.items():
                    if count > 0:
                        self._durations[name] += elapsed  # Thời gian hiện diện lớp, không phải tổng object-seconds.
                self._segments.append((self._last_timestamp, timestamp, self._last_counts.copy()))
            else:
                self._unknown += elapsed
        cutoff = timestamp - self.window_s
        while self._segments and self._segments[0][1] <= cutoff:
            self._segments.popleft()
        totals = Counter()
        covered = 0.0
        for start, end, previous in self._segments:
            duration = end - max(start, cutoff)
            covered += duration
            for name, count in previous.items():
                totals[name] += duration * count
        means = {name: value / covered for name, value in totals.items()} if covered else {name: float(value) for name, value in counts.items()}
        self._last_timestamp, self._last_index, self._last_counts = timestamp, frame_index, counts.copy()
        return SceneStatistics(counts, means, dict(self._durations), self._observed, self._unknown, self._dropped, self.window_s)
