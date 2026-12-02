"""CLI Python độc lập; headless mặc định, webcam chỉ mở qua --webcam."""

import argparse
from contextlib import closing
import json
import logging
from pathlib import Path
import sys

import cv2

from .config import EngineConfig, MODEL_DIR
from .pipeline import AIPipeline


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="AI Exam Guard: quan sát nguồn cục bộ, không đánh giá gian lận.")
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--image", type=Path, help="Ảnh cục bộ")
    source.add_argument("--video", type=Path, help="Video cục bộ")
    source.add_argument("--webcam", type=int, help="Chủ động bật webcam theo chỉ số")
    parser.add_argument("--mode", choices=("yolo","pose","combined","none"), default="yolo")
    parser.add_argument("--model", type=Path, default=MODEL_DIR/"yolo26n.pt")
    parser.add_argument("--pose-model", type=Path, default=MODEL_DIR/"pose_landmarker_lite.task")
    parser.add_argument("--device", default="cpu", help="cpu, 0 hoặc cuda:0 cho YOLO; pose dùng CPU")
    parser.add_argument("--confidence", type=float, default=0.25)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--resize-width", type=int)
    parser.add_argument("--frame-step", type=int, default=1)
    parser.add_argument("--max-frames", type=int, default=0, help="0: toàn nguồn")
    parser.add_argument("--show", action="store_true", help="Mở cửa sổ OpenCV, q/Esc để dừng")
    parser.add_argument("--no-boxes", action="store_true")
    parser.add_argument("--no-labels", action="store_true")
    parser.add_argument("--no-confidence", action="store_true")
    parser.add_argument("--no-skeleton", action="store_true")
    parser.add_argument("--no-metrics", action="store_true")
    parser.add_argument("--jsonl", type=Path, help="Chủ động xuất metadata JSONL; từ chối ghi đè")
    return parser


def main(argv=None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    logging.basicConfig(level=logging.INFO, stream=sys.stderr)
    if args.max_frames < 0 or args.frame_step < 1:
        parser.error("max-frames không âm; frame-step phải dương.")
    source = args.webcam if args.webcam is not None else args.image or args.video
    sink = None
    try:
        config = EngineConfig(detection_enabled=args.mode in ("yolo","combined"), pose_enabled=args.mode in ("pose","combined"),
                              model_path=args.model, pose_model_path=args.pose_model, device=args.device, confidence=args.confidence,
                              image_size=args.imgsz, resize_width=args.resize_width, visualize=args.show,
                              draw_boxes=not args.no_boxes, draw_labels=not args.no_labels, draw_confidence=not args.no_confidence,
                              draw_pose=not args.no_skeleton, draw_metrics=not args.no_metrics)
        if args.jsonl:
            sink = args.jsonl.open("x", encoding="utf-8")
        with AIPipeline(config) as pipeline:
            with closing(pipeline.run(source, allow_webcam=args.webcam is not None, frame_step=args.frame_step)) as outputs:
                for index, output in enumerate(outputs,1):
                    if sink:
                        sink.write(output.result.to_json()+"\n")
                    if args.show:
                        cv2.imshow("AI Exam Guard - observations", output.image)
                        if cv2.waitKey(0 if args.image else 1) & 0xFF in (ord("q"),27):
                            break
                    if args.max_frames and index >= args.max_frames:
                        break
            print(json.dumps(pipeline.performance.summary(), ensure_ascii=False, allow_nan=False))
        return 0
    except KeyboardInterrupt:
        logging.info("Đã dừng theo yêu cầu.")
        return 130
    except (ValueError, OSError, RuntimeError) as exc:
        logging.error("Không xử lý được nguồn: %s", exc)
        return 1
    finally:
        if sink is not None:
            sink.close()
        if args.show:
            cv2.destroyAllWindows()


if __name__ == "__main__":
    raise SystemExit(main())
