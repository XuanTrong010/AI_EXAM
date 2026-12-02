"""Đăng ký số đo A/B có sẵn vào kho aggregate; không tạo accuracy hoặc dữ liệu người."""
import argparse
from collections import defaultdict
from importlib import metadata
import json
from pathlib import Path
import statistics
import sys

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from research.experiments import ExperimentRecord,ExperimentRepository


def register(source: Path, destination: Path, system_json: Path | None = None) -> list[str]:
    value=json.loads(source.read_text(encoding='utf-8'))
    if value.get('source_kind')!='CGI local' or value.get('camera_opened') is not False:
        raise ValueError('Script này chỉ đăng ký profile CGI do profile_phase5 sinh ra.')
    groups=defaultdict(list)
    hardware=value.get('hardware',{})
    if not hardware and system_json is not None:
        system=json.loads(system_json.read_text(encoding='utf-8'))
        hardware={'cpu':system['cpu'],'gpu':system['gpuName'],'ram_bytes':system['ramBytes'],
                  'python':system['python'],'torch':system['versions']['torch'],'cuda':system['cudaRuntime']}
    for row in value['rows']:
        groups[(row['mode'],row['device'],row['precision'],row['image_size'],row['optimized'])].append(row)
    repository=ExperimentRepository(destination)
    identifiers=[]
    for (mode,device,precision,size,optimized),rows in groups.items():
        config={'mode':mode,'device':device,'precision':precision,'image_size':size,
                'profile':'optimized' if optimized else 'reference','warmup_frames':rows[0]['warmup'],
                'frames':rows[0]['frames'],'repeats':len(rows)}
        record=ExperimentRecord(kind='benchmark',status='completed',data_kind='simulated_video',
            model_name=mode,model_version='ultralytics '+metadata.version('ultralytics')+'; mediapipe '+metadata.version('mediapipe'),
            dataset_version='phase1-cgi-person-24frames-v1',configuration=config,hardware=hardware,
            notes='Ba lượt mỗi cấu hình; hardware từ profile hoặc snapshot --system-json cùng máy nếu cung cấp.',
            metrics={'wall_fps_mean':statistics.mean(r['wall_fps'] for r in rows),
                     'pipeline_ms_mean':statistics.mean(r['stages_ms']['total_ms']['mean'] for r in rows),
                     'wall_fps_stdev':statistics.stdev(r['wall_fps'] for r in rows) if len(rows)>1 else None},
            counts={'runs':len(rows),'processed_frames':sum(r['frames'] for r in rows)},
            limitations=['CGI không có ground truth; chỉ là benchmark tốc độ, không đo accuracy.',
                         'A/B ngắn, cùng process, không kiểm soát toàn bộ tải máy; không phải FPS camera/browser.'])
        identifiers.append(str(repository.write(record).experiment_id))
    for kind in ('detection_evaluation','action_evaluation'):
        record=ExperimentRecord(kind=kind,status='blocked',data_kind='not_available',
            model_name='yolo26n' if kind=='detection_evaluation' else 'untrained_geometry_prototype',
            model_version=metadata.version('ultralytics') if kind=='detection_evaluation' else 'prototype-v1',
            dataset_version='not_available',metrics={},counts={'labeled_samples':0},hardware=hardware,
            notes='Chưa training hoặc đánh giá trên ground truth.',
            limitations=['Người dùng xác nhận chưa có dataset gán nhãn; không huấn luyện hay công bố accuracy.'])
        identifiers.append(str(repository.write(record).experiment_id))
    return identifiers


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--profile',type=Path,required=True)
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--system-json',type=Path,help='Snapshot /system cùng máy cho profile cũ chưa có hardware.')
    args=parser.parse_args()
    if args.output_dir.exists() and any(args.output_dir.glob('*.json')):
        parser.error('Thư mục đã có JSON; dùng thư mục mới để tránh nhân đôi thực nghiệm.')
    print(json.dumps({'experiment_ids':register(args.profile,args.output_dir,args.system_json)},indent=2))


if __name__=='__main__':main()
