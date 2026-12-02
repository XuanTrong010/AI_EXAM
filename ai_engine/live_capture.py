"""Capture mới nhất cho camera, queue1; file offline không đi qua module này."""
from queue import Queue, Empty, Full
import threading
from .video_capture import VideoCapture


class LatestCapture:
    def __init__(self, source, **options):
        self.source, self.options = source, options
        self.queue = Queue(maxsize=1)
        self.stop = threading.Event()
        self.done = threading.Event()
        self.dropped = 0
        self.error = None
        self.thread = None

    def __enter__(self):
        def run():
            try:
                with VideoCapture(self.source, **self.options) as capture:
                    while not self.stop.is_set():
                        frame = capture.read()
                        if frame is None: break
                        try: self.queue.put_nowait(frame)
                        except Full:
                            try: self.queue.get_nowait(); self.dropped += 1
                            except Empty: pass
                            try: self.queue.put_nowait(frame)
                            except Full: self.dropped += 1
            except Exception as exc:
                self.error = exc
            finally:
                self.done.set()
        self.thread = threading.Thread(target=run, name="exam-guard-capture", daemon=True)
        self.thread.start()
        return self

    def __iter__(self):
        while not self.stop.is_set():
            try: yield self.queue.get(timeout=.1)
            except Empty:
                if self.done.is_set():
                    if self.error: raise self.error
                    return

    def __exit__(self, *args):
        self.stop.set()
        self.thread.join(15)
        if self.thread.is_alive():
            raise RuntimeError("Capture native chưa dừng; không xác nhận đã release.")
