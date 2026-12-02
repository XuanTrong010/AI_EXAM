"""Điều phối quyền mở nguồn dùng chung giữa AI, probe và preview không AI."""

import asyncio
import threading
import time
from uuid import uuid4

from ai_engine.camera_sources import CameraSource

from .errors import DomainError
from .preview import PreviewStore, encode_preview
from .schemas import CameraRead, CamerasRead, PreviewRead, SourceCheckRead


def default_capture(*args, **kwargs):
    """Backend chỉ cài core vẫn khởi động; thư viện hình ảnh chỉ nạp khi người dùng mở nguồn."""
    from ai_engine.video_capture import VideoCapture
    return VideoCapture(*args, **kwargs)


class VideoSourceManager:
    def __init__(self, config, catalog, worker, *, capture_factory=default_capture):
        self.config, self.catalog, self.worker = config, catalog, worker
        self.capture_factory = capture_factory
        self.store = PreviewStore(config)
        self.inspection_active = False
        self.thread = None
        self.stop_event = threading.Event()
        self.current = None
        self.shutdown = False
        self.started = 0.0

    def busy(self) -> bool:
        return self.inspection_active or (self.thread is not None and self.thread.is_alive())

    def ensure_free(self) -> None:
        if self.shutdown:
            raise DomainError(503, "SHUTTING_DOWN", "Nguồn đang đóng cùng ứng dụng.")
        if self.worker.active_id or self.busy():
            raise DomainError(409, "SOURCE_BUSY", "Nguồn đang được AI, probe hoặc preview khác sử dụng.")

    def cameras(self) -> CamerasRead:
        from ai_engine.camera_sources import enumerate_cameras
        try:
            devices = enumerate_cameras()
            return CamerasRead(enabled=self.config.webcam_enabled, enumeration_supported=True,
                               devices=[CameraRead(source_id=f"webcam:{d.index}", index=d.index, name=d.name,
                                                   device_token=d.device_token) for d in devices])
        except (OSError, NotImplementedError):
            return CamerasRead(enabled=self.config.webcam_enabled, enumeration_supported=False, devices=[],
                               error_code="CAMERA_ENUMERATION_UNAVAILABLE")

    def resolve(self, request):
        return self.catalog.resolve_source(request.video_source, request.source_type, request.activate_webcam, request.camera_token)

    def check(self, request) -> SourceCheckRead:
        with self.worker.lock:
            self.ensure_free()
            source = self.resolve(request)
            self.inspection_active = True
        try:
            with self.capture_factory(source, allow_webcam=isinstance(source, (int, CameraSource))) as capture:
                frame = capture.read()
                if frame is None:
                    raise OSError("Nguồn không có khung hình.")
                height, width = frame.image.shape[:2]
                return SourceCheckRead(readable=True, width=width, height=height, source_fps=capture.fps,
                                       fps_is_estimated=capture.fps_is_estimated, frame_index=frame.frame_index,
                                       offset_ms=round(frame.timestamp * 1000))
        except ImportError:
            raise DomainError(503, "SOURCE_RUNTIME_UNAVAILABLE", "Thiếu thư viện đọc nguồn; cài bộ AI đã kiểm chứng trước khi mở nguồn.") from None
        except (OSError, ValueError, RuntimeError):
            raise DomainError(409, "SOURCE_UNREADABLE", "Nguồn không đọc được; có thể bị chiếm dụng, ngắt kết nối hoặc sai định dạng.") from None
        finally:
            with self.worker.lock:
                self.inspection_active = False

    def start_preview(self, request) -> PreviewRead:
        with self.worker.lock:
            self.ensure_free()
            source = self.resolve(request)
            owner = str(uuid4())
            self.stop_event = threading.Event()
            stop = self.stop_event
            self.current = PreviewRead(preview_id=owner, status="starting", source_type=request.source_type,
                                       expires_in_seconds=self.config.preview_duration_s)
            self.started = time.monotonic()
            self.store.begin(owner)

            def produce():
                started = time.monotonic()
                try:
                    with self.capture_factory(source, allow_webcam=isinstance(source, (int, CameraSource)),
                                              resize_width=self.config.preview_max_width) as capture:
                        with self.worker.lock:
                            if self.current.status == "starting":
                                self.current.status = "running"
                        while not stop.is_set() and time.monotonic() - started < self.config.preview_duration_s:
                            before = time.monotonic()
                            frame = capture.read()
                            if frame is None:
                                break
                            packet = encode_preview(frame.image, frame.frame_index, round(frame.timestamp * 1000), self.config,
                                                    overlay_rendered=False)
                            self.store.put(owner, packet)
                            with self.worker.lock:
                                self.current.frame_index, self.current.offset_ms = packet.frame_index, packet.offset_ms
                                self.current.width, self.current.height = packet.width, packet.height
                                self.current.expires_in_seconds = max(0, self.config.preview_duration_s - (time.monotonic() - started))
                            delay = 1 / self.config.preview_fps
                            if capture.fps > 0:
                                delay = max(delay, 1 / capture.fps)
                            stop.wait(max(0, delay - (time.monotonic() - before)))
                    with self.worker.lock:
                        self.current.status = "completed"
                except Exception:
                    with self.worker.lock:
                        self.current.status, self.current.error_code = "failed", "SOURCE_READ_FAILED"
                finally:
                    self.store.finish(owner, clear=stop.is_set())

            self.thread = threading.Thread(target=produce, name="exam-guard-preview", daemon=True)
            try:
                self.thread.start()
            except Exception:
                self.current.status, self.current.error_code = "failed", "PREVIEW_WORKER_UNAVAILABLE"
                self.store.finish(owner, clear=True)
                raise DomainError(503, "PREVIEW_WORKER_UNAVAILABLE", "Không khởi tạo được preview worker.") from None
            value = self.current.model_copy(deep=True)
            value.expires_in_seconds = (max(0, self.config.preview_duration_s - (time.monotonic() - self.started))
                                       if value.status in {"starting", "running", "stopping"} else 0)
            return value

    def status(self, owner: str) -> PreviewRead:
        with self.worker.lock:
            if self.current is None or self.current.preview_id != owner:
                raise DomainError(404, "PREVIEW_NOT_FOUND", "Không có preview này trong bộ nhớ hiện tại.")
            value = self.current.model_copy(deep=True)
            value.expires_in_seconds = (max(0, self.config.preview_duration_s - (time.monotonic() - self.started))
                                       if value.status in {"starting", "running", "stopping"} else 0)
            return value

    def stop_preview(self, owner: str) -> PreviewRead:
        with self.worker.lock:
            self.status(owner)
            if self.current.status in {"starting", "running"}:
                self.current.status = "stopping"
            self.stop_event.set()
            self.store.finish(owner, clear=True)
            return self.status(owner)

    async def close(self):
        self.shutdown = True
        self.stop_event.set()
        deadline = time.monotonic() + self.config.shutdown_timeout_s
        while self.inspection_active and time.monotonic() < deadline:
            await asyncio.sleep(.05)
        if self.inspection_active:
            raise RuntimeError("Thao tác kiểm tra nguồn chưa đóng.")
        if self.thread is not None:
            await asyncio.to_thread(self.thread.join, self.config.shutdown_timeout_s)
            if self.thread.is_alive():
                raise RuntimeError("Nguồn preview chưa đóng; native call chưa trả về.")
        if self.store.owner is not None:
            self.store.finish(self.store.owner, clear=True)
