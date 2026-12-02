"""Registry nguồn và model cho phép; không nhận URL trọng số hoặc file hệ thống tùy ý."""

from functools import lru_cache
from pathlib import Path, PureWindowsPath
import hashlib

from .errors import DomainError
from .schemas import ModelsRead, ModelInfo, ProcessingSettings, SourceRead

IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".bmp", ".webp"}
VIDEO_SUFFIXES = {".mp4", ".avi", ".mov", ".mkv", ".webm"}


@lru_cache(maxsize=1)
def gpu_available() -> bool:
    try:
        import torch
        return bool(torch.cuda.is_available())
    except (ImportError, RuntimeError, OSError):
        return False


class Catalog:
    def __init__(self, config, gpu_probe=gpu_available, check_weights=True):
        self.config, self.gpu_probe, self.check_weights = config, gpu_probe, check_weights

    def resolve_source(self, identifier: str, source_type: str, activate_webcam=False, camera_token=None):
        if source_type == "webcam":
            if not self.config.webcam_enabled or not activate_webcam:
                raise DomainError(403, "WEBCAM_DISABLED", "Webcam cần bật cấu hình máy chủ và chủ động xác nhận khi bắt đầu.")
            if not identifier.startswith("webcam:") or not identifier[7:].isdigit() or int(identifier[7:]) > 255:
                raise DomainError(422, "INVALID_SOURCE", "Chỉ số webcam không hợp lệ.")
            from ai_engine.camera_sources import CameraSource, enumerate_cameras
            try:
                device = next((x for x in enumerate_cameras() if x.index == int(identifier[7:])), None)
            except (OSError, NotImplementedError):
                raise DomainError(503, "CAMERA_ENUMERATION_UNAVAILABLE", "Không liệt kê được camera Windows DirectShow.") from None
            if device is None:
                raise DomainError(404, "CAMERA_NOT_FOUND", "Camera không có trong danh sách hiện tại.")
            if camera_token != device.device_token:
                raise DomainError(409, "CAMERA_SELECTION_CHANGED", "Cần chọn lại camera và gửi deviceToken hiện tại.")
            return CameraSource(device.index, device.device_token)
        windows = PureWindowsPath(identifier)
        if windows.drive or windows.is_absolute() or ":" in identifier or ".." in windows.parts or ".." in Path(identifier).parts:
            raise DomainError(422, "INVALID_SOURCE", "Nguồn cần định danh tương đối nằm trong thư mục được phép.")
        root = self.config.source_root.resolve()
        path = (root / identifier).resolve()
        if not path.is_relative_to(root):
            raise DomainError(422, "INVALID_SOURCE", "Nguồn nằm ngoài thư mục được phép.")
        if not path.is_file():
            raise DomainError(422, "SOURCE_UNAVAILABLE", "Không tìm thấy nguồn trong thư mục được phép.")
        allowed = IMAGE_SUFFIXES if source_type == "image" else VIDEO_SUFFIXES
        if path.suffix.lower() not in allowed or path.stat().st_size > self.config.max_source_bytes:
            raise DomainError(422, "INVALID_SOURCE", "Định dạng hoặc kích thước nguồn không được hỗ trợ.")
        return path

    def sources(self):
        root = self.config.source_root
        if not root.exists():
            return []
        output = []
        for path in sorted(root.rglob("*")):
            if len(output) >= 100:
                break
            if path.suffix.lower() in IMAGE_SUFFIXES | VIDEO_SUFFIXES:
                identifier = path.relative_to(root).as_posix()
                kind = "image" if path.suffix.lower() in IMAGE_SUFFIXES else "video"
                try:
                    safe = self.resolve_source(identifier, kind)
                    output.append(SourceRead(source_id=identifier, source_type=kind, bytes=safe.stat().st_size))
                except DomainError:
                    pass
        return output

    def models(self):
        root = self.config.model_root
        def verified(key, name):
            path = root / name
            if not path.is_file():
                return False
            from ai_engine.download_models import SOURCES
            return hashlib.sha256(path.read_bytes()).hexdigest() == SOURCES[key][3]
        has_yolo = verified("yolo", "yolo26n.pt")
        has_pose = verified("pose", "pose_landmarker_lite.task")
        gpu = self.gpu_probe()
        return ModelsRead(gpu_available=gpu, models=[
            ModelInfo(model_id="yolo26n", name="YOLO26n", available=has_yolo, detection_enabled=True, pose_enabled=False, devices=["cpu", "gpu"] if gpu else ["cpu"], classes=["person", "cell phone", "book", "laptop", "backpack", "bottle"]),
            ModelInfo(model_id="pose-lite", name="MediaPipe Pose Lite", available=has_pose, detection_enabled=False, pose_enabled=True, devices=["cpu"], classes=[]),
            ModelInfo(model_id="combined", name="YOLO26n + Pose Lite", available=has_yolo and has_pose, detection_enabled=True, pose_enabled=True, devices=["cpu", "gpu"] if gpu else ["cpu"], classes=["person", "cell phone", "book", "laptop", "backpack", "bottle"]),
        ])

    def validate_processing(self, value: ProcessingSettings, require_files=False):
        if value.precision == "fp16" and (value.compute_device != "gpu" or not value.detection_enabled):
            raise DomainError(422, "PRECISION_UNAVAILABLE", "FP16 chỉ áp dụng YOLO GPU, không áp dụng pose CPU.")
        if not value.detection_enabled and not value.pose_enabled:
            raise DomainError(422, "INVALID_SETTINGS", "Cần bật ít nhất một module AI.")
        actual_mode = "combined" if value.detection_enabled and value.pose_enabled else "yolo26n" if value.detection_enabled else "pose-lite"
        if value.model_name != actual_mode:
            raise DomainError(422, "INVALID_SETTINGS", "Tên model/mode phải khớp các module AI được bật.")
        if value.model_name == "pose-lite" and value.detection_enabled:
            raise DomainError(422, "INVALID_SETTINGS", "pose-lite chỉ hỗ trợ module pose.")
        if value.compute_device == "gpu" and (not value.detection_enabled or not self.gpu_probe()):
            raise DomainError(422, "GPU_UNAVAILABLE", "GPU YOLO không khả dụng; pose chạy CPU.")
        if require_files and self.check_weights:
            from ai_engine.download_models import SOURCES
            for key, enabled in (("yolo", value.detection_enabled), ("pose", value.pose_enabled)):
                if enabled:
                    name, _, _, expected = SOURCES[key]
                    path = self.config.model_root / name
                    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != expected:
                        raise DomainError(503, "MODEL_UNAVAILABLE", "Trọng số chính thức chưa có hoặc checksum không khớp.")
