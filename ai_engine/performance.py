"""Thống kê thời gian thực tế theo frame, không trộn FPS nguồn với FPS xử lý."""

from collections import deque
from statistics import mean
import math

import numpy as np


class PerformanceMonitor:
    def __init__(self, window: int = 120):
        if window < 1:
            raise ValueError("window phải dương.")
        self.window = window
        self.reset()
        try:
            import psutil
            self._process = psutil.Process()
            self._process.cpu_percent()
        except ImportError:
            self._process = None

    def reset(self) -> None:
        self.processed_frames = 0
        self.total_processing_ms = 0.0
        self._recent = deque(maxlen=self.window)
        self._recent_total_ms = 0.0

    def record(self, stages: dict[str, float], *, summarize: bool = True) -> dict:
        if "total_ms" not in stages or any(not math.isfinite(v) or v < 0 for v in stages.values()):
            raise ValueError("Thời gian cần total_ms và mọi giá trị không âm, hữu hạn.")
        self.processed_frames += 1
        self.total_processing_ms += stages["total_ms"]
        if len(self._recent) == self.window:
            self._recent_total_ms -= self._recent[0]["total_ms"]
        self._recent.append(dict(stages))
        self._recent_total_ms += stages["total_ms"]
        if summarize:
            return self.summary()
        return {"processed_frames": self.processed_frames,
                "processing_fps": 1000 * len(self._recent) / self._recent_total_ms if self._recent_total_ms > 0 else 0.0}

    def summary(self) -> dict:
        times = [row["total_ms"] for row in self._recent]
        total = sum(times)
        return {
            "processed_frames": self.processed_frames,
            "processing_fps": 1000 * len(times) / total if total > 0 else 0.0,
            "mean_latency_ms": mean(times) if times else 0.0,
            "p50_latency_ms": float(np.percentile(times, 50)) if times else 0.0,
            "p95_latency_ms": float(np.percentile(times, 95)) if times else 0.0,
            "stage_mean_ms": {key: mean(row.get(key, 0.0) for row in self._recent) for key in sorted({key for row in self._recent for key in row})},
        }

    def resources(self, device: str = "cpu") -> dict:
        values = {}
        if self._process is not None:
            values.update(process_cpu_percent=self._process.cpu_percent(), process_ram_mb=self._process.memory_info().rss / 2**20)
        if device != "cpu":
            import torch
            if torch.cuda.is_available():
                index = int(device.removeprefix("cuda:"))
                values["torch_allocated_vram_mb"] = torch.cuda.memory_allocated(index) / 2**20
                values["torch_reserved_vram_mb"] = torch.cuda.memory_reserved(index) / 2**20
        return values
