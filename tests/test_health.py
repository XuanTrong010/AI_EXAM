"""Kiểm thử hợp đồng HTTP của endpoint health-check."""

from fastapi.testclient import TestClient
import pytest

from backend.app.config import AppConfig
from backend.app.main import create_app


@pytest.fixture
def app(tmp_path):
    # Regression giữ nguyên hợp đồng; lifespan không chạm database người dùng.
    return create_app(AppConfig(data_dir=tmp_path / "db", source_root=tmp_path / "sources"))


def test_health_returns_expected_contract(app) -> None:
    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/json"
    assert response.json() == {"status": "ok", "service": "ai-exam-guard"}


def test_health_does_not_accept_post(app) -> None:
    with TestClient(app) as client:
        response = client.post("/health")

    assert response.status_code == 405
