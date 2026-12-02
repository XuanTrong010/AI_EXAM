"""FastAPI local-first; app factory hỗ trợ database và adapter độc lập khi kiểm thử."""

import asyncio
from contextlib import asynccontextmanager
import logging
import time

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from starlette.exceptions import HTTPException
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .ai_adapter import RealAIAdapter
from .catalog import Catalog
from .config import AppConfig
from .database import Database
from .errors import DomainError
from .routers import router
from .services import Services
from .schemas import ErrorRead
from .websocket import ConnectionManager
from .worker import WorkerManager
from .experiments import router as experiments_router

logger = logging.getLogger(__name__)


def create_app(config: AppConfig | None = None, *, adapter_factory=None, catalog_factory=None) -> FastAPI:
    config = config or AppConfig.from_env()

    @asynccontextmanager
    async def lifespan(application):
        database = Database(config.database_path)
        worker = WorkerManager(config, adapter_factory or (lambda: RealAIAdapter(config)))
        hub = ConnectionManager(config)
        services = Services(database, catalog_factory(config) if catalog_factory else Catalog(config), worker, config)
        consumer = None
        try:
            await asyncio.to_thread(database.acquire_process_lock)
            await asyncio.to_thread(database.initialize)
            await asyncio.to_thread(services.initialize)
            application.state.services, application.state.hub, application.state.worker = services, hub, worker
            consumer = asyncio.create_task(worker.consume(services, hub))
            yield
        finally:
            if consumer is not None:
                await services.sources.close()
                await worker.close()
                hub.closed = True
                consumer.cancel()
                await asyncio.gather(consumer, return_exceptions=True)
            database.close()

    application = FastAPI(title="AI Exam Guard", version="0.5.0",
                          description="Backend nghiên cứu cục bộ: chỉ metadata toàn cảnh, con người xem xét; chưa có xác thực/phân quyền.",
                          lifespan=lifespan)
    application.state.config = config
    application.add_middleware(CORSMiddleware, allow_origins=list(config.cors_origins), allow_credentials=False,
                               allow_methods=["GET", "POST", "PATCH"], allow_headers=["Content-Type", "Accept"],
                               expose_headers=["X-Frame-Index", "X-Offset-Ms", "X-Frame-Width", "X-Frame-Height", "X-Overlay-Rendered"])
    application.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])

    def error(status, code, message):
        return JSONResponse(status_code=status, content={"error": {"code": code, "message": message}})

    @application.middleware("http")
    async def measured_request(request, call_next):
        started = time.perf_counter()
        try:
            response = await call_next(request)
        except Exception as exc:
            # Chặn traceback của lỗi bất ngờ đi ra access/server log kèm dữ liệu đầu vào.
            logger.error("Lỗi HTTP nội bộ (%s).", type(exc).__name__)
            response = error(500, "INTERNAL_ERROR", "Không xử lý được yêu cầu.")
        response.headers["X-Process-Time-Ms"] = f"{(time.perf_counter() - started) * 1000:.3f}"
        return response

    @application.exception_handler(DomainError)
    async def domain_error(_, exc):
        return error(exc.status, exc.code, exc.message)

    @application.exception_handler(RequestValidationError)
    async def validation_error(_, exc):
        # Không phản chiếu body/path/videoSource vào phản hồi lỗi hoặc log.
        return error(422, "VALIDATION_ERROR", "Dữ liệu yêu cầu không đúng schema; xem OpenAPI để biết kiểu và giới hạn.")

    @application.exception_handler(HTTPException)
    async def http_error(_, exc):
        return error(exc.status_code, "NOT_FOUND" if exc.status_code == 404 else "HTTP_ERROR", "Yêu cầu HTTP không được hỗ trợ.")

    @application.exception_handler(IntegrityError)
    async def integrity_error(_, exc):
        return error(409, "DATA_CONFLICT", "Dữ liệu xung đột với trạng thái hoặc ràng buộc hiện có.")

    @application.exception_handler(SQLAlchemyError)
    async def database_error(_, exc):
        logger.error("Thao tác database thất bại (%s).", type(exc).__name__)
        return error(503, "DATABASE_UNAVAILABLE", "Database tạm thời không sẵn sàng.")

    @application.exception_handler(Exception)
    async def unexpected_error(_, exc):
        logger.error("Lỗi Backend (%s).", type(exc).__name__)
        return error(500, "INTERNAL_ERROR", "Không xử lý được yêu cầu.")

    application.include_router(router, responses={status: {"model": ErrorRead} for status in (403, 404, 409, 422, 429, 500, 503)})
    application.include_router(experiments_router, responses={status:{'model':ErrorRead} for status in (404,422,500,503)})
    return application


app = create_app()
