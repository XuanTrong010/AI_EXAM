"""Adapter YOLO với metadata thật, trọng số cục bộ và khởi tạo một lần."""

from pathlib import Path
from time import perf_counter
import os

import numpy as np

from .config import EngineConfig
from .detection_result import DetectionResult
from .utils import validate_frame, validate_position


class ObjectDetector:
    def __init__(self, config: EngineConfig, *, model=None):
        self.config = config
        self.last_processing_ms = 0.0
        self.last_model_times_ms: dict[str, float] = {}
        self.closed = False
        if model is None:
            if not Path(config.model_path).is_file():
                raise FileNotFoundError("Thiếu trọng số YOLO cục bộ; chạy python -m ai_engine.download_models.")
            import torch
            if config.device != "cpu":
                device = str(config.device).removeprefix("cuda:")
                if not device.isdigit() or not torch.cuda.is_available() or int(device) >= torch.cuda.device_count():
                    raise ValueError("GPU yêu cầu không khả dụng; dùng --device cpu hoặc kiểm tra CUDA.")
            local = Path(__file__).resolve().parents[1] / ".tools/ultralytics"
            os.environ.setdefault("YOLO_CONFIG_DIR", str(local))
            os.environ["YOLO_AUTOINSTALL"] = "false"
            os.environ["YOLO_OFFLINE"] = "true"
            from ultralytics import YOLO, settings
            settings.update({"sync": False})
            model = YOLO(str(config.model_path), task="detect")
        self._model = model
        self.names = {int(k): str(v) for k, v in (model.names.items() if isinstance(model.names, dict) else enumerate(model.names))}
        self.class_ids = [key for key, value in self.names.items() if value in config.classes]
        self.unavailable_classes = sorted(set(config.classes) - set(self.names.values()))
        if not self.class_ids:
            self.close()
            raise ValueError("Không có lớp nghiên cứu yêu cầu trong metadata mô hình.")

    def _synchronize(self) -> None:
        if self.config.device != "cpu":
            import torch
            torch.cuda.synchronize(self.config.device if self.config.device.startswith("cuda:") else int(self.config.device))

    def detect(self, frame: np.ndarray, frame_index: int, timestamp: float) -> list[DetectionResult]:
        if self.closed:
            raise RuntimeError("Detector đã đóng.")
        validate_frame(frame)
        validate_position(frame_index, timestamp)
        self._synchronize()
        started = perf_counter()
        # Không dùng source URL, save, stream hoặc upload; frame nằm trong bộ nhớ.
        precision = {"quantize": 16} if self.config.precision == "fp16" else {}
        results = self._model.predict(source=frame, conf=self.config.confidence, imgsz=self.config.image_size,
                                      classes=self.class_ids, device=self.config.device.removeprefix("cuda:"),
                                      save=False, verbose=False, **precision)
        self._synchronize()
        self.last_processing_ms = (perf_counter() - started) * 1000
        self.last_model_times_ms = {}
        output = []
        height, width = frame.shape[:2]
        for result in results or []:
            self.last_model_times_ms = {key: float(value) for key, value in (getattr(result, "speed", None) or {}).items() if value is not None}
            boxes = getattr(result, "boxes", None)
            if boxes is None:
                continue
            if self.config.optimize_overhead and all(hasattr(getattr(boxes, key, None), "detach") for key in ("cls", "conf", "xyxy")):
                rows = zip(boxes.cls.detach().cpu().tolist(), boxes.conf.detach().cpu().tolist(), boxes.xyxy.detach().cpu().tolist())
            else:
                rows = ((box.cls.item(), box.conf.item(), box.xyxy[0].tolist()) for box in boxes)
            for class_value, score, coords in rows:
                class_id = int(class_value)
                confidence = float(score)
                if class_id not in self.class_ids or confidence < self.config.confidence:
                    continue
                coords = (max(0.0, min(float(coords[0]), width)), max(0.0, min(float(coords[1]), height)),
                          max(0.0, min(float(coords[2]), width)), max(0.0, min(float(coords[3]), height)))
                output.append(DetectionResult(class_id, self.names[class_id], confidence, coords, frame_index, timestamp))
        return output

    def close(self) -> None:
        self._model = None
        self.closed = True

    def __enter__(self):
        if self.closed:
            raise RuntimeError("Detector đã đóng.")
        return self

    def __exit__(self, *_):
        self.close()
