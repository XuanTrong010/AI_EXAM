import os
from pathlib import Path
import sqlite3
import subprocess
import sys


def test_init_db_cli_is_repeatable_and_preserves_records(tmp_path):
    root=Path(__file__).resolve().parents[2]
    environment={**os.environ,"AEG_DATA_DIR":str(tmp_path/"data")}
    command=[sys.executable,"-X","utf8","-m","backend.init_db"]
    first=subprocess.run(command,cwd=root,env=environment,capture_output=True,text=True,encoding="utf-8",timeout=10)
    assert first.returncode==0,first.stderr
    path=tmp_path/"data/exam_guard.sqlite3"
    with sqlite3.connect(path) as db:
        assert db.execute("SELECT version FROM schema_version").fetchone()[0]==1
        db.execute("INSERT INTO settings(id,value,updated_at) VALUES(1,'{}','2026-12-01T00:00:00Z')")
    second=subprocess.run(command,cwd=root,env=environment,capture_output=True,text=True,encoding="utf-8",timeout=10)
    assert second.returncode==0,second.stderr
    with sqlite3.connect(path) as db:
        assert db.execute("SELECT COUNT(*) FROM settings").fetchone()[0]==1


def test_websocket_cli_help_does_not_connect():
    root=Path(__file__).resolve().parents[2]
    result=subprocess.run([sys.executable,"scripts/watch_session.py","--help"],cwd=root,capture_output=True,text=True,encoding="utf-8",timeout=10)
    assert result.returncode==0 and "session_id" in result.stdout


def test_core_backend_boots_without_ai_imports_and_source_reports_unavailable(tmp_path):
    root = Path(__file__).resolve().parents[2]
    code = '''
import importlib.abc
from pathlib import Path
import sys
class BlockAI(importlib.abc.MetaPathFinder):
    def find_spec(self, fullname, path=None, target=None):
        if fullname.split('.')[0] in {'cv2','numpy','torch','ultralytics','mediapipe'}:
            raise ImportError('AI runtime intentionally unavailable in isolated test')
sys.meta_path.insert(0, BlockAI())
from backend.app.main import create_app
from backend.app.config import AppConfig
from fastapi.testclient import TestClient
base = Path(sys.argv[1])
sources = base/'sources'
sources.mkdir()
(sources/'scene.png').write_bytes(b'fixture for validation before import')
with TestClient(create_app(AppConfig(data_dir=base/'data',source_root=sources))) as client:
    assert client.get('/health').status_code == 200
    response = client.post('/api/v1/sources/check',json={'videoSource':'scene.png','sourceType':'image','consentConfirmed':True})
    assert response.status_code == 503, response.text
    assert response.json()['error']['code'] == 'SOURCE_RUNTIME_UNAVAILABLE'
'''
    result = subprocess.run([sys.executable, '-X', 'utf8', '-c', code, str(tmp_path)], cwd=root,
                            capture_output=True, text=True, encoding='utf-8', timeout=15)
    assert result.returncode == 0, result.stderr
