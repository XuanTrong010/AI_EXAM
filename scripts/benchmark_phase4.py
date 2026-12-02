"""Đo Backend tích hợp AI/preview qua TCP loopback, database tạm, không mở camera."""

import argparse
from importlib import metadata
import json
from pathlib import Path
import platform
import shutil
import statistics
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import cv2
import numpy as np
from sqlalchemy import func, select
from websockets.sync.client import connect

from backend.app.config import AppConfig
from backend.app.main import create_app
from backend.app.models import ResearchSession
from scripts.benchmark_backend import distribution, live_server


class ResourceSampler:
    """Sample200ms toàn profile; GPU là toàn thiết bị, CPU là process có thể hơn100%."""
    def __enter__(self):
        self.samples, self.stop = [], threading.Event()
        self.process = self.nvml = self.handle = None
        try:
            import psutil
            self.process = psutil.Process()
            self.process.cpu_percent()
        except ImportError:
            pass
        try:
            import pynvml
            pynvml.nvmlInit()
            self.nvml = pynvml
            self.handle = pynvml.nvmlDeviceGetHandleByIndex(0)
        except Exception:
            self.handle = None
        self.started = time.perf_counter()
        def sample():
            while not self.stop.wait(.2):
                value = {"elapsed_s": time.perf_counter()-self.started, "cpu_percent": None, "rss_mb": None,
                         "gpu_percent": None, "gpu_memory_mb": None}
                if self.process:
                    value.update(cpu_percent=self.process.cpu_percent(), rss_mb=self.process.memory_info().rss/2**20)
                if self.handle:
                    try:
                        value.update(gpu_percent=self.nvml.nvmlDeviceGetUtilizationRates(self.handle).gpu,
                                     gpu_memory_mb=self.nvml.nvmlDeviceGetMemoryInfo(self.handle).used/2**20)
                    except Exception:
                        pass
                if len(self.samples) < 4096:
                    self.samples.append(value)
        self.thread = threading.Thread(target=sample, name="benchmark-resource-sampler", daemon=True)
        self.thread.start()
        return self

    def __exit__(self, *args):
        self.stop.set()
        self.thread.join(2)
        if self.nvml:
            self.nvml.nvmlShutdown()

    def summary(self):
        value = {"interval_s": .2, "scope": "Toàn profile gồm khởi tạo/API/chờ WS/dừng; GPU toàn thiết bị, không riêng model.",
                 "samples": self.samples}
        for key in ("cpu_percent", "rss_mb", "gpu_percent", "gpu_memory_mb"):
            points = [x[key] for x in self.samples if x[key] is not None]
            value[key] = {"mean": statistics.mean(points), "max": max(points)} if points else None
        return value


def run(source, cycles=3, device="cpu"):
    try:
        import psutil
        process = psutil.Process()
        process.cpu_percent()
    except ImportError:
        process = None
    report = {"method": "Uvicorn/HTTPX/websockets TCP127.0.0.1; SQLite TemporaryDirectory; AI thật, preview bật.",
              "device": device, "model": "combined", "input_image_size": 320,
              "preview_max_width": 960, "ws_send_interval_s": .5, "is_mock": False, "camera_opened": False,
              "hardware": {"platform": platform.platform(), "processor": platform.processor(),
                           "python": platform.python_version()},
              "versions": {name: metadata.version(name) for name in ("fastapi", "sqlalchemy", "opencv-python", "torch", "ultralytics", "mediapipe")},
              "limitations": ["Không có Frontend/browser, không phải latency toàn hệ thống.",
                              "WS heartbeat RTT bao gồm queue và sender rate limit500ms; không phải một chiều.",
                              "Backend ingest metric không gồm commit cuối; worker gồm đọc nguồn/AI/encode JPEG.",
                              "Ba chu kỳ ngắn không chứng minh không rò bộ nhớ; RSS có cache native model."]}
    with tempfile.TemporaryDirectory(prefix="exam-guard-phase4-") as temporary:
        base = Path(temporary)
        sources = base / "sources"
        sources.mkdir()
        destination = sources / ("cgi" + source.suffix.lower())
        shutil.copyfile(source, destination)
        app = create_app(AppConfig(data_dir=base / "data", source_root=sources))
        trials, jpeg_times, ws_times = [], [], []
        rss_before = process.memory_info().rss / 2**20 if process else None
        with live_server(app) as (client, port, startup_ms):
            report["server_startup_ms"] = startup_ms
            api = {}
            for route in ("/health", "/api/v1/sessions", "/api/v1/dashboard/summary", "/api/v1/cameras"):
                for _ in range(3): assert client.get(route).status_code == 200
                values = []
                for _ in range(30):
                    started = time.perf_counter()
                    response = client.get(route)
                    values.append((time.perf_counter() - started) * 1000)
                    assert response.status_code == 200
                api[route] = distribution(values)
            report["http_round_trip"] = api
            database_times = []
            for _ in range(30):
                started = time.perf_counter()
                with app.state.services.database.session() as db:
                    db.scalar(select(func.count()).select_from(ResearchSession))
                database_times.append((time.perf_counter() - started) * 1000)
            report["database_count_including_session"] = distribution(database_times)
            for cycle in range(cycles):
                body = {"name": f"CGI benchmark {cycle+1}", "videoSource": destination.name,
                        "sourceType": "image" if destination.suffix == ".png" else "video", "consentConfirmed": True,
                        "config": {"modelName": "combined", "computeDevice": device, "detectionEnabled": True,
                                   "poseEnabled": True, "inputImageSize": 320, "previewEnabled": True}}
                created = client.post("/api/v1/sessions", json=body)
                assert created.status_code == 201, created.text
                owner = created.json()["sessionId"]
                with connect(f"ws://127.0.0.1:{port}/ws/v1/sessions/{owner}", open_timeout=5, close_timeout=5) as ws:
                    assert json.loads(ws.recv(timeout=5))["type"] == "connection.status"
                    started = time.perf_counter()
                    response = client.post(f"/api/v1/sessions/{owner}/start")
                    post_start_ms = (time.perf_counter() - started) * 1000
                    assert response.status_code == 202, response.text
                    deadline = time.monotonic() + 90
                    while time.monotonic() < deadline:
                        state = client.get(f"/api/v1/sessions/{owner}").json()
                        if state["status"] in {"running", "completed", "failed"}: break
                        time.sleep(.01)
                    ready_ms = (time.perf_counter() - started) * 1000
                    while time.monotonic() < deadline:
                        before = time.perf_counter()
                        jpeg = client.get(f"/api/v1/sessions/{owner}/preview.jpg")
                        if jpeg.status_code == 200:
                            jpeg_times.append((time.perf_counter() - before) * 1000)
                            break
                        assert state["status"] != "failed", state
                        time.sleep(.01)
                        state = client.get(f"/api/v1/sessions/{owner}").json()
                    assert jpeg.status_code == 200, jpeg.text
                    image = cv2.imdecode(np.frombuffer(jpeg.content, np.uint8), cv2.IMREAD_COLOR)
                    assert image.shape[1] == int(jpeg.headers["X-Frame-Width"])
                    before = time.perf_counter()
                    with client.stream("GET", f"/api/v1/sessions/{owner}/preview.mjpeg") as stream:
                        assert stream.status_code == 200
                        first = next(stream.iter_bytes())
                        assert first.startswith(b"--frame") and b"X-Frame-Index" in first
                        first_part_ms = (time.perf_counter() - before) * 1000
                    while time.monotonic() < deadline:
                        state = client.get(f"/api/v1/sessions/{owner}").json()
                        if state["totalFrames"] >= 3 or state["status"] in {"completed", "failed"}: break
                        time.sleep(.01)
                    before = time.perf_counter()
                    response = client.post(f"/api/v1/sessions/{owner}/stop")
                    post_stop_ms = (time.perf_counter() - before) * 1000
                    assert response.status_code == 200
                    while time.monotonic() < deadline:
                        state = client.get(f"/api/v1/sessions/{owner}").json()
                        if state["status"] in {"completed", "failed"} and app.state.worker.finished.is_set(): break
                        time.sleep(.01)
                    stop_complete_ms = (time.perf_counter() - before) * 1000
                    assert state["status"] == "completed" and app.state.worker.finished.is_set(), state
                    before = time.perf_counter()
                    ws.send("ping")
                    kinds = []
                    while True:
                        message = json.loads(ws.recv(timeout=15))
                        kinds.append(message["type"])
                        if message["type"] == "heartbeat": break
                    ws_times.append((time.perf_counter() - before) * 1000)
                    metrics = client.get("/api/v1/metrics", params={"session_id": owner, "page_size": 100}).json()["items"]
                    trials.append({"cycle": cycle + 1, "start_post_ms": post_start_ms, "start_to_ready_ms": ready_ms,
                                   "stop_post_ms": post_stop_ms, "stop_to_completed_ms": stop_complete_ms,
                                   "processed_frames": state["totalFrames"], "preview_frame_index": int(jpeg.headers["X-Frame-Index"]),
                                   "preview_width": image.shape[1], "preview_height": image.shape[0], "jpeg_bytes": len(jpeg.content),
                                   "mjpeg_first_part_ms": first_part_ms, "ws_message_types": sorted(set(kinds)),
                                   "mean_pipeline_ms": statistics.mean(x["latencyMs"] for x in metrics),
                                   "mean_inference_ms": statistics.mean(x["inferenceMs"] for x in metrics),
                                   "mean_worker_ms": statistics.mean(x["workerProcessingMs"] for x in metrics),
                                   "mean_backend_ingest_ms": statistics.mean(x["backendProcessingMs"] for x in metrics),
                                   "mean_processing_fps": statistics.mean(x["fps"] for x in metrics),
                                   "mean_queue_wait_ms": statistics.mean(x["queueWaitMs"] for x in metrics)})
            deadline = time.monotonic() + 3
            while (app.state.hub.clients or app.state.services.sources.store.clients) and time.monotonic() < deadline:
                time.sleep(.01)
            report.update(trials=trials, jpeg_round_trip=distribution(jpeg_times), websocket_heartbeat_rtt=distribution(ws_times),
                          worker_alive=app.state.worker.thread.is_alive(), active_session=app.state.worker.active_id,
                          metadata_clients=len(app.state.hub.clients), preview_clients=len(app.state.services.sources.store.clients),
                          max_worker_queue_depth=app.state.worker.max_queue_depth,
                          rss_before_mb=rss_before, rss_after_mb=process.memory_info().rss/2**20 if process else None,
                          process_cpu_percent=process.cpu_percent() if process else None, gpu_utilization_percent=None)
        report["server_stopped"] = True
    return report


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"): stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--cycles", type=int, default=3)
    parser.add_argument("--device", choices=["cpu", "gpu"], default="cpu")
    args = parser.parse_args()
    if not args.source.is_file() or args.output.exists() or not 1 <= args.cycles <= 20:
        parser.error("Cần source cục bộ có sẵn, output mới và cycles1..20.")
    with ResourceSampler() as resources:
        value = run(args.source, args.cycles, args.device)
    value["resource_sampling"] = resources.summary()
    with args.output.open("x", encoding="utf-8") as stream:
        json.dump(value, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.write("\n")
    print(json.dumps(value, ensure_ascii=False, indent=2))


if __name__ == "__main__": main()
