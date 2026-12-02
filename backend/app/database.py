"""Khởi tạo schema có version; transaction riêng cho từng request/worker operation."""

from contextlib import contextmanager
from pathlib import Path

from sqlalchemy import create_engine, event, inspect, select
from sqlalchemy.orm import sessionmaker

from .models import Base, SchemaVersion


class Database:
    def __init__(self, path: Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.engine = create_engine("sqlite:///" + self.path.as_posix(), connect_args={"check_same_thread": False, "timeout": 5})

        @event.listens_for(self.engine, "connect")
        def configure(connection, _):
            connection.execute("PRAGMA foreign_keys=ON")
            connection.execute("PRAGMA busy_timeout=5000")
            connection.execute("PRAGMA journal_mode=WAL")

        self.factory = sessionmaker(self.engine, expire_on_commit=False)
        self._lock = None

    def acquire_process_lock(self) -> None:
        handle = self.path.with_suffix(".instance.lock").open("a+b")
        handle.seek(0, 2)
        if handle.tell() == 0:
            handle.write(b"0")
            handle.flush()
        handle.seek(0)
        try:
            if __import__("os").name == "nt":
                import msvcrt
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(handle.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            handle.close()
            raise RuntimeError("Database đang được một Backend khác sử dụng; chỉ chạy một process Uvicorn.") from None
        self._lock = handle

    def initialize(self) -> None:
        tables = set(inspect(self.engine).get_table_names())
        if tables and "schema_version" not in tables:
            raise RuntimeError("Database chưa có schema version được hỗ trợ; không tự ghi đè hoặc chuyển đổi.")
        if "schema_version" in tables:
            with self.session() as db:
                if db.get(SchemaVersion, 1) is None or db.get(SchemaVersion, 1).version != 1:
                    raise RuntimeError("Schema version không được hỗ trợ; cần migration riêng.")
        Base.metadata.create_all(self.engine)
        with self.session() as db:
            if db.get(SchemaVersion, 1) is None:
                db.add(SchemaVersion(id=1, version=1))

    @contextmanager
    def session(self):
        with self.factory() as db:
            try:
                yield db
                db.commit()
            except Exception:
                db.rollback()
                raise

    def close(self) -> None:
        self.engine.dispose()
        if self._lock is not None:
            self._lock.close()
            self._lock = None
