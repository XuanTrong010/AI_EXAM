"""Pipeline đồng bộ, độc lập Backend/Frontend; mỗi nguồn reset thống kê."""

from contextlib import ExitStack
from dataclasses import dataclass, replace
import logging
from time import perf_counter

import numpy as np

from .config import EngineConfig
from .detection_result import DetectionResult
from .detector import ObjectDetector
from .event_result import SceneStatistics
from .performance import PerformanceMonitor
from .pose_estimator import PoseEstimator
from .pose_result import PoseResult
from .temporal_analyzer import TemporalAnalyzer
from .utils import JsonResult, validate_frame, validate_position
from .video_capture import Frame, VideoCapture
from .camera_sources import CameraSource
from .visualization import draw_overlay

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class PipelineResult(JsonResult):
    frame_index: int
    timestamp: float
    detections: list[DetectionResult]
    pose_results: list[PoseResult]
    scene_statistics: SceneStatistics
    processing_time: dict[str, float]
    fps: float
    frame_size: tuple[int, int]
    detection_enabled: bool
    pose_enabled: bool
    capture_policy: str = 'sequential'
    capture_dropped_frames: int = 0


@dataclass(frozen=True)
class PipelineOutput:
    result: PipelineResult
    image: np.ndarray


class AIPipeline:
    def __init__(self, config: EngineConfig | None = None, *, detector=None, pose_estimator=None):
        self.config = config or EngineConfig()
        self.detector = detector
        self.pose_estimator = pose_estimator
        self.temporal = TemporalAnalyzer(self.config.temporal_window_s, self.config.max_gap_s)
        self.performance = PerformanceMonitor()
        self._resources = None

    def open(self):
        if self._resources is not None:
            raise RuntimeError("Pipeline đã mở.")
        resources = ExitStack()
        try:
            if self.config.detection_enabled:
                if self.detector is None:
                    self.detector = ObjectDetector(self.config)
                resources.callback(self.detector.close)
            if self.config.pose_enabled:
                if self.pose_estimator is None:
                    self.pose_estimator = PoseEstimator(self.config)
                resources.callback(self.pose_estimator.close)
            self._resources = resources
            self.reset()
            for index in range(self.config.warmup_frames):
                self.process_frame(Frame(np.zeros((self.config.image_size,self.config.image_size,3),dtype=np.uint8),index,index/30))
            self.reset()
            logger.info("Pipeline đã mở: detection=%s, pose=%s, device=%s", self.config.detection_enabled, self.config.pose_enabled, self.config.device)
            return self
        except Exception:
            resources.close()
            self._resources = None
            self.detector = self.pose_estimator = None
            raise

    def reset(self) -> None:
        self.temporal.reset()
        self.performance.reset()

    def process_frame(self, frame: Frame) -> PipelineOutput:
        if self._resources is None:
            raise RuntimeError("Pipeline chưa mở.")
        validate_frame(frame.image)
        validate_position(frame.frame_index, frame.timestamp)
        if frame.read_time_ms < 0:
            raise ValueError("read_time_ms không âm.")
        started = perf_counter()
        image = np.ascontiguousarray(frame.image)
        stages = {"read_ms": frame.read_time_ms, "preprocess_ms": (perf_counter()-started)*1000}
        before = perf_counter()
        detections = self.detector.detect(image, frame.frame_index, frame.timestamp) if self.config.detection_enabled else []
        stages["detection_ms"] = (perf_counter()-before)*1000
        if self.config.detection_enabled:
            for key,value in getattr(self.detector, "last_model_times_ms", {}).items():
                stages[f"yolo_{key}_ms"] = value
        before = perf_counter()
        poses = self.pose_estimator.estimate(image, frame.frame_index, frame.timestamp) if self.config.pose_enabled else []
        stages["pose_ms"] = (perf_counter()-before)*1000
        before = perf_counter()
        scene = self.temporal.update(detections, frame.frame_index, frame.timestamp)
        stages["postprocess_ms"] = (perf_counter()-before)*1000
        before = perf_counter()
        elapsed = frame.read_time_ms + (perf_counter()-started)*1000
        rendered = draw_overlay(image, detections, poses, config=self.config,
                                metrics={"frame_index":frame.frame_index,"fps":1000/elapsed if elapsed else 0.0,"latency_ms":elapsed}) if self.config.visualize else image
        stages["visualization_ms"] = (perf_counter()-before)*1000
        stages["total_ms"] = frame.read_time_ms + (perf_counter()-started)*1000
        monitor_started = perf_counter()
        summary = self.performance.record(stages, summarize=not self.config.optimize_overhead)
        stages["monitor_ms"] = (perf_counter() - monitor_started) * 1000
        if frame.captured_at is not None:
            stages["frame_age_ms"] = max(0.0, (started - frame.captured_at) * 1000)
        height,width = image.shape[:2]
        result = PipelineResult(frame.frame_index, frame.timestamp, detections, poses, scene, stages,
                                summary["processing_fps"], (width,height), self.config.detection_enabled, self.config.pose_enabled)
        return PipelineOutput(result, rendered)

    def run(self, source, *, allow_webcam: bool = False, frame_step: int = 1):
        if frame_step < 1:
            raise ValueError("frame_step phải dương.")
        if self._resources is None:
            raise RuntimeError("Pipeline chưa mở.")
        self.reset()
        is_camera = isinstance(source, (int, CameraSource))
        capture_type = VideoCapture
        if is_camera and self.config.live_latest:
            from .live_capture import LatestCapture
            capture_type = LatestCapture
        with capture_type(source, allow_webcam=allow_webcam, resize_width=self.config.resize_width, fallback_fps=self.config.fallback_fps,
                          requested_width=self.config.camera_width, requested_height=self.config.camera_height,
                          requested_fps=self.config.camera_fps, buffer_size=self.config.camera_buffer_size) as capture:
            for frame in capture:
                if frame.frame_index % frame_step == 0:
                    output = self.process_frame(frame)
                    if is_camera and self.config.live_latest:
                        output = PipelineOutput(replace(output.result,capture_policy='latest',capture_dropped_frames=capture.dropped),output.image)
                    yield output

    def close(self) -> None:
        resources, self._resources = self._resources, None
        try:
            if resources is not None:
                resources.close()
        finally:
            self.detector = self.pose_estimator = None

    def __enter__(self):
        return self.open()

    def __exit__(self, *_):
        self.close()
