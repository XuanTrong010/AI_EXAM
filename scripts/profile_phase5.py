"""A/B cùng process, input/model/precision giữ nguyên, chỉ thay overhead; không ảnh/pose output."""
import argparse,json,sys,time,statistics,platform
from pathlib import Path
from dataclasses import replace
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import cv2
import numpy as np
from ai_engine.config import EngineConfig
from ai_engine.pipeline import AIPipeline
from ai_engine.video_capture import Frame,VideoCapture
from scripts.benchmark_phase4 import ResourceSampler


def distribution(values):
    values=sorted(values)
    return {'count':len(values),'mean':statistics.mean(values),'median':statistics.median(values),
            'p95':values[min(len(values)-1,int(.95*len(values)))],'max':max(values)} if values else None


def profile(source,frames=20,repeats=3):
    import torch
    rows=[]
    configurations=[('capture','cpu','fp32',320),('yolo','cpu','fp32',320),('pose','cpu','fp32',320),('combined','cpu','fp32',320)]
    if torch.cuda.is_available(): configurations += [('yolo','0','fp32',320),('combined','0','fp32',320),('yolo','0','fp16',320)]
    for mode,device,precision,size in configurations:
        for repeat in range(repeats):
            for optimized in ([False,True] if repeat%2==0 else [True,False]):
                config=EngineConfig(detection_enabled=mode in {'yolo','combined'},pose_enabled=mode in {'pose','combined'},
                    image_size=size,device=device,precision=precision,resize_width=size,optimize_overhead=optimized)
                with AIPipeline(config) as pipeline:
                    with VideoCapture(source,resize_width=size) as c:first=c.read()
                    for i in range(3):pipeline.process_frame(Frame(first.image,i,i/30))
                    pipeline.reset();times=[];detections=[];pose_counts=[];indexes=[]
                    started=time.perf_counter()
                    stream=pipeline.run(source)
                    try:
                        for output in stream:
                            result=output.result; times.append(result.processing_time); indexes.append(result.frame_index)
                            detections.append(len(result.detections)); pose_counts.append(len(result.pose_results))
                            if len(times)>=frames:break
                    finally:stream.close()
                    elapsed=time.perf_counter()-started
                    runtime={}
                    if pipeline.detector:
                        predictor=getattr(pipeline.detector._model,'predictor',None)
                        runtime={'device':str(predictor.model.device),'fp16':bool(predictor.model.fp16)}
                    rows.append({'mode':mode,'device':device,'precision':precision,'image_size':size,'optimized':optimized,
                        'repeat':repeat,'warmup':3,'frames':len(times),'frame_indices':indexes,'wall_s':elapsed,'wall_fps':len(times)/elapsed,
                        'runtime':runtime,'detection_counts':detections,'pose_counts':pose_counts,
                        'stages_ms':{k:distribution([t.get(k,0) for t in times]) for k in set().union(*(t.keys() for t in times))},
                        'resources':pipeline.performance.resources(device)})
    hardware={'cpu':platform.processor(),'python':platform.python_version(),'torch':str(torch.__version__),
              'cuda':torch.version.cuda,'gpu':torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
              'vram_bytes':torch.cuda.get_device_properties(0).total_memory if torch.cuda.is_available() else None}
    try:
        import psutil
        hardware['ram_bytes']=psutil.virtual_memory().total
    except ImportError:pass
    return {'source_kind':'CGI local','hardware':hardware,'frames_requested':frames,'repeats':repeats,'rows':rows,'camera_opened':False,
            'limitations':['A/B cùng process và thứ tự đảo mỗi lượt, không kiểm soát toàn bộ tải hệ thống.',
                           'FP16 là opt-in, chưa có ground truth để xác minh ảnh hưởng accuracy.',
                           'FPS wall khác FPS camera/preview/browser; không là sensor-to-display E2E.']}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,required=True);parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--frames',type=int,default=20);parser.add_argument('--repeats',type=int,default=3)
    args=parser.parse_args()
    if not 1<=args.frames<=1000 or not 1<=args.repeats<=10 or args.output.exists():parser.error('Cần output mới, frames1..1000/repeats1..10.')
    with ResourceSampler() as sampler:value=profile(args.source,args.frames,args.repeats)
    value['resource_sampling']=sampler.summary()
    with args.output.open('x',encoding='utf-8') as f:json.dump(value,f,ensure_ascii=False,indent=2,allow_nan=False)
    print(json.dumps({'scenarios':len(value['rows']),'frames':sum(x['frames'] for x in value['rows'])}))

if __name__=='__main__':main()
