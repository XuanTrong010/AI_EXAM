"""Cấu hình local-first; không chứa đường dẫn máy cá nhân trong mã nguồn."""

from dataclasses import dataclass
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parents[2]


@dataclass(frozen=True)
class AppConfig:
    data_dir: Path = ROOT / ".tools/backend"
    source_root: Path = ROOT / ".tools/sources"
    model_root: Path = ROOT / "ai_engine/models"
    cors_origins: tuple[str, ...] = ("http://localhost:5173", "http://127.0.0.1:5173")
    webcam_enabled: bool = False
    max_source_bytes: int = 500 * 1024 * 1024
    worker_queue_size: int = 8
    ws_queue_size: int = 16
    max_ws_clients: int = 16
    ws_interval_s: float = 0.5
    heartbeat_s: float = 10.0
    send_timeout_s: float = 2.0
    shutdown_timeout_s: float = 15.0
    frame_cache_ttl_s: float = 60.0
    preview_max_width: int = 960
    preview_max_bytes: int = 512 * 1024
    preview_fps: float = 10.0
    preview_ttl_s: float = 5.0
    preview_duration_s: float = 120.0
    max_preview_clients: int = 4

    def __post_init__(self):
        if any("*" in origin for origin in self.cors_origins):
            raise ValueError("CORS chỉ dùng danh sách origin cụ thể.")
        if min(self.worker_queue_size, self.ws_queue_size, self.max_ws_clients, self.max_source_bytes) < 1:
            raise ValueError("Giới hạn queue và nguồn phải dương.")
        if min(self.ws_interval_s, self.heartbeat_s, self.send_timeout_s, self.shutdown_timeout_s) <= 0:
            raise ValueError("Thời gian cấu hình phải dương.")
        if not (32 <= self.preview_max_width <= 1920 and 1024 <= self.preview_max_bytes <= 2 * 1024 * 1024
                and 1 <= self.preview_fps <= 30 and 0 < self.preview_ttl_s <= 60
                and 1 <= self.preview_duration_s <= 600 and 1 <= self.max_preview_clients <= 16):
            raise ValueError("Giới hạn preview không hợp lệ.")

    @property
    def database_path(self) -> Path:
        return self.data_dir / "exam_guard.sqlite3"

    @classmethod
    def from_env(cls):
        """Ưu tiên biến tiến trình > .env ở ROOT > mặc định; không đọc .env.example.

        App factory giữ snapshot cấu hình, cần khởi động lại Backend khi đổi cờ camera.
        Cờ này chỉ cho phép yêu cầu mở camera; không kích hoạt thiết bị khi khởi động.
        """
        from dotenv import dotenv_values
        values = {**dotenv_values(ROOT / ".env"), **os.environ}

        def path(key, fallback):
            value = Path(values.get(key) or fallback)
            return value if value.is_absolute() else ROOT / value

        return cls(
            data_dir=path("AEG_DATA_DIR", ".tools/backend"),
            source_root=path("AEG_SOURCE_ROOT", ".tools/sources"),
            model_root=path("AEG_MODEL_ROOT", "ai_engine/models"),
            cors_origins=tuple(v.strip() for v in (values.get("AEG_CORS_ORIGINS") or "http://localhost:5173,http://127.0.0.1:5173").split(",") if v.strip()),
            webcam_enabled=(values.get("AEG_WEBCAM_ENABLED") or "false").lower() == "true",
            max_source_bytes=int(values.get("AEG_MAX_SOURCE_BYTES") or 524288000),
        )
