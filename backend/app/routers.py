"""HTTP/WS transport; nghiệp vụ nằm trong Services, không trong router."""

import csv
from datetime import datetime, timezone
from io import StringIO
import json
from typing import Literal

from fastapi import APIRouter, Depends, Query, Request, WebSocket
from fastapi.responses import Response, StreamingResponse
from starlette.background import BackgroundTask

from .errors import DomainError
from .models import ResearchSession
from .repositories import require
from .schemas import (AnalyticsRead, DashboardRead, EventPage, EventRead, FrameRead, HealthResponse, MetricPage, ModelsRead,
                      ProcessingSettings, ReportRead, ReviewPatch, SessionCreate, SessionPage, SessionPatch,
                      SessionRead, SessionStart, SettingsPatch, SourceRead)
from .schemas import CamerasRead, SourceRequest, SourceCheckRead, PreviewRead

router = APIRouter()


def get_services(request: Request):
    return request.app.state.services


def dates(since: datetime | None = None, until: datetime | None = None):
    for value in (since, until):
        if value is not None and (value.tzinfo is None or value.utcoffset() is None):
            raise DomainError(422, "TIMEZONE_REQUIRED", "Mốc thời gian cần múi giờ rõ ràng.")
    if since is not None and until is not None and since > until:
        raise DomainError(422, "INVALID_TIME_RANGE", "since không được sau until.")
    def normalize(value):
        return value.astimezone(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z") if value else None
    return normalize(since), normalize(until)


@router.get("/health", response_model=HealthResponse, tags=["health"])
def health():
    return HealthResponse()


@router.get("/api/v1/sources", response_model=list[SourceRead], tags=["sources"])
def sources(services=Depends(get_services)):
    return services.catalog.sources()


@router.get("/api/v1/cameras", response_model=CamerasRead, tags=["sources"])
def cameras(services=Depends(get_services)):
    return services.sources.cameras()


@router.post("/api/v1/sources/check", response_model=SourceCheckRead, tags=["sources"])
def check_source(body: SourceRequest, services=Depends(get_services)):
    return services.sources.check(body)


@router.post("/api/v1/previews", response_model=PreviewRead, status_code=202, tags=["preview"])
def start_preview(body: SourceRequest, services=Depends(get_services)):
    return services.sources.start_preview(body)


@router.get("/api/v1/previews/{identifier}", response_model=PreviewRead, tags=["preview"])
def preview_status(identifier: str, services=Depends(get_services)):
    return services.sources.status(identifier)


@router.post("/api/v1/previews/{identifier}/stop", response_model=PreviewRead, tags=["preview"])
def stop_preview(identifier: str, services=Depends(get_services)):
    return services.sources.stop_preview(identifier)


def preview_owner(services, identifier, is_session):
    if is_session:
        session = services.session(identifier)
        if not session.config.preview_enabled:
            raise DomainError(409, "PREVIEW_DISABLED", "Bật previewEnabled trong cấu hình phiên mới để cung cấp hình ảnh.")
    else:
        services.sources.status(identifier)
    return services.sources.store


def jpeg_response(store, identifier, frame_index=None):
    frame = store.get(identifier)
    if frame_index is not None and frame.frame_index != frame_index:
        raise DomainError(409, "FRAME_REPLACED", "Frame đã được thay thế; hãy đọc frame mới nhất.")
    return Response(frame.jpeg, media_type="image/jpeg", headers=frame.headers())


def mjpeg_response(store, identifier, request):
    store.get(identifier)  # Không mở camera hoặc chờ frame trong GET; trả404 để client thử lại có giới hạn.
    lease = store.reserve()
    return StreamingResponse(store.mjpeg(identifier, request, lease),
                             media_type="multipart/x-mixed-replace; boundary=frame",
                             headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
                             background=BackgroundTask(lease.close))


@router.get("/api/v1/previews/{identifier}/frame.jpg", tags=["preview"], response_class=Response,
            responses={200: {"content": {"image/jpeg": {"schema": {"type": "string", "format": "binary"}}}}})
def preview_jpeg(identifier: str, frame_index: int | None = Query(None, ge=0), services=Depends(get_services)):
    return jpeg_response(preview_owner(services, identifier, False), identifier, frame_index)


@router.get("/api/v1/previews/{identifier}/stream.mjpeg", tags=["preview"], response_class=StreamingResponse,
            responses={200: {"content": {"multipart/x-mixed-replace": {"schema": {"type": "string", "format": "binary"}}}}})
def preview_stream(identifier: str, request: Request, services=Depends(get_services)):
    return mjpeg_response(preview_owner(services, identifier, False), identifier, request)


@router.get("/api/v1/sessions/{identifier}/preview.jpg", tags=["preview"], response_class=Response,
            responses={200: {"content": {"image/jpeg": {"schema": {"type": "string", "format": "binary"}}}}})
def session_jpeg(identifier: str, frame_index: int | None = Query(None, ge=0), services=Depends(get_services)):
    return jpeg_response(preview_owner(services, identifier, True), identifier, frame_index)


@router.get("/api/v1/sessions/{identifier}/preview.mjpeg", tags=["preview"], response_class=StreamingResponse,
            responses={200: {"content": {"multipart/x-mixed-replace": {"schema": {"type": "string", "format": "binary"}}}}})
def session_stream(identifier: str, request: Request, services=Depends(get_services)):
    return mjpeg_response(preview_owner(services, identifier, True), identifier, request)


@router.get("/api/v1/models", response_model=ModelsRead, tags=["settings"])
def models(services=Depends(get_services)):
    return services.catalog.models()


@router.get("/api/v1/settings", response_model=ProcessingSettings, tags=["settings"])
def settings(services=Depends(get_services)):
    return services.settings()


@router.patch("/api/v1/settings", response_model=ProcessingSettings, tags=["settings"])
def update_settings(body: SettingsPatch, services=Depends(get_services)):
    return services.patch_settings(body)


@router.post("/api/v1/sessions", response_model=SessionRead, status_code=201, tags=["sessions"])
def create_session(body: SessionCreate, services=Depends(get_services)):
    return services.create_session(body)


@router.get("/api/v1/sessions", response_model=SessionPage, tags=["sessions"])
def sessions(page: int = Query(1, ge=1, le=1000000), page_size: int = Query(20, ge=1, le=100),
             search: str = Query("", max_length=100), status: Literal["created", "starting", "running", "stopping", "completed", "failed", "active", "all"] | None = None,
             sort: str = "created_at", order: Literal["asc", "desc"] = "desc", since: datetime | None = None, until: datetime | None = None,
             services=Depends(get_services)):
    since, until = dates(since, until)
    return services.sessions(page, page_size, search=search, status="running" if status == "active" else None if status == "all" else status,
                             sort=sort, descending=order == "desc", since=since, until=until)


@router.get("/api/v1/sessions/{identifier}", response_model=SessionRead, tags=["sessions"])
def get_session(identifier: str, services=Depends(get_services)):
    return services.session(identifier)


@router.patch("/api/v1/sessions/{identifier}", response_model=SessionRead, tags=["sessions"])
def patch_session(identifier: str, body: SessionPatch, services=Depends(get_services)):
    return services.patch_session(identifier, body)


@router.post("/api/v1/sessions/{identifier}/start", response_model=SessionRead, status_code=202, tags=["sessions"])
def start_session(identifier: str, body: SessionStart | None = None, services=Depends(get_services)):
    return services.start_session(identifier, body or SessionStart())


@router.post("/api/v1/sessions/{identifier}/stop", response_model=SessionRead, tags=["sessions"])
def stop_session(identifier: str, services=Depends(get_services)):
    return services.stop_session(identifier)


def events_query(session_id, page, page_size, limit, cursor, event_type, review_status, search, sort, order, since, until, services):
    if page_size is not None and limit is not None and page_size != limit:
        raise DomainError(422, "AMBIGUOUS_PAGE_SIZE", "page_size và limit cần giống nhau nếu cùng được cung cấp.")
    since, until = dates(since, until)
    return services.events(page, page_size or limit or 20, cursor, session_id=session_id if session_id != "all" else None,
                           event_type=event_type if event_type != "all" else None,
                           review_status=review_status if review_status != "all" else None,
                           search=search, sort=sort, descending=order == "desc", since=since, until=until)


@router.get("/api/v1/events", response_model=EventPage, tags=["observations"])
def list_events(session_id: str | None = None, page: int = Query(1, ge=1, le=1000000), page_size: int | None = Query(None, ge=1, le=100),
                limit: int | None = Query(None, ge=1, le=100), cursor: str | None = Query(None, max_length=2048),
                event_type: str | None = Query(None, max_length=50), review_status: Literal["unreviewed", "confirmed_observation", "dismissed", "uncertain", "all"] | None = None,
                search: str = Query("", max_length=100), sort: str = "occurred_at", order: Literal["asc", "desc"] = "desc",
                since: datetime | None = None, until: datetime | None = None, services=Depends(get_services)):
    return events_query(session_id, page, page_size, limit, cursor, event_type, review_status, search, sort, order, since, until, services)


@router.get("/api/v1/sessions/{identifier}/events", response_model=EventPage, tags=["observations"])
def session_events(identifier: str, page: int = Query(1, ge=1, le=1000000), page_size: int | None = Query(None, ge=1, le=100),
                   limit: int | None = Query(None, ge=1, le=100), cursor: str | None = Query(None, max_length=2048),
                   event_type: str | None = Query(None, max_length=50), review_status: Literal["unreviewed", "confirmed_observation", "dismissed", "uncertain", "all"] | None = None,
                   search: str = Query("", max_length=100), sort: str = "occurred_at", order: Literal["asc", "desc"] = "desc",
                   since: datetime | None = None, until: datetime | None = None, services=Depends(get_services)):
    return events_query(identifier, page, page_size, limit, cursor, event_type, review_status, search, sort, order, since, until, services)


@router.get("/api/v1/events/{identifier}", response_model=EventRead, tags=["observations"])
def get_event(identifier: str, services=Depends(get_services)):
    return services.event(identifier)


@router.patch("/api/v1/events/{identifier}/review", response_model=EventRead, tags=["observations"])
def review_event(identifier: str, body: ReviewPatch, services=Depends(get_services)):
    return services.review(identifier, body)


@router.get("/api/v1/sessions/{identifier}/frame", response_model=FrameRead, tags=["observations"])
def frame(identifier: str, offset_ms: int | None = Query(None, ge=0), services=Depends(get_services)):
    return services.frame(identifier, offset_ms)


@router.get("/api/v1/metrics", response_model=MetricPage, tags=["analytics"])
def metrics(session_id: str | None = None, page: int = Query(1, ge=1, le=1000000), page_size: int = Query(20, ge=1, le=100),
            since: datetime | None = None, until: datetime | None = None, services=Depends(get_services)):
    since, until = dates(since, until)
    return services.metrics(page, page_size, session_id, since, until)


@router.get("/api/v1/dashboard/summary", response_model=DashboardRead, tags=["analytics"])
def dashboard(session_id: str | None = None, since: datetime | None = None, until: datetime | None = None, services=Depends(get_services)):
    since, until = dates(since, until)
    return services.dashboard(None if session_id == "all" else session_id, since, until)


@router.get("/api/v1/analytics/performance", response_model=AnalyticsRead, tags=["analytics"])
def analytics(session_id: str | None = None, since: datetime | None = None, until: datetime | None = None, services=Depends(get_services)):
    since, until = dates(since, until)
    return services.analytics(None if session_id == "all" else session_id, since, until)


@router.get("/api/v1/reports", response_model=list[ReportRead], tags=["reports"])
def reports(limit: int = Query(20, ge=1, le=100), offset: int = Query(0, ge=0), services=Depends(get_services)):
    return services.reports(limit, offset)


@router.get("/api/v1/reports/{identifier}", response_model=ReportRead, tags=["reports"])
def report(identifier: str, services=Depends(get_services)):
    return services.report(identifier)


@router.post("/api/v1/reports/{identifier}/snapshots", response_model=ReportRead, status_code=201, tags=["reports"])
def snapshot_report(identifier: str, services=Depends(get_services)):
    return services.snapshot_report(identifier)


@router.get("/api/v1/report-snapshots/{identifier}", response_model=ReportRead, tags=["reports"])
def get_snapshot(identifier: str, services=Depends(get_services)):
    return services.report_snapshot(identifier)


def safe_csv(value):
    text = str(value) if value is not None else ""
    return "'" + text if text.lstrip().startswith(("=", "+", "-", "@", "\t", "\r")) else text


@router.get("/api/v1/reports/{identifier}/export", tags=["reports"], response_class=Response)
def export_report(identifier: str, format: Literal["json", "csv"] = "json", services=Depends(get_services)):
    value = services.report(identifier)
    if format == "json":
        body, media = value.model_dump_json(by_alias=True), "application/json"
    else:
        stream = StringIO(newline="")
        writer = csv.writer(stream)
        writer.writerow(["session_id", "session_name", "total_frames", "avg_fps", "avg_latency_ms", "observations", "notes", "is_mock"])
        writer.writerow([safe_csv(v) for v in (value.session_id, value.session_name, value.total_frames, value.avg_fps, value.avg_latency_ms, value.observation_summary["total"], value.research_notes, value.is_mock)])
        body, media = "\ufeff" + stream.getvalue(), "text/csv; charset=utf-8"
    return Response(body, media_type=media, headers={"Content-Disposition": f'attachment; filename="report-{value.session_id}.{format}"'})


@router.websocket("/ws/v1/sessions/{identifier}")
async def websocket_session(websocket: WebSocket, identifier: str):
    import asyncio
    services = websocket.app.state.services
    origin = websocket.headers.get("origin")
    if origin is not None and origin not in services.config.cors_origins:
        await websocket.close(code=4403, reason="Origin không được phép.")
        return
    try:
        await asyncio.to_thread(services.session, identifier)
    except DomainError:
        await websocket.close(code=4404, reason="Không tìm thấy phiên.")
        return
    await websocket.app.state.hub.serve(websocket, identifier)
