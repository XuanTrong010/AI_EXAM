"""Độ bền ngắn với adapter metadata giả, TCP/SQLite thật; không mở camera hay inference."""
import argparse
import json
from pathlib import Path
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from websockets.sync.client import connect
from backend.app.catalog import Catalog
from backend.app.config import AppConfig
from backend.app.main import create_app
from scripts.benchmark_backend import MetadataAdapter, live_server
from scripts.benchmark_phase4 import ResourceSampler


def run(cycles: int, hold_s: float) -> dict:
    MetadataAdapter.created = MetadataAdapter.closed = 0
    rows = []
    started = time.perf_counter()
    with tempfile.TemporaryDirectory(prefix='aeg-phase5-stability-') as temporary:
        base = Path(temporary)
        source = base / 'sources'
        source.mkdir()
        (source / 'metadata.avi').write_bytes(b'metadata mock only')
        config = AppConfig(data_dir=base/'data', source_root=source, ws_interval_s=.05)
        app = create_app(config, adapter_factory=MetadataAdapter,
                         catalog_factory=lambda c: Catalog(c, gpu_probe=lambda: False, check_weights=False))
        with ResourceSampler() as sampler:
            with live_server(app) as (client, port, startup):
                for index in range(cycles):
                    response = client.post('/api/v1/sessions', json={
                        'name': f'Metadata stability {index}', 'videoSource': 'metadata.avi',
                        'consentConfirmed': True, 'config': {'poseEnabled': False}})
                    assert response.status_code == 201, response.text
                    identifier = response.json()['sessionId']
                    assert client.post(f'/api/v1/sessions/{identifier}/start').status_code == 202
                    # Ngắt và kết nối lại WS không được kết thúc worker.
                    for _ in range(2):
                        with connect(f'ws://127.0.0.1:{port}/ws/v1/sessions/{identifier}', close_timeout=3) as ws:
                            assert json.loads(ws.recv(timeout=5))['type'] == 'connection.status'
                    time.sleep(hold_s)
                    state = client.get(f'/api/v1/sessions/{identifier}').json()
                    assert state['totalFrames'] > 0 and state['status'] in {'running','completed'}, state
                    assert client.post(f'/api/v1/sessions/{identifier}/stop').status_code == 200
                    deadline = time.monotonic()+10
                    while time.monotonic()<deadline:
                        state = client.get(f'/api/v1/sessions/{identifier}').json()
                        if app.state.worker.finished.is_set() and state['status']=='completed': break
                        time.sleep(.01)
                    assert state['status']=='completed' and app.state.worker.finished.is_set()
                    rows.append({'cycle': index+1, 'processed_frames': state['totalFrames'], 'status': state['status']})
                deadline=time.monotonic()+3
                while app.state.hub.clients and time.monotonic()<deadline: time.sleep(.01)
                cleanup = {'worker_alive':app.state.worker.thread.is_alive(),
                           'active_session':app.state.worker.active_id,
                           'websocket_clients':len(app.state.hub.clients),
                           'adapter_created':MetadataAdapter.created, 'adapter_closed':MetadataAdapter.closed,
                           'queue_capacity':config.worker_queue_size,
                           'queue_max':app.state.worker.max_queue_depth}
                assert not cleanup['worker_alive'] and cleanup['active_session'] is None
                assert cleanup['websocket_clients']==0 and MetadataAdapter.created==MetadataAdapter.closed==cycles
        return {'kind':'short_stability', 'is_mock':True, 'camera_opened':False,
                'elapsed_s':time.perf_counter()-started, 'startup_ms':startup, 'cycles':rows,
                'cleanup':cleanup, 'resources':sampler.summary(), 'server_stopped':True,
                'limitations':['Adapter metadata giả; không đánh giá inference hoặc camera.',
                               'Thử ngắn, không chứng minh không rò bộ nhớ dài hạn; GPU là toàn thiết bị.']}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cycles',type=int,default=30)
    parser.add_argument('--hold-seconds',type=float,default=1)
    parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args()
    if not 1<=args.cycles<=100 or not .1<=args.hold_seconds<=2 or args.output.exists():
        parser.error('Cần cycles1..100, hold0.1..2s và output mới.')
    result=run(args.cycles,args.hold_seconds)
    with args.output.open('x',encoding='utf-8') as stream:
        json.dump(result,stream,ensure_ascii=False,indent=2,allow_nan=False)
    print(json.dumps({k:v for k,v in result.items() if k not in {'resources','cycles'}},ensure_ascii=False))


if __name__=='__main__':main()
