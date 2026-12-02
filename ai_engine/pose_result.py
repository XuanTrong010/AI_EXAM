"""Điểm khớp chuẩn hóa; pose_index chỉ là thứ tự trong một frame, không phải danh tính."""

from dataclasses import dataclass
import math

from .utils import JsonResult, validate_position


@dataclass(frozen=True)
class Landmark(JsonResult):
    index: int
    x: float
    y: float
    z: float
    visibility: float | None = None
    presence: float | None = None

    def __post_init__(self) -> None:
        if self.index < 0 or not all(math.isfinite(v) for v in (self.x, self.y, self.z)):
            raise ValueError("Landmark không hợp lệ.")
        for value in (self.visibility, self.presence):
            if value is not None and (not math.isfinite(value) or not 0 <= value <= 1):
                raise ValueError("Chất lượng landmark phải trong [0, 1].")


@dataclass(frozen=True)
class PoseResult(JsonResult):
    pose_index: int
    landmarks: tuple[Landmark, ...]
    frame_index: int
    timestamp: float

    def __post_init__(self) -> None:
        validate_position(self.frame_index, self.timestamp)
        if self.pose_index < 0:
            raise ValueError("pose_index không âm.")
