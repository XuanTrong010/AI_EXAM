"""Benchmark mô hình thật trên nguồn được phép; xuất metadata, không lưu video."""

import argparse
from contextlib import closing
from dataclasses import replace
from importlib import metadata
import json
from pathlib import Path
import platform
from time import perf_counter

from .config import EngineConfig
from .performance import PerformanceMonitor
from .pipeline import AIPipeline
from .video_capture import VideoCapture,Frame


def run_benchmark(source: Path, *, frames: int = 20, warmup: int = 3, sizes=(320,640), devices=("cpu",), modes=("yolo","pose","combined")) -> dict:
    if frames < 1 or warmup < 0:
        raise ValueError("frames phải dương, warmup không âm.")
    import torch
    scenarios = []
    for mode in modes:
        if mode not in {"yolo","pose","combined"}:
            raise ValueError("mode không hợp lệ.")
        for device in (("cpu",) if mode == "pose" else devices):
            for size in sizes:
                config = EngineConfig(detection_enabled=mode != "pose",pose_enabled=mode != "yolo",image_size=size,resize_width=size,device=device)
                with AIPipeline(config) as pipeline:
                    with VideoCapture(source,resize_width=size) as capture:
                        first = capture.read()
                    if first is None:
                        raise ValueError("Nguồn không có frame.")
                    for i in range(warmup):
                        pipeline.process_frame(Frame(first.image,i,i/30))
                    pipeline.performance = PerformanceMonitor(window=frames)
                    started = perf_counter()
                    detections = poses = 0
                    with closing(pipeline.run(source)) as outputs:
                        for index,output in enumerate(outputs,1):
                            detections += len(output.result.detections)
                            poses += len(output.result.pose_results)
                            if index >= frames:
                                break
                    wall_s = perf_counter()-started
                    summary = pipeline.performance.summary()
                    scenarios.append({"mode":mode,"yolo_device":device if config.detection_enabled else None,"pose_device":"cpu" if config.pose_enabled else None,
                                      "image_size":size,"resize_width":size,"warmup_frames":warmup,"visualization":False,"wall_s":wall_s,
                                      "wall_fps":summary["processed_frames"]/wall_s if wall_s else 0.0,"detection_count":detections,"pose_count":poses,
                                      **summary,"resources":pipeline.performance.resources(device)})
    return {"platform":platform.platform(),"python":platform.python_version(),"cpu":platform.processor(),
            "versions":{name:metadata.version(name) for name in ("torch","torchvision","ultralytics","mediapipe","opencv-python","numpy")},
            "cuda_available":torch.cuda.is_available(),"cuda_runtime":torch.version.cuda,
            "gpu":torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
            "source":source.name,"source_kind":"local; quyền sử dụng phải được người vận hành xác nhận", "scenarios":scenarios,
            "note":"Đo hiệu năng, không đo độ chính xác. Latency gồm đọc/resize và xử lý; không gồm nạp mô hình, warmup, GUI hoặc ghi JSON. Wall FPS còn gồm overhead vòng lặp và monitor. Pose dùng IMAGE mode CPU."}


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description="Benchmark AI Engine trên nguồn cục bộ được phép.")
    parser.add_argument("--source",type=Path,required=True)
    parser.add_argument("--frames",type=int,default=20)
    parser.add_argument("--warmup",type=int,default=3)
    parser.add_argument("--sizes",type=int,nargs="+",default=[320,640])
    parser.add_argument("--devices",nargs="+",default=["cpu"])
    parser.add_argument("--modes",nargs="+",choices=["yolo","pose","combined"],default=["yolo","pose","combined"])
    parser.add_argument("--output",type=Path,help="Xuất báo cáo JSON mới, từ chối ghi đè")
    args = parser.parse_args(argv)
    if args.output and args.output.exists():
        parser.error("output đã tồn tại; chọn tên khác.")
    result = run_benchmark(args.source,frames=args.frames,warmup=args.warmup,sizes=args.sizes,devices=args.devices,modes=args.modes)
    text = json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False)
    if args.output:
        with args.output.open("x",encoding="utf-8") as stream:
            stream.write(text+"\n")
    print(text)


if __name__ == "__main__":
    main()
