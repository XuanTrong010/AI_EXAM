"""Khởi chạy Uvicorn tạm, gọi HTTP thật rồi dừng; không giữ server nền."""

from pathlib import Path
import json
import socket
import subprocess
import sys
import tempfile
import time
from urllib.error import URLError
from urllib.request import ProxyHandler, build_opener


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    # Server chỉ bind loopback; cổng tạm tránh chiếm cổng 8000 của người dùng.
    with tempfile.TemporaryFile(mode="w+", encoding="utf-8") as log:
        process = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1", "--port", str(port)],
            cwd=root,
            stdout=log,
            stderr=subprocess.STDOUT,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        )
        try:
            opener = build_opener(ProxyHandler({}))
            deadline = time.monotonic() + 15
            while time.monotonic() < deadline:
                if process.poll() is not None:
                    log.seek(0)
                    raise RuntimeError("Uvicorn dung som: " + log.read())
                try:
                    with opener.open(f"http://127.0.0.1:{port}/health", timeout=1) as response:
                        payload = json.load(response)
                        assert response.status == 200
                        assert response.headers.get_content_type() == "application/json"
                        assert payload == {"status": "ok", "service": "ai-exam-guard"}
                        print(json.dumps({"http_status": response.status, "body": payload, "port": port}))
                        break
                except (URLError, TimeoutError):
                    time.sleep(0.1)
            else:
                raise TimeoutError("Uvicorn khong san sang sau 15 giay")
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)
    print("PASS: HTTP health; server da dung.")


if __name__ == "__main__":
    main()
