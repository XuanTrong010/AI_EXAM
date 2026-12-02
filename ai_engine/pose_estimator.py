"""MediaPipe Tasks Pose Landmarker, CPU và IMAGE mode để không giữ track qua nguồn."""

from pathlib import Path
from time import perf_counter

import cv2
import numpy as np

from .config import EngineConfig
from .pose_result import Landmark, PoseResult
from .utils import validate_frame, validate_position


class PoseEstimator:
    def __init__(self, config: EngineConfig, *, landmarker=None, image_factory=None):
        self.config = config
        self.closed = False
        self.last_processing_ms = 0.0
        if landmarker is None:
            if not Path(config.pose_model_path).is_file():
                raise FileNotFoundError("Thiếu model MediaPipe cục bộ; chạy python -m ai_engine.download_models.")
            import mediapipe as mp
            from mediapipe.tasks import python
            from mediapipe.tasks.python import vision
            options = vision.PoseLandmarkerOptions(
                base_options=python.BaseOptions(model_asset_path=str(config.pose_model_path), delegate=python.BaseOptions.Delegate.CPU),
                running_mode=vision.RunningMode.IMAGE,
                num_poses=config.num_poses,
                min_pose_detection_confidence=config.pose_confidence,
                min_pose_presence_confidence=config.pose_confidence,
            )
            landmarker = vision.PoseLandmarker.create_from_options(options)
            image_factory = lambda rgb: mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        if image_factory is None:
            image_factory = lambda rgb: rgb
        self._landmarker = landmarker
        self._image_factory = image_factory

    def estimate(self, frame: np.ndarray, frame_index: int, timestamp: float) -> list[PoseResult]:
        if self.closed:
            raise RuntimeError("Pose estimator đã đóng.")
        validate_frame(frame)
        validate_position(frame_index, timestamp)
        started = perf_counter()
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = self._landmarker.detect(self._image_factory(np.ascontiguousarray(rgb)))
        output = []
        for index, landmarks in enumerate(result.pose_landmarks or []):
            points = tuple(Landmark(i, float(p.x), float(p.y), float(p.z),
                                    None if getattr(p, "visibility", None) is None else float(p.visibility),
                                    None if getattr(p, "presence", None) is None else float(p.presence)) for i, p in enumerate(landmarks))
            output.append(PoseResult(index, points, frame_index, timestamp))
        self.last_processing_ms = (perf_counter() - started) * 1000
        return output

    def close(self) -> None:
        if not self.closed:
            self._landmarker.close()
            self.closed = True

    def __enter__(self):
        if self.closed:
            raise RuntimeError("Pose estimator đã đóng.")
        return self

    def __exit__(self, *_):
        self.close()
