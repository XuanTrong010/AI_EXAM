"""Điểm khởi chạy FastAPI; Phase 0 chỉ cung cấp kiểm tra dịch vụ."""

from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Phản hồi kiểm tra tiến trình, chưa kiểm tra AI hoặc cơ sở dữ liệu."""

    status: Literal["ok"] = "ok"
    service: Literal["ai-exam-guard"] = "ai-exam-guard"


app = FastAPI(
    title="AI Exam Guard",
    description="API hỗ trợ xem xét sự kiện quan sát được trong video mô phỏng.",
    version="0.0.1",
)


@app.get("/health", response_model=HealthResponse, tags=["health"])
def get_health() -> HealthResponse:
    """Xác nhận tiến trình API đang phản hồi."""
    return HealthResponse()
