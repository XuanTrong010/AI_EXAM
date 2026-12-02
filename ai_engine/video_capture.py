"""Nguồn ảnh/video/webcam độc lập với mô hình; không lưu hoặc truyền media."""

from dataclasses import dataclass
from pathlib import Path
from time import perf_counter
import math

import cv2
import numpy as np

from .utils import validate_frame
from .camera_sources import CameraSource


@dataclass(frozen=True)
class Frame:
    image: np.ndarray
    frame_index: int
    timestamp: float
    read_time_ms: float = 0.0
    original_size: tuple[int, int] | None = None
    captured_at: float | None = None


class VideoCapture:
    """Context manager; timestamp là giây từ đầu nguồn, frame_index bắt đầu từ 0."""

    IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp"}

    def __init__(self, source: str | Path | int | CameraSource, *, allow_webcam: bool = False, resize_width: int | None = None, fallback_fps: float = 30.0,
                 requested_width=None, requested_height=None, requested_fps=None, buffer_size=None):
        if isinstance(source, bool) or not isinstance(source, (str, Path, int, CameraSource)):
            raise ValueError("Nguồn phải là đường dẫn cục bộ hoặc chỉ số webcam.")
        if isinstance(source, int) and (source < 0 or not allow_webcam):
            raise ValueError("Webcam chỉ được mở khi chủ động bật allow_webcam.")
        if isinstance(source, CameraSource) and (not allow_webcam or not 0 <= source.index <= 255):
            raise ValueError("Camera cần lựa chọn hợp lệ và quyền mở chủ động.")
        if resize_width is not None and resize_width < 1:
            raise ValueError("resize_width phải dương.")
        if not math.isfinite(fallback_fps) or fallback_fps <= 0:
            raise ValueError("fallback_fps phải dương.")
        self.source = source
        self.resize_width = resize_width
        self.fallback_fps = fallback_fps
        self._capture = None
        self._image = None
        self._opened = False
        self._index = 0
        self.fps = fallback_fps
        self.fps_is_estimated = False
        self.width = self.height = 0
        self._started = 0.0
        self.requested = [(cv2.CAP_PROP_FRAME_WIDTH, requested_width), (cv2.CAP_PROP_FRAME_HEIGHT, requested_height),
                          (cv2.CAP_PROP_FPS, requested_fps), (cv2.CAP_PROP_BUFFERSIZE, buffer_size)]
        if any(v is not None and (isinstance(v, bool) or not isinstance(v, int) or not 1 <= v <= 4096) for _,v in self.requested):
            raise ValueError("Thuộc tính camera cần số nguyên dương hữu hạn.")
        self.property_results = []

    def open(self):
        if self._opened:
            raise RuntimeError("Nguồn đã mở.")
        self._index = 0
        self.fps_is_estimated = False
        try:
            is_camera = isinstance(self.source, (int, CameraSource))
            if not is_camera:
                path = Path(self.source)
                if not path.is_file():
                    raise FileNotFoundError(f"Không tìm thấy nguồn cục bộ: {path}")
                if path.suffix.lower() in self.IMAGE_SUFFIXES:
                    # imdecode hỗ trợ đường dẫn Unicode trên Windows.
                    self._image = cv2.imdecode(np.fromfile(path, dtype=np.uint8), cv2.IMREAD_COLOR)
                    if self._image is None:
                        raise OSError("Không giải mã được ảnh.")
                    self.height, self.width = self._image.shape[:2]
            if self._image is None:
                if isinstance(self.source, CameraSource):
                    self.source.verify()
                    self._capture = cv2.VideoCapture(self.source.index, cv2.CAP_DSHOW)
                else:
                    self._capture = cv2.VideoCapture(self.source if isinstance(self.source, int) else str(self.source))
                if not self._capture.isOpened():
                    raise OSError("Không mở được video/webcam; không tự chuyển nguồn khác.")
                if is_camera:
                    self.property_results = [{"property":prop,"requested":value,"accepted":bool(self._capture.set(prop,value)),
                                              "actual":self._capture.get(prop)} for prop,value in self.requested if value is not None]
                value = self._capture.get(cv2.CAP_PROP_FPS)
                self.fps_is_estimated = not math.isfinite(value) or value <= 0
                self.fps = self.fallback_fps if self.fps_is_estimated else float(value)
                self.width = int(self._capture.get(cv2.CAP_PROP_FRAME_WIDTH))
                self.height = int(self._capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
            else:
                self.fps = 0.0
            self._started = perf_counter()
            self._opened = True
            return self
        except Exception:
            self.close()
            raise

    def read(self) -> Frame | None:
        if not self._opened:
            raise RuntimeError("Nguồn chưa mở hoặc đã đóng.")
        started = perf_counter()
        if self._image is not None:
            if self._index:
                return None
            image = self._image.copy()
            timestamp = 0.0
        else:
            ok, image = self._capture.read()
            if not ok:
                if isinstance(self.source, (int, CameraSource)):
                    raise OSError("Webcam không trả khung hình.")
                return None  # OpenCV không phân biệt EOF với lỗi decoder giữa luồng.
            timestamp = perf_counter() - self._started if isinstance(self.source, (int, CameraSource)) else self._index / self.fps
        validate_frame(image)
        height, width = image.shape[:2]
        if self.resize_width is not None and self.resize_width != width:
            image = cv2.resize(image, (self.resize_width, max(1, round(height * self.resize_width / width))))
        result = Frame(image, self._index, timestamp, (perf_counter() - started) * 1000, (width, height), perf_counter())
        self._index += 1
        return result

    def close(self) -> None:
        if self._capture is not None:
            self._capture.release()
        self._capture = self._image = None
        self._opened = False

    def __iter__(self):
        while (frame := self.read()) is not None:
            yield frame

    def __enter__(self):
        return self.open()

    def __exit__(self, *_):
        self.close()
