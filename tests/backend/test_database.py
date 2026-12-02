from dataclasses import replace
import sqlite3

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from backend.app.config import AppConfig
from backend.app.database import Database
from backend.app.main import create_app
from backend.app.models import Observation, ResearchSession
from backend.app.schemas import ProcessingSettings
from backend.app.websocket import utc_now
from .conftest import create


def row(identifier,status="created"):
    return ResearchSession(id=identifier,name="Mô phỏng",source_id="source.avi",source_type="video",status=status,
                           created_at=utc_now(),config=ProcessingSettings().model_dump(),model_versions={},notes="",consent_confirmed=True,total_frames=0,is_mock=True)


def test_foreign_key_constraint_and_transaction_rollback(tmp_path):
    database=Database(tmp_path/"test.sqlite3")
    database.initialize()
    with pytest.raises(IntegrityError):
        with database.session() as db:
            db.add(row("rollback"))
            db.flush()
            db.add(Observation(id="bad",session_id="missing",event_type="phone_visible",start_offset_ms=0,end_offset_ms=1,
                               occurred_at=utc_now(),confidence=.5,scene_statistics={},review_status="unreviewed",reviewer_note="",model_version="test",is_mock=True))
            db.flush()
    with database.session() as db:
        assert db.get(ResearchSession,"rollback") is None
    database.close()


def test_database_unique_active_session_and_state_checks(tmp_path):
    database=Database(tmp_path/"test.sqlite3")
    database.initialize()
    with database.session() as db:
        db.add(row("first","starting"))
    with pytest.raises(IntegrityError):
        with database.session() as db:
            db.add(row("second","running"))
    with pytest.raises(IntegrityError):
        with database.session() as db:
            db.add(row("invalid","invalid"))
    database.close()


def test_restart_keeps_data_settings_and_recovers_interrupted(config):
    app=create_app(config)
    with TestClient(app) as client:
        identifier=create(client)["sessionId"]
        client.patch("/api/v1/settings",json={"confidenceThreshold":.7})
        with app.state.services.database.session() as db:
            db.get(ResearchSession,identifier).status="starting"
    with TestClient(create_app(config)) as client:
        result=client.get(f"/api/v1/sessions/{identifier}").json()
        assert result["status"]=="failed" and result["stopReason"]=="interrupted"
        assert result["name"]=="Phiên mô phỏng"
        assert client.get("/api/v1/settings").json()["confidenceThreshold"]==.7


def test_existing_unmanaged_schema_is_not_overwritten(tmp_path):
    config=AppConfig(data_dir=tmp_path,source_root=tmp_path/"sources")
    with sqlite3.connect(config.database_path) as db:
        db.execute("CREATE TABLE valuable (value TEXT)")
        db.execute("INSERT INTO valuable VALUES ('keep')")
    with pytest.raises(RuntimeError,match="schema version"):
        with TestClient(create_app(config)):
            pass
    with sqlite3.connect(config.database_path) as db:
        assert db.execute("SELECT value FROM valuable").fetchone()[0]=="keep"
        assert db.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()==[("valuable",)]


def test_only_one_backend_process_can_own_database(config):
    with TestClient(create_app(config)):
        with pytest.raises(RuntimeError,match="Backend khác"):
            with TestClient(create_app(config)):
                pass


def test_source_size_limit_and_read_only_privacy(client,config):
    (config.source_root/"bad.txt").write_text("not video")
    response=client.post("/api/v1/sessions",json={"name":"Bad","videoSource":"bad.txt","consentConfirmed":True})
    assert response.status_code==422
    response=client.patch("/api/v1/settings",json={"privacy":{"externalUploadDisabled":False}})
    assert response.status_code==422
