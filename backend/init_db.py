"""Khởi tạo/kiểm tra schema an toàn trước chạy server; không xóa database hiện có."""

from .app.config import AppConfig
from .app.database import Database
import sys


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    database = Database(AppConfig.from_env().database_path)
    try:
        database.acquire_process_lock()
        database.initialize()
        print("Schema v1 đã sẵn sàng; dữ liệu hiện có được giữ nguyên.")
    finally:
        database.close()


if __name__ == "__main__":
    main()
