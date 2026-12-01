"""Kiểm thử hợp đồng HTTP của endpoint health-check."""

from fastapi.testclient import TestClient

from backend.app.main import app


def test_health_returns_expected_contract() -> None:
    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/json"
    assert response.json() == {"status": "ok", "service": "ai-exam-guard"}


def test_health_does_not_accept_post() -> None:
    with TestClient(app) as client:
        response = client.post("/health")

    assert response.status_code == 405
