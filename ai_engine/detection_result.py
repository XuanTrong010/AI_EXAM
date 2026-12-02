"""Quan sát vật thể; bbox xyxy theo pixel của frame sau resize."""

from dataclasses import dataclass
import math

from .utils import JsonResult, validate_position


@dataclass(frozen=True)
class DetectionResult(JsonResult):
    class_id: int
    class_name: str
    confidence: float
    bbox: tuple[float, float, float, float]
    frame_index: int
    timestamp: float

    def __post_init__(self) -> None:
        validate_position(self.frame_index, self.timestamp)
        if self.class_id < 0 or not self.class_name or not math.isfinite(self.confidence) or not 0 <= self.confidence <= 1:
            raise ValueError("Lớp hoặc confidence không hợp lệ.")
        if len(self.bbox) != 4 or not all(math.isfinite(v) and v >= 0 for v in self.bbox):
            raise ValueError("bbox cần bốn tọa độ pixel hữu hạn không âm.")
        if self.bbox[2] < self.bbox[0] or self.bbox[3] < self.bbox[1]:
            raise ValueError("bbox phải theo thứ tự xyxy.")
