"""Nghiệp vụ phiên, quan sát, metrics, cấu hình và báo cáo; transaction tách theo operation."""

from __future__ import annotations

import base64
from collections import Counter
from importlib import metadata
import json
import math
import time
from uuid import uuid4
from typing import TYPE_CHECKING

from sqlalchemy import func, select

from .errors import DomainError
from .models import Observation, PerformanceMetric, ReportSnapshot, ResearchSession, StoredSettings
from .repositories import EventRepository, MetricRepository, SessionRepository, paginate, require
from .schemas import (AnalyticsRead, DashboardRead, EventPage, EventRead, FrameRead, MetricPage, MetricRead,
                      ObjectClassStat, PerformancePoint, ProcessingSettings, ReportRead, SessionPage, SessionRead,
                      SessionCreate, SessionPatch, SessionStart, SettingsPatch, ReviewPatch)
from .websocket import utc_now
from .sources import VideoSourceManager

if TYPE_CHECKING:
    from .catalog import Catalog
    from .config import AppConfig
    from .database import Database
    from .worker import WorkerManager


class Services:
    def __init__(self, database: Database, catalog: Catalog, worker: WorkerManager, config: AppConfig) -> None:
        self.database, self.catalog, self.worker, self.config = database, catalog, worker, config
        self._open_events = {}
        self._last_offsets = {}
        self._latest_frame = None
        self.sources = VideoSourceManager(config, catalog, worker)
        worker.preview_store = self.sources.store

    def initialize(self) -> None:
        with self.database.session() as db:
            if db.get(StoredSettings, 1) is None:
                db.add(StoredSettings(id=1, value=ProcessingSettings().model_dump(), updated_at=utc_now()))
            # Process lock bảo đảm không sửa phiên đang chạy của process khác.
            for row in db.scalars(select(ResearchSession).where(ResearchSession.status.in_(("starting", "running", "stopping")))):
                row.status, row.ended_at, row.stop_reason = "failed", utc_now(), "interrupted"

    def settings(self) -> ProcessingSettings:
        with self.database.session() as db:
            return ProcessingSettings.model_validate(db.get(StoredSettings, 1).value)

    @staticmethod
    def select_model(value: ProcessingSettings, model_name: str | None) -> ProcessingSettings:
        data = value.model_dump()
        if model_name:
            data.update(model_name=model_name, detection_enabled=model_name != "pose-lite", pose_enabled=model_name != "yolo26n")
        return ProcessingSettings.model_validate(data)

    def patch_settings(self, patch: SettingsPatch) -> ProcessingSettings:
        with self.worker.lock, self.database.session() as db:
            if self.worker.active_id or SessionRepository.active(db):
                raise DomainError(409, "SESSION_ACTIVE", "Chỉ đổi cấu hình mặc định khi không có phiên đang xử lý.")
            current = ProcessingSettings.model_validate(db.get(StoredSettings, 1).value)
            changes = patch.model_dump(exclude_unset=True, exclude_none=True)
            value = self.select_model(current, changes.get("model_name")).model_dump()
            value.update(changes)
            updated = ProcessingSettings.model_validate(value)
            self.catalog.validate_processing(updated)
            row = db.get(StoredSettings, 1)
            row.value, row.updated_at = updated.model_dump(), utc_now()
            return updated

    def session_view(self, db, row):
        metrics = MetricRepository.aggregate(db, row.id)
        observations = db.scalar(select(func.count()).select_from(Observation).where(Observation.session_id == row.id))
        processing = ProcessingSettings.model_validate(row.config)
        return SessionRead(session_id=row.id, name=row.name, video_source=row.source_id, source_type=row.source_type,
                           status=row.status, created_at=row.created_at, started_at=row.started_at, ended_at=row.ended_at,
                           model_name=processing.model_name, compute_device=processing.compute_device, notes=row.notes,
                           config=processing, model_versions=row.model_versions, total_frames=row.total_frames,
                           observation_count=observations or 0, avg_fps=metrics["fps"], avg_latency_ms=metrics["latency"],
                           is_mock=row.is_mock, stop_reason=row.stop_reason)

    def create_session(self, request: SessionCreate) -> SessionRead:
        if request.source_type != "webcam":
            self.catalog.resolve_source(request.video_source, request.source_type)
        elif (not request.video_source.startswith("webcam:") or not request.video_source[7:].isdigit()
              or int(request.video_source[7:]) > 255):
            raise DomainError(422, "INVALID_SOURCE", "Nguồn webcam cần index lấy từ danh sách camera.")
        processing = request.config or self.settings()
        processing = self.select_model(processing, request.model_name)
        if request.compute_device:
            processing = ProcessingSettings.model_validate({**processing.model_dump(), "compute_device": request.compute_device})
        self.catalog.validate_processing(processing)
        with self.database.session() as db:
            row = ResearchSession(id=str(uuid4()), name=request.name, source_id=request.video_source, source_type=request.source_type,
                                  status="created", created_at=utc_now(), config=processing.model_dump(), model_versions={}, notes=request.notes,
                                  consent_confirmed=True, is_mock=False, total_frames=0)
            db.add(row)
            db.flush()
            return self.session_view(db, row)

    def session(self, identifier: str) -> SessionRead:
        with self.database.session() as db:
            return self.session_view(db, require(db, ResearchSession, identifier))

    def sessions(self, page: int = 1, size: int = 20, **filters) -> SessionPage:
        with self.database.session() as db:
            rows, total = paginate(db, SessionRepository.query(**filters), page=page, size=size)
            return SessionPage(items=[self.session_view(db, row) for row in rows], total=total, page=page, page_size=size, total_pages=max(1, math.ceil(total / size)))

    def patch_session(self, identifier: str, patch: SessionPatch) -> SessionRead:
        with self.worker.lock, self.database.session() as db:
            row = require(db, ResearchSession, identifier)
            if patch.config is not None or patch.model_name is not None:
                if row.status != "created":
                    raise DomainError(409, "CONFIG_LOCKED", "Cấu hình phiên đã bắt đầu là snapshot bất biến.")
                value = patch.config or ProcessingSettings.model_validate(row.config)
                value = self.select_model(value, patch.model_name)
                self.catalog.validate_processing(value)
                row.config = value.model_dump()
            if patch.name is not None:
                row.name = patch.name
            if patch.notes is not None:
                row.notes = patch.notes
            db.flush()
            return self.session_view(db, row)

    def start_session(self, identifier: str, request: SessionStart) -> SessionRead:
        with self.worker.lock:
            if self.sources.busy() or self.sources.shutdown:
                self.sources.ensure_free()
            if self.worker.active_id:
                # Vẫn bảo đảm tài nguyên không tồn tại trả404.
                self.session(identifier)
                raise DomainError(409, "SESSION_ACTIVE", "Chỉ xử lý một phiên AI tại một thời điểm.")
            with self.database.session() as db:
                row = require(db, ResearchSession, identifier)
                if row.status != "created" or SessionRepository.active(db):
                    raise DomainError(409, "INVALID_TRANSITION", "Chỉ bắt đầu phiên created khi worker đang rảnh.")
                processing = ProcessingSettings.model_validate(row.config)
                self.catalog.validate_processing(processing, require_files=True)
                source = self.catalog.resolve_source(row.source_id, row.source_type, request.activate_webcam, request.camera_token)
                row.status, row.started_at = "starting", utc_now()
                row.model_versions = {name: metadata.version(name) for name in ("ultralytics", "mediapipe") if name in {d.metadata["Name"] for d in metadata.distributions()}}
                db.flush()
                response = self.session_view(db, row)
            try:
                self.sources.store.begin(identifier)
                self.worker.launch(identifier, source, processing)
            except Exception:
                self.fail_session(identifier)
                raise DomainError(503, "WORKER_UNAVAILABLE", "Không khởi tạo được worker.") from None
            return response

    def stop_session(self, identifier: str) -> SessionRead:
        with self.worker.lock, self.database.session() as db:
            row = require(db, ResearchSession, identifier)
            if row.status in {"completed", "failed"}:
                return self.session_view(db, row)
            if row.status not in {"starting", "running", "stopping"}:
                raise DomainError(409, "INVALID_TRANSITION", "Phiên chưa bắt đầu.")
            row.status = "stopping"
            self.worker.request_stop()
            db.flush()
            return self.session_view(db, row)

    def fail_session(self, identifier: str) -> None:
        with self.worker.lock, self.database.session() as db:
            row = require(db, ResearchSession, identifier)
            row.status, row.ended_at, row.stop_reason = "failed", utc_now(), "metadata_error"

    def event_view(self, db, row):
        owner = require(db, ResearchSession, row.session_id)
        return EventRead(event_id=row.id, session_id=row.session_id, session_name=owner.name, event_type=row.event_type,
                         start_offset_ms=row.start_offset_ms, end_offset_ms=row.end_offset_ms, occurred_at=row.occurred_at,
                         confidence=row.confidence, scene_statistics=row.scene_statistics, review_status=row.review_status,
                         reviewer_note=row.reviewer_note, reviewed_at=row.reviewed_at, model_version=row.model_version, is_mock=row.is_mock)

    def event(self, identifier: str) -> EventRead:
        with self.database.session() as db:
            return self.event_view(db, require(db, Observation, identifier))

    def events(self, page: int = 1, size: int = 20, cursor: str | None = None, **filters) -> EventPage:
        if cursor:
            try:
                decoded = json.loads(base64.urlsafe_b64decode(cursor.encode()).decode())
                if not isinstance(decoded, dict) or decoded.get("filters") != filters or decoded.get("size") != size or type(decoded["page"]) is not int or decoded["page"] < 1:
                    raise ValueError()
                page = decoded["page"]
            except Exception:
                raise DomainError(422, "INVALID_CURSOR", "Cursor không hợp lệ hoặc không khớp bộ lọc.") from None
        with self.database.session() as db:
            if filters.get("session_id"):
                require(db, ResearchSession, filters["session_id"])
            rows, total = paginate(db, EventRepository.query(**filters), page=page, size=size)
            next_cursor = base64.urlsafe_b64encode(json.dumps({"page": page + 1, "size": size, "filters": filters}, sort_keys=True).encode()).decode() if page * size < total else None
            return EventPage(items=[self.event_view(db, row) for row in rows], total=total, page=page, page_size=size, total_pages=max(1, math.ceil(total / size)), next_cursor=next_cursor)

    def review(self, identifier: str, request: ReviewPatch) -> EventRead:
        with self.database.session() as db:
            row = require(db, Observation, identifier)
            row.review_status, row.reviewer_note = request.review_status, request.reviewer_note
            row.reviewed_at = utc_now()
            db.flush()
            return self.event_view(db, row)

    @staticmethod
    def metric_view(row):
        return MetricRead(metric_id=row.id, **{field: getattr(row, field) for field in MetricRead.model_fields if field != "metric_id"})

    def metrics(self, page: int = 1, size: int = 20, session_id: str | None = None, since: str | None = None, until: str | None = None) -> MetricPage:
        with self.database.session() as db:
            if session_id:
                require(db, ResearchSession, session_id)
            rows, total = paginate(db, MetricRepository.query(session_id, since, until), page=page, size=size)
            return MetricPage(items=[self.metric_view(row) for row in rows], total=total, page=page, page_size=size, total_pages=max(1, math.ceil(total / size)))

    def analytics(self, session_id: str | None = None, since: str | None = None, until: str | None = None) -> AnalyticsRead:
        with self.database.session() as db:
            if session_id:
                require(db, ResearchSession, session_id)
            summary = MetricRepository.aggregate(db, session_id, since, until)
            query = MetricRepository.query(session_id, since, until)
            recent = list(db.scalars(query.order_by(None).order_by(PerformanceMetric.timestamp.desc(), PerformanceMetric.id.desc()).limit(200)))[::-1]
            counts, confidences, samples = Counter(), Counter(), Counter()
            any_mock = False
            for row in db.scalars(query.execution_options(yield_per=500)):
                any_mock |= row.is_mock
                for name, count in row.class_counts.items():
                    counts[name] += count
                    confidences[name] += row.class_confidences.get(name, 0) * count
                    samples[name] += count
            series = [PerformancePoint(timestamp_label=row.timestamp, offset_sec=row.offset_ms / 1000, fps=row.fps, latency_ms=row.latency_ms, inference_ms=row.inference_ms,
                                       event_count=db.scalar(select(func.count()).select_from(Observation).where(Observation.session_id == row.session_id, Observation.end_offset_ms <= row.offset_ms)) or 0) for row in recent]
            # Count là số lượt detection theo frame, không phải số vật thể duy nhất.
            stats = [ObjectClassStat(class_name=name, display_label=name, count=count, avg_confidence=confidences[name] / samples[name]) for name, count in sorted(counts.items())]
            return AnalyticsRead(total_frames_processed=summary["count"], avg_fps=summary["fps"], avg_latency_ms=summary["latency"],
                                 avg_inference_ms=summary["inference"], time_series=series, object_class_stats=stats,
                                 has_data=summary["count"] > 0, is_mock=any_mock)

    def dashboard(self, session_id: str | None = None, since: str | None = None, until: str | None = None) -> DashboardRead:
        analytics = self.analytics(session_id, since, until)
        with self.database.session() as db:
            sessions_query = SessionRepository.query(since=since, until=until)
            events_query = EventRepository.query(session_id=session_id, since=since, until=until)
            if session_id:
                sessions_query = sessions_query.where(ResearchSession.id == session_id)
            total = db.scalar(select(func.count()).select_from(sessions_query.order_by(None).subquery())) or 0
            active = db.scalar(select(func.count()).select_from(sessions_query.where(ResearchSession.status.in_(("starting", "running", "stopping"))).order_by(None).subquery())) or 0
            observations = db.scalar(select(func.count()).select_from(events_query.order_by(None).subquery())) or 0
            unreviewed = db.scalar(select(func.count()).select_from(events_query.where(Observation.review_status == "unreviewed").order_by(None).subquery())) or 0
            recent = [self.session_view(db, row) for row in db.scalars(sessions_query.limit(5))]
            return DashboardRead(total_sessions=total, active_sessions=active, total_observations=observations,
                                 unreviewed_observations=unreviewed, ai_status="running" if self.worker.active_id else "idle",
                                 avg_fps=analytics.avg_fps, avg_latency_ms=analytics.avg_latency_ms,
                                 performance_series=analytics.time_series, recent_sessions=recent, has_data=analytics.has_data, is_mock=analytics.is_mock)

    def _persist_event(self, db, session_id, pending, is_mock, model_name):
        owner = require(db, ResearchSession, session_id)
        if pending["end"] - pending["start"] < owner.config.get("event_min_duration_ms", 100):
            return None
        row = Observation(id=str(uuid4()), session_id=session_id, event_type=pending["type"], start_offset_ms=pending["start"],
                          end_offset_ms=pending["end"], occurred_at=utc_now(), confidence=pending["confidence"],
                          scene_statistics={"max_class_counts": pending["counts"]}, review_status="unreviewed", reviewer_note="",
                          model_version=model_name, is_mock=is_mock)
        db.add(row)
        db.flush()
        return ("event.created", {"event_id": row.id, "session_id": session_id, "event_type": row.event_type,
                                  "start_offset_ms": row.start_offset_ms, "end_offset_ms": row.end_offset_ms,
                                  "confidence": row.confidence, "review_status": row.review_status})

    def consume_worker_item(self, session_id, kind, data, queued_at):
        started = time.perf_counter()
        messages = []
        # Cùng lock với start/stop: tránh lost update khi terminal của worker
        # commit trước nhưng transaction stop còn ghi trạng thái stopping sau đó.
        with self.worker.lock, self.database.session() as db:
            row = require(db, ResearchSession, session_id)
            if kind == "ready":
                row.is_mock = data["is_mock"]
                if row.status == "starting":
                    row.status = "running"
                return [("session.status", {"session_id": session_id, "status": row.status})]
            if kind == "frame":
                if row.status == "failed":
                    return []
                row.is_mock = data.is_mock
                row.total_frames = data.processed_frames
                metric = PerformanceMetric(id=str(uuid4()), session_id=session_id, timestamp=utc_now(), offset_ms=data.offset_ms,
                                           fps=data.fps, latency_ms=data.latency_ms, inference_ms=data.inference_ms, processed_frames=data.processed_frames,
                                           processing_time=data.processing_time, class_counts=data.class_counts, class_confidences=data.class_confidences,
                                           queue_wait_ms=(started - queued_at) * 1000, worker_processing_ms=data.worker_processing_ms,
                                           backend_processing_ms=0, is_mock=data.is_mock, sampling=data.sampling)
                db.add(metric)
                pending = self._open_events.setdefault(session_id, {})
                wanted = {}
                if data.class_counts.get("cell phone", 0):
                    wanted["phone_visible"] = data.class_confidences["cell phone"]
                if data.class_counts.get("person", 0) > 1:
                    wanted["multiple_persons_in_frame"] = data.class_confidences["person"]
                previous_offset = self._last_offsets.get(session_id)
                source_gap = previous_offset is not None and data.offset_ms - previous_offset > row.config["max_gap_ms"]
                for name in list(pending):
                    if source_gap or (name not in wanted and data.offset_ms - pending[name]["end"] >= row.config.get("event_cooldown_ms", 200)):
                        message = self._persist_event(db, session_id, pending.pop(name), data.is_mock, row.config["model_name"])
                        if message:
                            messages.append(message)
                for name, confidence in wanted.items():
                    if name not in pending:
                        pending[name] = {"type": name, "start": data.offset_ms, "end": data.offset_ms, "confidence": confidence, "counts": data.class_counts.copy()}
                    else:
                        value = pending[name]
                        value["end"] = data.offset_ms
                        value["confidence"] = max(value["confidence"], confidence)
                        for label, count in data.class_counts.items():
                            value["counts"][label] = max(value["counts"].get(label, 0), count)
                self._last_offsets[session_id] = data.offset_ms
                db.flush()
                metric.backend_processing_ms = (time.perf_counter() - started) * 1000
                frame = FrameRead(frame_index=data.frame_index, offset_ms=data.offset_ms, fps=data.fps, latency_ms=data.latency_ms,
                                  inference_ms=data.inference_ms, processing_status="running", detections=data.detections, is_mock=data.is_mock, sampling=data.sampling,
                                  detection_enabled=row.config["detection_enabled"], pose_enabled=row.config["pose_enabled"],
                                  width=data.frame_size[0], height=data.frame_size[1],
                                  preview_available=data.preview is not None and row.config.get("preview_enabled", False))
                self._latest_frame = (session_id, frame, time.monotonic())
                messages.append(("metrics.tick", self.metric_view(metric).model_dump(mode="json", by_alias=True)))
            elif kind in {"done", "failed"}:
                for pending in self._open_events.pop(session_id, {}).values():
                    message = self._persist_event(db, session_id, pending, row.is_mock, row.config["model_name"])
                    if message:
                        messages.append(message)
                self._last_offsets.pop(session_id, None)
                row.status = "failed" if kind == "failed" or row.status == "failed" else "completed"
                row.ended_at, row.stop_reason = utc_now(), data["reason"]
                row.total_frames = max(row.total_frames, data["processed_frames"])
                if self._latest_frame and self._latest_frame[0] == session_id:
                    self._latest_frame = (session_id, self._latest_frame[1].model_copy(update={"processing_status": "idle"}), time.monotonic())
                if kind == "failed":
                    messages.append(("error", {"code": "AI_PROCESSING_FAILED", "message": "Không xử lý được nguồn bằng mô hình đã chọn."}))
                messages.append(("session.status", {"session_id": session_id, "status": row.status, "stop_reason": row.stop_reason}))
        # Chỉ công bố ảnh sau khi transaction metadata tương ứng đã commit.
        if kind == "frame" and frame.preview_available:
            self.sources.store.put(session_id, data.preview)
            messages.append(("frame.available", {"frame_index": data.preview.frame_index, "offset_ms": data.preview.offset_ms,
                                                  "width": data.preview.width, "height": data.preview.height, "overlay_rendered": True}))
        elif kind in {"done", "failed"}:
            self.sources.store.finish(session_id, clear=data["reason"] == "user")
        return messages

    def frame(self, identifier: str, offset_ms: int | None) -> FrameRead:
        self.session(identifier)
        latest = self._latest_frame
        if not latest or latest[0] != identifier or time.monotonic() - latest[2] > self.config.frame_cache_ttl_s or (offset_ms is not None and latest[1].offset_ms != offset_ms):
            raise DomainError(404, "FRAME_NOT_RETAINED", "Chỉ metadata frame mới nhất còn trong cache tạm được cung cấp; không có lịch sử ảnh/pose.")
        return latest[1]

    def report(self, identifier: str) -> ReportRead:
        with self.database.session() as db:
            row = require(db, ResearchSession, identifier)
            session = self.session_view(db, row)
            statement = select(Observation).where(Observation.session_id == identifier).order_by(Observation.start_offset_ms, Observation.id)
            total = db.scalar(select(func.count()).select_from(statement.subquery())) or 0
            events = [self.event_view(db, value) for value in db.scalars(statement.limit(2000))]
            by_type = dict(db.execute(select(Observation.event_type, func.count()).where(Observation.session_id == identifier).group_by(Observation.event_type)).all())
            by_review = dict(db.execute(select(Observation.review_status, func.count()).where(Observation.session_id == identifier).group_by(Observation.review_status)).all())
            return ReportRead(report_id=f"report-{identifier}", session_id=identifier, session_name=row.name, generated_at=utc_now(),
                              model_name=session.model_name, compute_device=session.compute_device, input_size=session.config.input_image_size,
                              confidence_threshold=session.config.confidence_threshold, video_source=row.source_id,
                              total_frames=row.total_frames, avg_fps=session.avg_fps, avg_latency_ms=session.avg_latency_ms,
                              observation_summary={"total": total,
                                                   "byType": {**dict.fromkeys(("phone_visible", "object_near_desk", "head_turn_sustained", "hand_occlusion_region", "multiple_persons_in_frame", "unknown"), 0), **by_type},
                                                   "byReviewStatus": {**dict.fromkeys(("unreviewed", "confirmed_observation", "dismissed", "uncertain"), 0), **by_review}},
                              research_notes=row.notes, events=events, config=session.config, model_versions=row.model_versions,
                              limitations=["Chỉ quan sát toàn cảnh, không đánh giá cá nhân.", "Chưa có dữ liệu gán nhãn để tính accuracy.", "Không lưu video, frame hoặc pose landmark.", "Báo cáo có thể đang thay đổi nếu phiên chưa kết thúc."],
                              events_truncated=total > len(events), is_mock=row.is_mock)

    def reports(self, limit: int = 20, offset: int = 0) -> list[ReportRead]:
        with self.database.session() as db:
            ids = list(db.scalars(select(ResearchSession.id).order_by(ResearchSession.created_at.desc(), ResearchSession.id).offset(offset).limit(limit)))
        return [self.report(identifier) for identifier in ids]

    def snapshot_report(self, identifier: str) -> ReportRead:
        report = self.report(identifier)
        if self.session(identifier).status not in {"completed", "failed"}:
            raise DomainError(409, "SESSION_ACTIVE", "Chỉ chốt snapshot sau khi phiên kết thúc.")
        report = report.model_copy(update={"report_id": str(uuid4())})
        with self.database.session() as db:
            db.add(ReportSnapshot(id=report.report_id, session_id=identifier, generated_at=report.generated_at, content=report.model_dump(mode="json", by_alias=True)))
        return report

    def report_snapshot(self, identifier: str) -> ReportRead:
        with self.database.session() as db:
            return ReportRead.model_validate(require(db, ReportSnapshot, identifier).content)
