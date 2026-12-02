"""Cấu hình tập trung; mặc định không webcam, không ghi video, không kết nối ngoài."""

from dataclasses import dataclass
from pathlib import Path
import math

MODEL_DIR = Path(__file__).resolve().parent / "models"
RESEARCH_CLASSES = ("person", "cell phone", "book", "laptop", "backpack", "bottle")


@dataclass(frozen=True)
class EngineConfig:
    detection_enabled: bool = True
    pose_enabled: bool = False
    model_path: Path = MODEL_DIR / "yolo26n.pt"
    pose_model_path: Path = MODEL_DIR / "pose_landmarker_lite.task"
    device: str = "cpu"
    confidence: float = 0.25
    image_size: int = 640
    classes: tuple[str, ...] = RESEARCH_CLASSES
    num_poses: int = 4
    pose_confidence: float = 0.5
    visibility_threshold: float = 0.5
    temporal_window_s: float = 5.0
    max_gap_s: float = 0.5
    fallback_fps: float = 30.0
    resize_width: int | None = None
    visualize: bool = False
    draw_boxes: bool = True
    draw_labels: bool = True
    draw_confidence: bool = True
    draw_pose: bool = True
    draw_metrics: bool = True
    draw_fps: bool = True
    draw_latency: bool = True
    model_label: str | None = None
    precision: str = "fp32"
    warmup_frames: int = 0
    live_latest: bool = False
    camera_width: int | None = None
    camera_height: int | None = None
    camera_fps: int | None = None
    camera_buffer_size: int | None = None
    optimize_overhead: bool = True

    def __post_init__(self) -> None:
        if self.precision not in {"fp32", "fp16"} or (self.precision == "fp16" and self.device == "cpu"):
            raise ValueError("FP16 chỉ cho GPU, precision cần fp32/fp16.")
        if not 0 <= self.warmup_frames <= 10:
            raise ValueError("warmup_frames cần trong0..10.")
        for name in ("confidence", "pose_confidence", "visibility_threshold"):
            value = getattr(self, name)
            if not math.isfinite(value) or not 0 <= value <= 1:
                raise ValueError(f"{name} phải trong [0, 1].")
        for name in ("temporal_window_s", "max_gap_s", "fallback_fps"):
            if not math.isfinite(getattr(self, name)) or getattr(self, name) <= 0:
                raise ValueError(f"{name} phải dương và hữu hạn.")
        if self.image_size < 32 or self.image_size % 32:
            raise ValueError("image_size phải là bội số 32, tối thiểu 32.")
        if self.num_poses < 1 or (self.resize_width is not None and self.resize_width < 1):
            raise ValueError("num_poses và resize_width phải dương.")
        if not self.classes or any(not isinstance(c, str) or not c for c in self.classes):
            raise ValueError("classes cần tên lớp hợp lệ, không rỗng.")
