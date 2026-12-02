"""Kiểm mô hình thật trên bản ghép CGI cục bộ; chỉ xuất metadata, không phải đánh giá accuracy."""

import argparse
from collections import Counter
import json
import math
from pathlib import Path
import sys
import time

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from ai_engine.config import EngineConfig
from ai_engine.pipeline import AIPipeline
from ai_engine.video_capture import Frame


def scenes(image):
    """Mốc N là số bản sao CGI được đặt vào ảnh, không là số người detector đã tìm đúng."""
    for count in (1, 3, 5, 10):
        cols = min(count, 5)
        rows = math.ceil(count / cols)
        canvas = np.full((rows * 320, cols * 320, 3), 230, np.uint8)
        tile = cv2.resize(image, (320, 320))
        for i in range(count):
            y, x = divmod(i, cols)
            canvas[y*320:(y+1)*320, x*320:(x+1)*320] = tile
        yield f"cgi_copies_{count}", count, canvas
    yield "empty", 0, np.full((640, 640, 3), 230, np.uint8)
    partial = cv2.resize(image, (640, 640))
    partial[320:, :] = 230
    yield "partial_occlusion", None, partial
    small = np.full((640, 640, 3), 230, np.uint8)
    small[280:360, 280:360] = cv2.resize(image, (80, 80))
    yield "small_person", None, small


def run(source, *, device="cpu", image_size=640):
    image = cv2.imdecode(np.fromfile(source, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("Không đọc được ảnh CGI cục bộ.")
    config = EngineConfig(detection_enabled=True, pose_enabled=True, image_size=image_size, device=device, num_poses=4)
    cases = []
    started = time.perf_counter()
    with AIPipeline(config) as pipeline:
        initialization_ms = (time.perf_counter() - started) * 1000
        metadata = dict(pipeline.detector.names)
        for index, (name, copies, frame) in enumerate(scenes(image)):
            result = pipeline.process_frame(Frame(frame, index, float(index))).result
            cases.append({"scenario": name, "cgi_copies_placed": copies, "frame_size": result.frame_size,
                          "frame_index": result.frame_index, "timestamp_s": result.timestamp,
                          "class_counts": dict(Counter(x.class_name for x in result.detections)),
                          "detections": [x.to_dict() for x in result.detections], "pose_count": len(result.pose_results),
                          "latency_ms": result.processing_time["total_ms"], "processing_fps": result.fps,
                          "pose_landmarks_persisted": False})
    return {"device": device, "image_size": image_size, "model": "yolo26n + pose_landmarker_lite",
            "num_poses_configured": 4, "model_initialization_ms": initialization_ms, "class_metadata": metadata,
            "cases": cases, "is_mock": False, "camera_opened": False,
            "limitations": ["Ghép lặp một ảnh CGI, không là cảnh phòng thi thật hoặc dataset độc lập.",
                            "N bản sao đặt vào ảnh không bảo đảm N detection/pose, không tính Precision/Recall/F1/mAP.",
                            "Chưa có fixture vật thể nhỏ/che khuất điện thoại, sách, laptop, backpack, bottle được gán nhãn."]}


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"): stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--device", choices=["cpu", "0"], default="cpu")
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.exists(): parser.error("Output phải là file mới; không ghi đè bằng chứng.")
    value = run(args.source, device=args.device, image_size=args.imgsz)
    with args.output.open("x", encoding="utf-8") as stream:
        json.dump(value, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.write("\n")
    print(json.dumps({"device": args.device, "cases": [{"scenario": c["scenario"], "counts": c["class_counts"],
                                                     "poses": c["pose_count"]} for c in value["cases"]]}, ensure_ascii=False, indent=2))


if __name__ == "__main__": main()
