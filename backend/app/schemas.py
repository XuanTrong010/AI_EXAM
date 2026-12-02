"""Schema công khai; alias camelCase theo RealApiService, WS giữ snake_case riêng."""

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel

SessionState = Literal["created", "starting", "running", "stopping", "completed", "failed"]
ReviewStatus = Literal["unreviewed", "confirmed_observation", "dismissed", "uncertain"]
ModelName = Literal["yolo26n", "pose-lite", "combined"]
Device = Literal["cpu", "gpu"]


class ApiModel(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True, alias_generator=to_camel, from_attributes=True, allow_inf_nan=False)


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    service: Literal["ai-exam-guard"] = "ai-exam-guard"


class ErrorBody(BaseModel):
    code: str
    message: str


class ErrorRead(BaseModel):
    error: ErrorBody


class PrivacySettings(ApiModel):
    store_video_by_default: Literal[False] = False
    external_upload_disabled: Literal[True] = True
    identity_recognition_disabled: Literal[True] = True
    store_pose_landmarks: Literal[False] = False


class OverlaySettings(ApiModel):
    show_bounding_box: bool = True
    show_labels_and_confidence: bool = True
    show_pose_landmark: bool = True
    show_fps: bool = True
    show_latency: bool = True


class ProcessingSettings(ApiModel):
    model_name: ModelName = "yolo26n"
    compute_device: Device = "cpu"
    confidence_threshold: float = Field(default=0.25, ge=0, le=1)
    input_image_size: Literal[320, 416, 640, 1280] = 640
    detection_enabled: bool = True
    pose_enabled: bool = False
    frame_step: int = Field(default=1, ge=1, le=120)
    preview_enabled: bool = False
    precision: Literal["fp32", "fp16"] = "fp32"
    warmup_frames: int = Field(default=0, ge=0, le=5)
    live_latest: bool = False
    camera_width: int | None = Field(default=None, ge=160, le=3840)
    camera_height: int | None = Field(default=None, ge=120, le=2160)
    camera_fps: int | None = Field(default=None, ge=1, le=120)
    camera_buffer_size: int | None = Field(default=None, ge=1, le=8)
    jpeg_quality: int = Field(default=75, ge=50, le=95)
    max_gap_ms: int = Field(default=500, ge=1, le=10000)
    event_min_duration_ms: int = Field(default=100, ge=0, le=10000)
    event_cooldown_ms: int = Field(default=200, ge=0, le=10000)
    overlays: OverlaySettings = Field(default_factory=OverlaySettings)
    privacy: PrivacySettings = Field(default_factory=PrivacySettings)


class SettingsPatch(ApiModel):
    model_name: ModelName | None = None
    compute_device: Device | None = None
    confidence_threshold: float | None = Field(default=None, ge=0, le=1)
    input_image_size: Literal[320, 416, 640, 1280] | None = None
    detection_enabled: bool | None = None
    pose_enabled: bool | None = None
    frame_step: int | None = Field(default=None, ge=1, le=120)
    preview_enabled: bool | None = None
    precision: Literal["fp32", "fp16"] | None = None
    warmup_frames: int | None = Field(default=None, ge=0, le=5)
    live_latest: bool | None = None
    camera_width: int | None = Field(default=None, ge=160, le=3840)
    camera_height: int | None = Field(default=None, ge=120, le=2160)
    camera_fps: int | None = Field(default=None, ge=1, le=120)
    camera_buffer_size: int | None = Field(default=None, ge=1, le=8)
    jpeg_quality: int | None = Field(default=None, ge=50, le=95)
    max_gap_ms: int | None = Field(default=None, ge=1, le=10000)
    event_min_duration_ms: int | None = Field(default=None, ge=0, le=10000)
    event_cooldown_ms: int | None = Field(default=None, ge=0, le=10000)
    overlays: OverlaySettings | None = None
    privacy: PrivacySettings | None = None


class SessionCreate(ApiModel):
    name: str = Field(min_length=1, max_length=120)
    video_source: str = Field(min_length=1, max_length=240)
    source_type: Literal["image", "video", "webcam"] = "video"
    model_name: ModelName | None = None
    compute_device: Device | None = None
    notes: str = Field(default="", max_length=4000)
    consent_confirmed: Literal[True]
    config: ProcessingSettings | None = None

    @field_validator("name", "video_source")
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError("Không được để trống.")
        return value.strip()


class SessionPatch(ApiModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    notes: str | None = Field(default=None, max_length=4000)
    model_name: ModelName | None = None
    config: ProcessingSettings | None = None

    @field_validator("name")
    @classmethod
    def nonblank(cls, value):
        if value is not None and not value.strip():
            raise ValueError("Tên không được trống.")
        return value.strip() if value is not None else value


class SessionStart(ApiModel):
    activate_webcam: bool = False
    camera_token: str | None = Field(default=None, min_length=64, max_length=64)


class SessionRead(ApiModel):
    session_id: str
    name: str
    video_source: str
    source_type: str
    status: SessionState
    created_at: str
    started_at: str | None
    ended_at: str | None
    model_name: str
    compute_device: str
    notes: str
    config: ProcessingSettings
    model_versions: dict[str, str]
    total_frames: int
    observation_count: int
    avg_fps: float | None
    avg_latency_ms: float | None
    is_mock: bool
    stop_reason: str | None


class SessionPage(ApiModel):
    items: list[SessionRead]
    total: int
    page: int
    page_size: int
    total_pages: int


class ReviewPatch(ApiModel):
    review_status: ReviewStatus
    reviewer_note: str = Field(default="", max_length=4000)


class EventRead(ApiModel):
    event_id: str
    session_id: str
    session_name: str
    event_type: str
    start_offset_ms: int
    end_offset_ms: int
    occurred_at: str
    confidence: float
    detected_objects: list[dict[str, Any]] = Field(default_factory=list)
    scene_statistics: dict[str, Any]
    review_status: ReviewStatus
    reviewer_note: str
    reviewed_at: str | None
    model_version: str
    is_mock: bool


class EventPage(ApiModel):
    items: list[EventRead]
    total: int
    page: int
    page_size: int
    total_pages: int
    next_cursor: str | None = None


class MetricRead(ApiModel):
    metric_id: str
    session_id: str
    timestamp: str
    offset_ms: int
    fps: float
    latency_ms: float
    inference_ms: float
    processed_frames: int
    processing_time: dict[str, float]
    class_counts: dict[str, int]
    class_confidences: dict[str, float]
    backend_processing_ms: float
    worker_processing_ms: float
    queue_wait_ms: float
    is_mock: bool
    sampling: dict[str, int]


class MetricPage(ApiModel):
    items: list[MetricRead]
    total: int
    page: int
    page_size: int
    total_pages: int


class PerformancePoint(ApiModel):
    timestamp_label: str
    offset_sec: float
    fps: float
    latency_ms: float
    inference_ms: float
    event_count: int
    cpu_percent: float | None = None
    gpu_percent: float | None = None


class ObjectClassStat(ApiModel):
    class_name: str
    display_label: str
    count: int
    avg_confidence: float


class AnalyticsRead(ApiModel):
    total_frames_processed: int
    avg_fps: float | None
    avg_latency_ms: float | None
    avg_inference_ms: float | None
    hardware_telemetry_available: bool = False
    cpu_usage_avg_percent: float | None = None
    gpu_usage_avg_percent: float | None = None
    time_series: list[PerformancePoint]
    object_class_stats: list[ObjectClassStat]
    real_evaluation_results: list[dict] = Field(default_factory=list)
    demo_evaluation_templates: list[dict] = Field(default_factory=list)
    has_data: bool
    is_mock: bool


class DashboardRead(ApiModel):
    total_sessions: int
    active_sessions: int
    total_observations: int
    unreviewed_observations: int
    ai_status: Literal["idle", "running", "unavailable"]
    avg_fps: float | None
    avg_latency_ms: float | None
    performance_series: list[PerformancePoint]
    recent_sessions: list[SessionRead]
    has_data: bool
    is_mock: bool


class ModelInfo(ApiModel):
    model_id: str
    name: str
    available: bool
    detection_enabled: bool
    pose_enabled: bool
    devices: list[str]
    classes: list[str]


class ModelsRead(ApiModel):
    models: list[ModelInfo]
    cpu_available: bool = True
    gpu_available: bool


class SourceRead(ApiModel):
    source_id: str
    source_type: Literal["image", "video"]
    bytes: int


class FrameRead(ApiModel):
    frame_index: int
    offset_ms: int
    fps: float
    latency_ms: float
    inference_ms: float
    processing_status: Literal["running", "idle"]
    detections: list[dict[str, Any]]
    pose_keypoints: list[dict] = Field(default_factory=list)
    is_mock: bool
    sampling: dict[str, int]
    detection_enabled: bool
    pose_enabled: bool
    width: int = 0
    height: int = 0
    preview_available: bool = False


class CameraRead(ApiModel):
    source_id: str
    index: int
    name: str
    device_token: str
    backend: Literal["dshow"] = "dshow"
    capture_status: Literal["not_tested"] = "not_tested"


class CamerasRead(ApiModel):
    enabled: bool
    enumeration_supported: bool
    devices: list[CameraRead]
    error_code: str | None = None


class SourceRequest(ApiModel):
    video_source: str = Field(min_length=1, max_length=240)
    source_type: Literal["image", "video", "webcam"]
    consent_confirmed: Literal[True]
    activate_webcam: bool = False
    camera_token: str | None = Field(default=None, min_length=64, max_length=64)


class SourceCheckRead(ApiModel):
    readable: bool
    width: int
    height: int
    source_fps: float
    fps_is_estimated: bool
    frame_index: int
    offset_ms: int


class PreviewRead(ApiModel):
    preview_id: str
    status: Literal["starting", "running", "stopping", "completed", "failed"]
    source_type: Literal["image", "video", "webcam"]
    error_code: str | None = None
    frame_index: int | None = None
    offset_ms: int | None = None
    width: int | None = None
    height: int | None = None
    overlay_rendered: bool = False
    expires_in_seconds: float


class ReportRead(ApiModel):
    report_id: str
    session_id: str
    session_name: str
    generated_at: str
    model_name: str
    compute_device: str
    input_size: int
    confidence_threshold: float
    video_source: str
    total_frames: int
    avg_fps: float | None
    avg_latency_ms: float | None
    observation_summary: dict[str, Any]
    research_notes: str
    events: list[EventRead]
    config: ProcessingSettings
    model_versions: dict[str, str]
    events_truncated: bool = False
    evaluation_results: list[dict] = Field(default_factory=list)
    limitations: list[str]
    is_mock: bool
