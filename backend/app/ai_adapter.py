"""Adapter chỉ gọi AIPipeline Phase 1; không triển khai lại mô hình."""

from contextlib import closing
from dataclasses import dataclass
from dataclasses import replace
import time

from .preview import PreviewFrame, encode_preview


@dataclass(frozen=True)
class AdapterOutput:
    result: object
    preview: PreviewFrame | None


class RealAIAdapter:
    is_mock = False

    def __init__(self, app_config):
        self.app_config = app_config

    def results(self, source, processing, stop):
        from ai_engine.config import EngineConfig
        from ai_engine.pipeline import AIPipeline
        from ai_engine.camera_sources import CameraSource
        config = EngineConfig(
            detection_enabled=processing.detection_enabled,
            pose_enabled=processing.pose_enabled,
            model_path=self.app_config.model_root / "yolo26n.pt",
            pose_model_path=self.app_config.model_root / "pose_landmarker_lite.task",
            device="0" if processing.compute_device == "gpu" else "cpu",
            confidence=processing.confidence_threshold,
            image_size=processing.input_image_size,
            max_gap_s=processing.max_gap_ms / 1000,
            visualize=processing.preview_enabled,
            draw_boxes=processing.overlays.show_bounding_box,
            draw_labels=processing.overlays.show_labels_and_confidence,
            draw_confidence=processing.overlays.show_labels_and_confidence,
            draw_pose=processing.overlays.show_pose_landmark,
            draw_metrics=processing.overlays.show_fps or processing.overlays.show_latency,
            draw_fps=processing.overlays.show_fps,
            draw_latency=processing.overlays.show_latency,
            precision=processing.precision,
            warmup_frames=processing.warmup_frames,
            live_latest=processing.live_latest,
            camera_width=processing.camera_width, camera_height=processing.camera_height,
            camera_fps=processing.camera_fps, camera_buffer_size=processing.camera_buffer_size,
        )
        # Khối này chỉ được worker thread gọi. Không có tải model tự động hoặc ghi media.
        with AIPipeline(config) as pipeline:
            yield None  # Tín hiệu model đã nạp xong.
            last_preview = -float("inf")
            with closing(pipeline.run(source, allow_webcam=isinstance(source, (int, CameraSource)), frame_step=processing.frame_step)) as stream:
                for output in stream:
                    if stop.is_set():
                        break
                    if processing.preview_enabled and time.monotonic() - last_preview >= 1 / self.app_config.preview_fps:
                        encode_started = time.perf_counter()
                        preview = encode_preview(output.image, output.result.frame_index, round(output.result.timestamp * 1000),
                                                 self.app_config, overlay_rendered=True, quality=processing.jpeg_quality)
                        result = replace(output.result, processing_time={**output.result.processing_time,
                                         "jpeg_encode_ms": (time.perf_counter() - encode_started) * 1000})
                        last_preview = time.monotonic()
                        yield AdapterOutput(result, preview)
                    else:
                        yield output.result
