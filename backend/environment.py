"""Kiểm tra môi trường không khởi động app, mở camera hoặc ghi database."""

import argparse
from importlib import metadata
import json
from pathlib import Path
import subprocess
import sys

from .app.config import AppConfig


def inspect_environment(frontend_path=None, hardware=False):
    packages, problems = {}, []
    for name in ("fastapi", "uvicorn", "pydantic", "sqlalchemy", "websockets", "python-dotenv", "httpx", "pytest",
                 "ultralytics", "mediapipe", "opencv-python", "numpy", "torch", "torchvision"):
        try:
            packages[name] = metadata.version(name)
        except metadata.PackageNotFoundError:
            problems.append(f"Thiếu package {name}.")
    if sys.version_info[:2] != (3, 11):
        problems.append("Cần Python 3.11 theo môi trường đã kiểm chứng.")
    for name in ("opencv-contrib-python", "opencv-python-headless", "opencv-contrib-python-headless"):
        try:
            metadata.version(name)
            problems.append(f"Có {name}; không cài chồng nhiều distribution cv2.")
        except metadata.PackageNotFoundError:
            pass
    try:
        config = AppConfig.from_env()
        configuration = {"valid": True, "webcam_enabled": config.webcam_enabled, "cors_origins": list(config.cors_origins)}
    except (ValueError, TypeError):
        configuration = {"valid": False}
        problems.append("Cấu hình AEG không hợp lệ.")
    check = subprocess.run([sys.executable, "-m", "pip", "check"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if check.returncode:
        problems.append("pip check có xung đột; xem pip_check trong kết quả.")
    frontend = Path(frontend_path) if frontend_path else Path(__file__).resolve().parents[1] / "frontend"
    value = {"python": sys.version.split()[0], "packages": packages, "configuration": configuration,
             "pip_check": {"exit_code": check.returncode, "output": check.stdout.strip()},
             "frontend": {"available": (frontend / "package.json").is_file(),
                          "dependencies_present": (frontend / "node_modules/.bin/vite.cmd").is_file()},
             "problems": problems, "camera_opened": False}
    if hardware:
        try:
            import torch
            value["gpu"] = {"available": torch.cuda.is_available(),
                            "name": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None}
        except (ImportError, OSError, RuntimeError):
            value["gpu"] = {"available": False, "error": "Không đọc được GPU runtime."}
    return value


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--frontend-path", type=Path)
    parser.add_argument("--hardware", action="store_true")
    args = parser.parse_args()
    value = inspect_environment(args.frontend_path, args.hardware)
    print(json.dumps(value, ensure_ascii=False, indent=2))
    return 1 if value["problems"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
