"""JPEG/MJPEG trong RAM: một frame mới nhất, số client và thời gian hữu hạn."""

import asyncio
from dataclasses import dataclass
import threading
import time

from .errors import DomainError


@dataclass(frozen=True)
class PreviewFrame:
    jpeg: bytes
    frame_index: int
    offset_ms: int
    width: int
    height: int
    overlay_rendered: bool

    def headers(self) -> dict[str, str]:
        return {"X-Frame-Index": str(self.frame_index), "X-Offset-Ms": str(self.offset_ms),
                "X-Frame-Width": str(self.width), "X-Frame-Height": str(self.height),
                "X-Overlay-Rendered": str(self.overlay_rendered).lower(), "Cache-Control": "no-store"}


def encode_preview(image, frame_index: int, offset_ms: int, config, *, overlay_rendered: bool, quality: int = 75) -> PreviewFrame:
    """Chỉ gọi ngoài event loop; resize cả ảnh đã vẽ nên hộp và pixel cùng hệ quy chiếu."""
    import cv2
    height, width = image.shape[:2]
    if width > config.preview_max_width:
        image = cv2.resize(image, (config.preview_max_width, max(1, round(height * config.preview_max_width / width))))
    if not 50 <= quality <= 95:
        raise ValueError("JPEG quality cần trong50..95.")
    ok, encoded = cv2.imencode(".jpg", image, [cv2.IMWRITE_JPEG_QUALITY, quality])
    if not ok or encoded.nbytes > config.preview_max_bytes:
        raise ValueError("Frame preview vượt giới hạn hoặc không mã hóa được.")
    height, width = image.shape[:2]
    return PreviewFrame(encoded.tobytes(), frame_index, offset_ms, width, height, overlay_rendered)


class PreviewStore:
    def __init__(self, config):
        self.config = config
        self.lock = threading.RLock()
        self.owner = None
        self.frame = None
        self.updated = 0.0
        self.completed = True
        self.clients = set()

    def begin(self, owner: str) -> None:
        with self.lock:
            self.owner, self.frame, self.completed = owner, None, False

    def put(self, owner: str, frame: PreviewFrame) -> None:
        if len(frame.jpeg) > self.config.preview_max_bytes:
            raise ValueError("JPEG vượt giới hạn bộ nhớ preview.")
        with self.lock:
            if owner == self.owner and not self.completed:
                self.frame, self.updated = frame, time.monotonic()

    def finish(self, owner: str, *, clear=False) -> None:
        with self.lock:
            if owner == self.owner:
                self.completed = True
                if clear:
                    self.frame = None

    def expire(self) -> None:
        with self.lock:
            if self.frame is not None and time.monotonic() - self.updated > self.config.preview_ttl_s:
                self.frame = None

    def get(self, owner: str) -> PreviewFrame:
        self.expire()
        with self.lock:
            if owner != self.owner or self.frame is None:
                raise DomainError(404, "PREVIEW_NOT_AVAILABLE", "Chưa có frame preview hoặc cache đã hết hạn.")
            return self.frame

    def reserve(self):
        store = self
        with self.lock:
            if len(self.clients) >= self.config.max_preview_clients:
                raise DomainError(429, "PREVIEW_CLIENT_LIMIT", "Đã đạt giới hạn client preview.")
            token = object()
            self.clients.add(token)

        class Lease:
            def close(self):
                with store.lock:
                    store.clients.discard(token)

        return Lease()

    async def mjpeg(self, owner, request, lease):
        """Pull latest, không queue theo client; disconnect chỉ đóng stream, không dừng AI."""
        started, last_index = time.monotonic(), -1
        try:
            while time.monotonic() - started < self.config.preview_duration_s:
                if await request.is_disconnected():
                    break
                with self.lock:
                    same_owner = self.owner == owner
                    completed = self.completed
                if not same_owner:
                    break
                try:
                    frame = self.get(owner)
                except DomainError:
                    if completed:
                        break
                    await asyncio.sleep(.05)
                    continue
                if frame.frame_index != last_index:
                    headers = {"Content-Type": "image/jpeg", "Content-Length": str(len(frame.jpeg)), **frame.headers()}
                    prefix = "--frame\r\n" + "\r\n".join(f"{k}: {v}" for k,v in headers.items()) + "\r\n\r\n"
                    yield prefix.encode("ascii") + frame.jpeg + b"\r\n"
                    last_index = frame.frame_index
                if completed:
                    break
                await asyncio.sleep(1 / self.config.preview_fps)
            yield b"--frame--\r\n"
        finally:
            lease.close()
