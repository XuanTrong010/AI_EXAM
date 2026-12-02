"""Kiểm tra đầu vào và tuần tự hóa dữ liệu, không chứa frame trong JSON."""

from dataclasses import asdict, is_dataclass
import json
import math

import numpy as np


def validate_frame(frame: np.ndarray) -> None:
    if not isinstance(frame, np.ndarray) or frame.dtype != np.uint8:
        raise ValueError("Frame phải là numpy.ndarray uint8.")
    if frame.ndim != 3 or frame.shape[2] != 3 or min(frame.shape[:2]) < 1:
        raise ValueError("Frame cần ảnh BGR ba kênh không rỗng.")


def validate_position(frame_index: int, timestamp: float) -> None:
    if not isinstance(frame_index, int) or isinstance(frame_index, bool) or frame_index < 0:
        raise ValueError("frame_index cần số nguyên không âm.")
    if not math.isfinite(timestamp) or timestamp < 0:
        raise ValueError("timestamp cần số giây hữu hạn không âm.")


class JsonResult:
    """Mixin cho dataclass chỉ chứa kiểu dữ liệu JSON thông thường."""

    def to_dict(self) -> dict:
        if not is_dataclass(self):
            raise TypeError("JsonResult cần dataclass.")
        return json.loads(json.dumps(asdict(self), allow_nan=False, ensure_ascii=False))

    def to_json(self) -> str:
        return json.dumps(self.to_dict(), allow_nan=False, ensure_ascii=False)


def intersection_over_union(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> float:
    """IoU hộp xyxy liên tục; không cộng một pixel vào kích thước."""
    for box in (a, b):
        if len(box) != 4 or not all(math.isfinite(v) for v in box) or box[2] < box[0] or box[3] < box[1]:
            raise ValueError("Hộp xyxy không hợp lệ.")
    intersection = max(0.0, min(a[2], b[2]) - max(a[0], b[0])) * max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - intersection
    return intersection / union if union > 0 else 0.0
