"""Đo HTTP/WS qua loopback trên database tạm; tách rõ adapter mock và AI thật."""

import argparse
from contextlib import contextmanager
import json
from pathlib import Path
import shutil
import socket
import statistics
import sys
import tempfile
import threading
import time
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import httpx
try:
    import psutil
except ImportError:
    psutil = None
from sqlalchemy import func, select
import uvicorn
from websockets.sync.client import connect

from backend.app.catalog import Catalog
from backend.app.config import AppConfig
from backend.app.main import create_app
from backend.app.models import ResearchSession


class MetadataAdapter:
    """Chỉ phát dữ liệu tổng hợp; không dùng số 0 inference như số đo mô hình thật."""
    is_mock = True
    created = closed = 0

    def __init__(self):
        type(self).created += 1

    def results(self, source, processing, stop):
        try:
            yield None
            for index in range(500):
                if stop.wait(.003):
                    break
                yield SimpleNamespace(frame_index=index, timestamp=index/30, fps=0.0, frame_size=(100,100),
                                      processing_time={"total_ms":0.0,"yolo_inference_ms":0.0},
                                      detections=[SimpleNamespace(class_name="cell phone",confidence=.8,bbox=(10,10,20,20))])
        finally:
            type(self).closed += 1


def distribution(values):
    values=sorted(values)
    return {"samples":len(values),"mean_ms":statistics.mean(values),"p50_ms":statistics.median(values),
            "p95_ms":values[max(0, int(.95*len(values)+.999)-1)],"max_ms":max(values)}


@contextmanager
def live_server(app):
    sock=socket.socket()
    sock.bind(("127.0.0.1",0))
    sock.listen(128)
    port=sock.getsockname()[1]
    server=uvicorn.Server(uvicorn.Config(app,host="127.0.0.1",port=port,access_log=False,log_level="error"))
    thread=threading.Thread(target=lambda:server.run(sockets=[sock]),name="backend-benchmark-server",daemon=True)
    started=time.perf_counter()
    thread.start()
    client=httpx.Client(base_url=f"http://127.0.0.1:{port}",timeout=60)
    try:
        deadline=time.monotonic()+20
        while time.monotonic()<deadline:
            try:
                if client.get("/health").status_code==200:
                    break
            except httpx.TransportError:
                time.sleep(.02)
        else:
            raise RuntimeError("Server không sẵn sàng.")
        yield client,port,(time.perf_counter()-started)*1000
    finally:
        client.close()
        server.should_exit=True
        thread.join(20)
        sock.close()
        if thread.is_alive():
            raise RuntimeError("Server benchmark chưa dừng.")


def run(*, cycles=6, real_ai=False, source=None):
    MetadataAdapter.created=MetadataAdapter.closed=0
    process=psutil.Process() if psutil is not None else None
    report={"profile":"real_ai" if real_ai else "metadata_mock", "cycles":cycles,
            "method":"HTTPX và websockets qua TCP loopback Uvicorn thật; database tạm; không Frontend.",
            "limitations":["Không phải end-to-end latency toàn hệ thống Frontend/AI.","Benchmark ngắn trên một máy; không kiểm soát toàn bộ tải hệ thống.","WS heartbeat RTT gồm rate limit 50ms trong profile benchmark."]}
    with tempfile.TemporaryDirectory(prefix="exam-guard-benchmark-") as temporary:
        base=Path(temporary)
        sources=base/"sources"
        sources.mkdir()
        if real_ai:
            if source is None or not source.is_file():
                raise ValueError("real-ai cần --source mô phỏng/có đồng ý.")
            name="synthetic"+source.suffix.lower()
            shutil.copyfile(source,sources/name)
        else:
            name="synthetic.avi"
            (sources/name).write_bytes(b"benchmark metadata adapter only")
        config=AppConfig(data_dir=base/"data",source_root=sources,model_root=ROOT/"ai_engine/models",ws_interval_s=.05)
        app=create_app(config) if real_ai else create_app(config,adapter_factory=MetadataAdapter,
                  catalog_factory=lambda value:Catalog(value,gpu_probe=lambda:False,check_weights=False))
        rss_before=process.memory_info().rss/2**20 if process else None
        with live_server(app) as (client,port,startup_ms):
            report["server_startup_ms"]=startup_ms
            # Mọi số đo model nằm ở profile real_ai riêng.
            api={}
            for path in ("/health","/api/v1/sessions","/api/v1/dashboard/summary","/api/v1/metrics"):
                for _ in range(3):
                    assert client.get(path).status_code==200
                samples=[]
                for _ in range(30):
                    start=time.perf_counter()
                    response=client.get(path)
                    samples.append((time.perf_counter()-start)*1000)
                    assert response.status_code==200,response.text
                api[path]=distribution(samples)
            report["api_response_time"]=api
            query=[]
            for _ in range(30):
                start=time.perf_counter()
                with app.state.services.database.session() as db:
                    db.scalar(select(func.count()).select_from(ResearchSession))
                query.append((time.perf_counter()-start)*1000)
            report["database_count_query_including_session"]=distribution(query)
            session_body={"name":"Benchmark mô phỏng","videoSource":name,"consentConfirmed":True,
                          "sourceType":"image" if Path(name).suffix in {".png",".jpg",".jpeg"} else "video",
                          "modelName":"combined" if real_ai else "yolo26n",
                          "config":{"modelName":"combined" if real_ai else "yolo26n","poseEnabled":real_ai,"inputImageSize":320}}
            created=client.post("/api/v1/sessions",json=session_body)
            assert created.status_code==201,created.text
            ws_id=created.json()["sessionId"]
            with connect(f"ws://127.0.0.1:{port}/ws/v1/sessions/{ws_id}",open_timeout=5,close_timeout=5) as ws:
                assert json.loads(ws.recv(timeout=5))["type"]=="connection.status"
                samples=[]
                for _ in range(8):
                    start=time.perf_counter()
                    ws.send("ping")
                    value=json.loads(ws.recv(timeout=5))
                    assert value["type"]=="heartbeat"
                    samples.append((time.perf_counter()-start)*1000)
                report["websocket_heartbeat_round_trip"]=distribution(samples)
            trials=[]
            for _ in range(cycles):
                response=client.post("/api/v1/sessions",json=session_body)
                assert response.status_code==201,response.text
                identifier=response.json()["sessionId"]
                start=time.perf_counter()
                response=client.post(f"/api/v1/sessions/{identifier}/start")
                post_ms=(time.perf_counter()-start)*1000
                assert response.status_code==202,response.text
                deadline=time.monotonic()+60
                while time.monotonic()<deadline:
                    state=client.get(f"/api/v1/sessions/{identifier}").json()
                    if state["status"] in {"running","completed","failed"}:
                        break
                    time.sleep(.01)
                ready_ms=(time.perf_counter()-start)*1000
                assert state["status"]!="failed",state
                # Cho phép ít nhất một packet được lưu trước phép đo stop.
                while state["totalFrames"]<1 and state["status"] not in {"completed","failed"} and time.monotonic()<deadline:
                    time.sleep(.01)
                    state=client.get(f"/api/v1/sessions/{identifier}").json()
                start=time.perf_counter()
                response=client.post(f"/api/v1/sessions/{identifier}/stop")
                stop_post_ms=(time.perf_counter()-start)*1000
                assert response.status_code==200,response.text
                while time.monotonic()<deadline:
                    state=client.get(f"/api/v1/sessions/{identifier}").json()
                    if state["status"] in {"completed","failed"} and app.state.worker.finished.is_set():
                        break
                    time.sleep(.01)
                assert state["status"]=="completed" and app.state.worker.finished.is_set(),state
                stop_complete_ms=(time.perf_counter()-start)*1000
                points=client.get("/api/v1/metrics",params={"session_id":identifier,"page_size":100}).json()["items"]
                assert points
                trials.append({"start_post_ms":post_ms,"start_to_ready_ms":ready_ms,"stop_post_ms":stop_post_ms,
                               "stop_to_completed_ms":stop_complete_ms,"processed_frames":state["totalFrames"],
                               "mean_worker_packet_ms":statistics.mean(p["workerProcessingMs"] for p in points),
                               "mean_backend_ingest_ms":statistics.mean(p["backendProcessingMs"] for p in points),
                               "mean_queue_wait_ms":statistics.mean(p["queueWaitMs"] for p in points),
                               "model_pipeline_latency_ms":statistics.mean(p["latencyMs"] for p in points) if real_ai else None,
                               "is_mock":state["isMock"]})
            report["session_trials"]=trials
            report["worker_queue_capacity"]=config.worker_queue_size
            report["worker_max_queue_depth"]=app.state.worker.max_queue_depth
            report["worker_alive_after_trials"]=app.state.worker.thread.is_alive()
            report["active_session_after_trials"]=app.state.worker.active_id
            deadline=time.monotonic()+2
            while app.state.hub.clients and time.monotonic()<deadline:
                time.sleep(.01)
            report["websocket_clients_after_trials"]=len(app.state.hub.clients)
            report["rss_before_server_mb"]=rss_before
            report["rss_after_trials_mb"]=process.memory_info().rss/2**20 if process else None
            report["synthetic_adapters_created"]=MetadataAdapter.created if not real_ai else None
            report["synthetic_adapters_closed"]=MetadataAdapter.closed if not real_ai else None
        report["server_stopped"]=True
        report["database_scope"]="TemporaryDirectory; không dùng database người dùng."
    return report


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cycles",type=int,default=6)
    parser.add_argument("--real-ai",action="store_true")
    parser.add_argument("--source",type=Path)
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    if not 1<=args.cycles<=100 or args.output.exists():
        parser.error("cycles cần trong1..100, output phải là file mới.")
    value=run(cycles=args.cycles,real_ai=args.real_ai,source=args.source)
    with args.output.open("x",encoding="utf-8") as stream:
        json.dump(value,stream,ensure_ascii=False,indent=2,allow_nan=False)
        stream.write("\n")
    print(json.dumps(value,ensure_ascii=False,indent=2,allow_nan=False))


if __name__=="__main__":
    main()
