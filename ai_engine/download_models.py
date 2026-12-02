"""Tải trọng số chính thức chỉ khi gọi lệnh này; inference không tự tải."""

import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

from .config import MODEL_DIR

SOURCES = {
    "yolo": ("yolo26n.pt", "https://github.com/ultralytics/assets/releases/download/v8.4.0/yolo26n.pt", "AGPL-3.0 / Enterprise; https://www.ultralytics.com/license", "9b09cc8bf347f0fc8a5f7657480587f25db09b34bf33b0652110fb03a8ad4fef"),
    "pose": ("pose_landmarker_lite.task", "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task", "Apache-2.0 theo model card được tài liệu Google liên kết; https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite", "59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a"),
}


def download_models(destination: Path = MODEL_DIR, only: str = "both") -> dict:
    destination.mkdir(parents=True, exist_ok=True)
    records = []
    for key,(name,url,license_note,expected_hash) in SOURCES.items():
        if only not in ("both",key):
            continue
        target = destination/name
        if not target.exists():
            temporary = target.with_suffix(target.suffix+".part")
            try:
                with urlopen(url,timeout=60) as response, temporary.open("xb") as stream:
                    total = 0
                    while chunk := response.read(1024*1024):
                        total += len(chunk)
                        if total > 100*1024*1024:
                            raise OSError("Trọng số vượt giới hạn 100 MiB.")
                        stream.write(chunk)
                if total < 1024:
                    raise OSError("Gói trọng số quá nhỏ; kiểm tra nguồn tải.")
                if hashlib.sha256(temporary.read_bytes()).hexdigest() != expected_hash:
                    raise OSError("Checksum trọng số không khớp bản đã chốt.")
                temporary.replace(target)
            finally:
                temporary.unlink(missing_ok=True)
        actual_hash = hashlib.sha256(target.read_bytes()).hexdigest()
        if actual_hash != expected_hash:
            raise OSError(f"Checksum file cục bộ không khớp: {target.name}; không tự ghi đè.")
        records.append({"name":name,"source":url,"license_note":license_note,"sha256":actual_hash,"bytes":target.stat().st_size})
    return {"models":records,"note":"Checksum ghi nhận sau tải, không phải chữ ký độc lập. Chỉ dùng nguồn chính thức tin cậy."}


def main() -> None:
    parser = argparse.ArgumentParser(description="Tải trọng số chính thức để nghiên cứu cục bộ.")
    parser.add_argument("--directory", type=Path, default=MODEL_DIR)
    parser.add_argument("--only", choices=("both","yolo","pose"), default="both")
    args = parser.parse_args()
    records = download_models(args.directory,args.only)
    print(json.dumps(records, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
