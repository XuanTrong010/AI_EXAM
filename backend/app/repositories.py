"""Truy vấn SQLAlchemy tham số hóa; repository không giữ DB session qua thread."""

from sqlalchemy import func, or_, select

from .errors import DomainError
from .models import Observation, PerformanceMetric, ResearchSession


def require(db, model, identifier):
    row = db.get(model, identifier)
    if row is None:
        raise DomainError(404, "NOT_FOUND", "Không tìm thấy tài nguyên yêu cầu.")
    return row


def paginate(db, statement, *, page: int, size: int):
    total = db.scalar(select(func.count()).select_from(statement.order_by(None).subquery()))
    rows = list(db.scalars(statement.offset((page - 1) * size).limit(size)))
    return rows, int(total or 0)


def search_text(value: str) -> str:
    return "%" + value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"


class SessionRepository:
    @staticmethod
    def query(search="", status=None, sort="created_at", descending=True, since=None, until=None):
        statement = select(ResearchSession)
        if status:
            statement = statement.where(ResearchSession.status == status)
        if search:
            pattern = search_text(search)
            statement = statement.where(or_(ResearchSession.name.ilike(pattern, escape="\\"), ResearchSession.notes.ilike(pattern, escape="\\")))
        if since:
            statement = statement.where(ResearchSession.created_at >= since)
        if until:
            statement = statement.where(ResearchSession.created_at <= until)
        columns = {"created_at": ResearchSession.created_at, "name": ResearchSession.name, "status": ResearchSession.status}
        if sort not in columns:
            raise DomainError(422, "INVALID_SORT", "Trường sắp xếp phiên không được hỗ trợ.")
        column = columns[sort]
        return statement.order_by(column.desc() if descending else column.asc(), ResearchSession.id)

    @staticmethod
    def active(db):
        return db.scalar(select(ResearchSession).where(ResearchSession.status.in_(("starting", "running", "stopping"))))


class EventRepository:
    @staticmethod
    def query(session_id=None, event_type=None, review_status=None, search="", since=None, until=None, sort="occurred_at", descending=True):
        statement = select(Observation)
        for column, value in ((Observation.session_id, session_id), (Observation.event_type, event_type), (Observation.review_status, review_status)):
            if value:
                statement = statement.where(column == value)
        if search:
            pattern = search_text(search)
            statement = statement.where(or_(Observation.event_type.ilike(pattern, escape="\\"), Observation.reviewer_note.ilike(pattern, escape="\\")))
        if since:
            statement = statement.where(Observation.occurred_at >= since)
        if until:
            statement = statement.where(Observation.occurred_at <= until)
        columns = {"occurred_at": Observation.occurred_at, "start_offset_ms": Observation.start_offset_ms, "confidence": Observation.confidence}
        if sort not in columns:
            raise DomainError(422, "INVALID_SORT", "Trường sắp xếp sự kiện không được hỗ trợ.")
        column = columns[sort]
        return statement.order_by(column.desc() if descending else column.asc(), Observation.id)


class MetricRepository:
    @staticmethod
    def query(session_id=None, since=None, until=None):
        statement = select(PerformanceMetric)
        if session_id:
            statement = statement.where(PerformanceMetric.session_id == session_id)
        if since:
            statement = statement.where(PerformanceMetric.timestamp >= since)
        if until:
            statement = statement.where(PerformanceMetric.timestamp <= until)
        return statement.order_by(PerformanceMetric.timestamp, PerformanceMetric.id)

    @staticmethod
    def aggregate(db, session_id=None, since=None, until=None):
        query = MetricRepository.query(session_id, since, until).order_by(None).subquery()
        count, latency, inference, total_ms = db.execute(select(func.count(), func.avg(query.c.latency_ms), func.avg(query.c.inference_ms), func.sum(query.c.latency_ms))).one()
        return {"count": count, "latency": latency, "inference": inference, "fps": (1000 * count / total_ms) if total_ms else None}
