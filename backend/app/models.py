"""SQLite chỉ lưu metadata toàn cảnh, không lưu frame, mặt hoặc pose landmark."""

from sqlalchemy import Boolean, CheckConstraint, Float, ForeignKey, Index, Integer, JSON, String, Text, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class SchemaVersion(Base):
    __tablename__ = "schema_version"
    id: Mapped[int] = mapped_column(primary_key=True)
    version: Mapped[int] = mapped_column(nullable=False)


class ResearchSession(Base):
    __tablename__ = "sessions"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    source_id: Mapped[str] = mapped_column(String(240))
    source_type: Mapped[str] = mapped_column(String(10))
    status: Mapped[str] = mapped_column(String(12), default="created", index=True)
    created_at: Mapped[str] = mapped_column(String(40), index=True)
    started_at: Mapped[str | None] = mapped_column(String(40))
    ended_at: Mapped[str | None] = mapped_column(String(40))
    config: Mapped[dict] = mapped_column(JSON)
    model_versions: Mapped[dict] = mapped_column(JSON, default=dict)
    notes: Mapped[str] = mapped_column(Text, default="")
    consent_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)
    is_mock: Mapped[bool] = mapped_column(Boolean, default=False)
    stop_reason: Mapped[str | None] = mapped_column(String(40))
    total_frames: Mapped[int] = mapped_column(Integer, default=0)
    __table_args__ = (
        CheckConstraint("status IN ('created','starting','running','stopping','completed','failed')"),
        CheckConstraint("source_type IN ('image','video','webcam')"),
        CheckConstraint("total_frames >= 0"),
        Index("one_active_session", text("(1)"), unique=True, sqlite_where=text("status IN ('starting','running','stopping')")),
    )


class Observation(Base):
    __tablename__ = "observations"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"), index=True)
    event_type: Mapped[str] = mapped_column(String(50), index=True)
    start_offset_ms: Mapped[int] = mapped_column(Integer)
    end_offset_ms: Mapped[int] = mapped_column(Integer)
    occurred_at: Mapped[str] = mapped_column(String(40), index=True)
    confidence: Mapped[float] = mapped_column(Float)
    scene_statistics: Mapped[dict] = mapped_column(JSON)
    review_status: Mapped[str] = mapped_column(String(30), default="unreviewed", index=True)
    reviewer_note: Mapped[str] = mapped_column(Text, default="")
    reviewed_at: Mapped[str | None] = mapped_column(String(40))
    model_version: Mapped[str] = mapped_column(String(60))
    is_mock: Mapped[bool] = mapped_column(Boolean, default=False)
    __table_args__ = (
        CheckConstraint("start_offset_ms >= 0 AND end_offset_ms >= start_offset_ms"),
        CheckConstraint("confidence >= 0 AND confidence <= 1"),
        CheckConstraint("review_status IN ('unreviewed','confirmed_observation','dismissed','uncertain')"),
        Index("ix_observation_session_offset", "session_id", "start_offset_ms", "id"),
    )


class PerformanceMetric(Base):
    __tablename__ = "performance_metrics"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"), index=True)
    timestamp: Mapped[str] = mapped_column(String(40), index=True)
    offset_ms: Mapped[int] = mapped_column(Integer)
    fps: Mapped[float] = mapped_column(Float)
    latency_ms: Mapped[float] = mapped_column(Float)
    inference_ms: Mapped[float] = mapped_column(Float)
    processed_frames: Mapped[int] = mapped_column(Integer)
    processing_time: Mapped[dict] = mapped_column(JSON)
    class_counts: Mapped[dict] = mapped_column(JSON)
    class_confidences: Mapped[dict] = mapped_column(JSON)
    backend_processing_ms: Mapped[float] = mapped_column(Float, default=0)
    worker_processing_ms: Mapped[float] = mapped_column(Float, default=0)
    queue_wait_ms: Mapped[float] = mapped_column(Float, default=0)
    sampling: Mapped[dict] = mapped_column(JSON, default=dict)
    is_mock: Mapped[bool] = mapped_column(Boolean, default=False)
    __table_args__ = (
        CheckConstraint("offset_ms >= 0 AND processed_frames >= 0"),
        CheckConstraint("fps >= 0 AND latency_ms >= 0 AND inference_ms >= 0"),
        Index("ix_metric_session_offset", "session_id", "offset_ms"),
    )


class StoredSettings(Base):
    __tablename__ = "settings"
    id: Mapped[int] = mapped_column(primary_key=True)
    value: Mapped[dict] = mapped_column(JSON)
    updated_at: Mapped[str] = mapped_column(String(40))


class ReportSnapshot(Base):
    __tablename__ = "reports"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"), index=True)
    generated_at: Mapped[str] = mapped_column(String(40))
    content: Mapped[dict] = mapped_column(JSON)
