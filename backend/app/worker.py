"""Một producer thread AI và queue hữu hạn; không gọi inference trên event loop."""

import asyncio
from contextlib import closing
from dataclasses import dataclass
import logging
import math
from queue import Queue, Full, Empty
import threading
import time

from .ai_adapter import AdapterOutput
from .preview import PreviewFrame

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class FramePacket:
    frame_index: int
    offset_ms: int
    fps: float
    latency_ms: float
    inference_ms: float
    processed_frames: int
    processing_time: dict
    class_counts: dict
    class_confidences: dict
    detections: list
    worker_processing_ms: float
    is_mock: bool
    sampling: dict
    frame_size: tuple[int, int] = (0, 0)
    preview: PreviewFrame | None = None


def convert_result(result, processed_frames, elapsed_ms, is_mock, sampling=None, preview=None):
    """Chỉ metadata cần thiết đi qua queue; không mang ảnh hoặc landmark cá nhân."""
    counts, confidence_lists, detections = {}, {}, []
    width, height = result.frame_size
    if min(width, height) <= 0 or not math.isfinite(result.timestamp) or result.timestamp < 0:
        raise ValueError("Kết quả AI không hợp lệ.")
    for item in result.detections:
        name = item.class_name
        if name not in {"person", "cell phone", "book", "laptop", "backpack", "bottle"}:
            continue
        counts[name] = counts.get(name, 0) + 1
        confidence_lists.setdefault(name, []).append(item.confidence)
        x1, y1, x2, y2 = item.bbox
        detections.append({"id": f"frame-{result.frame_index}-{len(detections)}", "label": name, "displayLabel": name,
                           "confidence": item.confidence, "x": max(0, min(1, x1 / width)), "y": max(0, min(1, y1 / height)),
                           "width": max(0, min(1, (x2 - x1) / width)), "height": max(0, min(1, (y2 - y1) / height)),
                           "category": "person" if name == "person" else "device" if name in {"cell phone", "laptop"} else "object"})
    times = dict(result.processing_time)
    latency = float(times["total_ms"])
    inference = float(times.get("yolo_inference_ms", times.get("detection_ms", 0))) + float(times.get("pose_ms", 0))
    if any(not math.isfinite(value) or value < 0 for value in [result.fps, latency, inference, elapsed_ms, *times.values()]):
        raise ValueError("Chỉ số AI không hữu hạn hoặc âm.")
    return FramePacket(result.frame_index, round(result.timestamp * 1000), result.fps, latency, inference,
                       processed_frames, times, counts, {name: sum(values) / len(values) for name, values in confidence_lists.items()},
                       detections, elapsed_ms, is_mock, sampling or {"frame_step": 1, "intentional_skipped_frames": 0, "unexpected_index_gaps": 0},
                       result.frame_size, preview)


class WorkerManager:
    def __init__(self, config, adapter_factory):
        self.config, self.adapter_factory = config, adapter_factory
        self.lock = threading.RLock()
        self.queue = Queue(maxsize=config.worker_queue_size)
        self.active_id = None
        self.thread = None
        self.stop_event = threading.Event()
        self.finished = threading.Event()
        self.finished.set()
        self.shutdown = False
        self.max_queue_depth = 0
        self.preview_store = None

    def _offer(self, session_id, kind, data):
        while not self.shutdown:
            try:
                self.queue.put((session_id, kind, data, time.perf_counter()), timeout=0.1)
                self.max_queue_depth = max(self.max_queue_depth, self.queue.qsize())
                return True
            except Full:
                if self.stop_event.is_set() and kind == "frame":
                    return False
        return False

    def launch(self, session_id, source, processing):
        # Caller giữ lock trong transaction chuyển created→starting.
        self.active_id = session_id
        self.stop_event = threading.Event()
        self.finished.clear()

        def produce():
            processed = 0
            last_index = last_timestamp = None
            skipped = gaps = 0
            try:
                adapter = self.adapter_factory()
                with closing(adapter.results(source, processing, self.stop_event)) as results:
                    while not self.stop_event.is_set():
                        started = time.perf_counter()
                        try:
                            result = next(results)
                        except StopIteration:
                            break
                        elapsed = (time.perf_counter() - started) * 1000
                        if result is None:
                            self._offer(session_id, "ready", {"is_mock": adapter.is_mock})
                        else:
                            preview = result.preview if isinstance(result, AdapterOutput) else None
                            result = result.result if isinstance(result, AdapterOutput) else result
                            if last_index is not None:
                                delta = result.frame_index - last_index
                                if delta <= 0 or result.timestamp <= last_timestamp:
                                    raise ValueError("Index và timestamp AI phải tăng trong một nguồn.")
                                skipped += min(delta - 1, processing.frame_step - 1)
                                gaps += max(0, delta - processing.frame_step)
                            else:
                                gaps += result.frame_index
                            last_index, last_timestamp = result.frame_index, result.timestamp
                            processed += 1
                            sampling={"frame_step":processing.frame_step,"intentional_skipped_frames":skipped,"unexpected_index_gaps":gaps}
                            if getattr(result,'capture_policy','sequential')=='latest':
                                dropped=result.capture_dropped_frames
                                sampling.update(live_capture_dropped_frames=dropped,unexpected_index_gaps=max(0,gaps-dropped))
                            packet = convert_result(result, processed, elapsed, adapter.is_mock,sampling,preview)
                            if not self._offer(session_id, "frame", packet):
                                break
                self._offer(session_id, "done", {"reason": "user" if self.stop_event.is_set() else "eof", "processed_frames": processed})
            except Exception as exc:
                # Không ghi nguồn, notes, traceback hoặc dữ liệu người dùng vào log.
                logger.error("Worker AI thất bại (%s).", type(exc).__name__)
                self._offer(session_id, "failed", {"reason": "ai_error", "processed_frames": processed})

        self.thread = threading.Thread(target=produce, name="exam-guard-ai", daemon=True)
        try:
            self.thread.start()
        except Exception:
            self.active_id = None
            self.finished.set()
            raise

    async def consume(self, services, hub):
        last_metrics_sent = {}
        failed_sessions = set()
        while not self.shutdown:
            if self.preview_store is not None:
                self.preview_store.expire()
            try:
                item = await asyncio.to_thread(self.queue.get, True, 0.1)
            except Empty:
                continue
            session_id, kind, data, queued_at = item
            try:
                if session_id in failed_sessions:
                    if kind == "frame":
                        continue
                    if kind == "done":
                        kind, data = "failed", {**data, "reason": "metadata_error"}
                messages = await asyncio.to_thread(services.consume_worker_item, session_id, kind, data, queued_at)
                for message_type, payload in messages:
                    now = time.perf_counter()
                    key = (session_id, message_type)
                    if message_type in {"metrics.tick", "frame.available"} and now - last_metrics_sent.get(key, -float("inf")) < self.config.ws_interval_s:
                        continue
                    if message_type in {"metrics.tick", "frame.available"}:
                        last_metrics_sent[key] = now
                    hub.publish(session_id, message_type, payload)
            except Exception as exc:
                logger.error("Không tiếp nhận được metadata (%s).", type(exc).__name__)
                failed_sessions.add(session_id)
                self.stop_event.set()
                try:
                    await asyncio.to_thread(services.fail_session, session_id)
                except Exception as persistence_error:
                    # Consumer tiếp tục rút queue/đóng worker ngay cả khi DB đang lỗi.
                    logger.error("Không ghi được trạng thái lỗi (%s).", type(persistence_error).__name__)
                hub.publish(session_id, "error", {"code": "METADATA_PROCESSING_FAILED", "message": "Không xử lý được metadata phiên."})
            finally:
                self.queue.task_done()
                if kind in {"done", "failed"}:
                    failed_sessions.discard(session_id)
                    last_metrics_sent.pop((session_id, "metrics.tick"), None)
                    last_metrics_sent.pop((session_id, "frame.available"), None)
                    def release_claim():
                        with self.lock:
                            self.active_id = None
                            self.finished.set()
                    await asyncio.to_thread(release_claim)

    def request_stop(self):
        self.stop_event.set()

    async def close(self):
        self.request_stop()
        if self.thread is not None:
            await asyncio.to_thread(self.thread.join, self.config.shutdown_timeout_s)
            if self.thread.is_alive():
                raise RuntimeError("Native inference chưa dừng; không xác nhận đã giải phóng worker.")
            await asyncio.to_thread(self.finished.wait, self.config.shutdown_timeout_s)
            if not self.finished.is_set():
                raise RuntimeError("Consumer chưa hoàn tất transaction cuối.")
        self.shutdown = True
