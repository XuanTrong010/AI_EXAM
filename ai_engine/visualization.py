"""Overlay các quan sát trung lập; không đổi frame gốc hoặc tạo nhãn đánh giá người."""

import cv2
import numpy as np

from .config import EngineConfig
from .utils import validate_frame

BODY_CONNECTIONS = ((11,12),(11,13),(13,15),(12,14),(14,16),(11,23),(12,24),(23,24),
                    (23,25),(25,27),(24,26),(26,28),(27,29),(29,31),(28,30),(30,32))


def draw_overlay(frame: np.ndarray, detections, poses, *, config: EngineConfig, metrics: dict | None = None) -> np.ndarray:
    validate_frame(frame)
    output = frame.copy()
    height, width = output.shape[:2]
    for detection in detections:
        x1, y1, x2, y2 = (int(round(v)) for v in detection.bbox)
        if config.draw_boxes:
            cv2.rectangle(output, (x1,y1), (x2,y2), (80,210,80), 2)
        label = detection.class_name if config.draw_labels else ""
        if config.draw_confidence:
            label = (label + f" {detection.confidence:.2f}").strip()
        if label:
            label_y = min(height-4,y1+70) if config.draw_metrics and metrics is not None and y1 < 60 else max(14,y1-6)
            cv2.putText(output, label, (max(0,x1), label_y), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (40,160,40), 1, cv2.LINE_AA)
    if config.draw_pose:
        for pose in poses:
            points = {p.index: p for p in pose.landmarks if p.index >= 11 and 0 <= p.x <= 1 and 0 <= p.y <= 1
                      and (p.visibility is None or p.visibility >= config.visibility_threshold)
                      and (p.presence is None or p.presence >= config.visibility_threshold)}
            pixels = {i:(min(width-1,round(p.x*width)),min(height-1,round(p.y*height))) for i,p in points.items()}
            for a,b in BODY_CONNECTIONS:
                if a in pixels and b in pixels:
                    cv2.line(output, pixels[a], pixels[b], (220,140,40), 2)
            for position in pixels.values():
                cv2.circle(output, position, 3, (40,180,250), -1)
    if config.draw_metrics and metrics is not None:
        model_label = config.model_label or " / ".join(str(path.name) for enabled,path in ((config.detection_enabled,config.model_path),(config.pose_enabled,config.pose_model_path)) if enabled) or "Capture only"
        values = [f"Frame {metrics.get('frame_index',0)}"]
        if config.draw_fps:
            values.append(f"FPS {metrics.get('fps',0):.1f}")
        if config.draw_latency:
            values.append(f"latency {metrics.get('latency_ms',0):.1f} ms")
        lines = [model_label, " | ".join(values)]
        cv2.rectangle(output,(0,0),(width-1,min(height-1,52)),(25,25,25),-1)
        for index, line in enumerate(lines):
            cv2.putText(output, line, (8,20+index*22), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (240,240,240), 1, cv2.LINE_AA)
    return output
