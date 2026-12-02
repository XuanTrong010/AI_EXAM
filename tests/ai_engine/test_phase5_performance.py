from dataclasses import replace
import time
from types import SimpleNamespace
import numpy as np
import pytest
from ai_engine.performance import PerformanceMonitor
from ai_engine.config import EngineConfig
from ai_engine.live_capture import LatestCapture
from ai_engine.video_capture import Frame


def test_fast_monitor_matches_full_window_fps_and_reset():
    monitor=PerformanceMonitor(window=2)
    monitor.record({'total_ms':10},summarize=False)
    assert monitor.record({'total_ms':30},summarize=False)['processing_fps']==50
    assert monitor.record({'total_ms':50},summarize=False)['processing_fps']==25
    assert monitor.summary()['processing_fps']==25
    monitor.reset()
    assert monitor.record({'total_ms':20},summarize=False)['processing_fps']==50


def test_fp16_cpu_and_bad_warmup_fail():
    with pytest.raises(ValueError):EngineConfig(precision='fp16',device='cpu')
    with pytest.raises(ValueError):EngineConfig(warmup_frames=11)


def test_failed_warmup_releases_model_and_allows_reopen():
    from ai_engine.pipeline import AIPipeline
    closed=[]
    class Detector:
        def detect(self,*args): raise RuntimeError('warmup failure')
        def close(self):closed.append(True)
    pipeline=AIPipeline(EngineConfig(warmup_frames=1,pose_enabled=False),detector=Detector())
    with pytest.raises(RuntimeError,match='warmup failure'):pipeline.open()
    assert pipeline._resources is None and pipeline.detector is None and closed==[True]
    pipeline.close()


def test_latest_capture_queue_one_and_release_no_offline_sampling(monkeypatch):
    released=[]
    class Capture:
        def __init__(self,*a,**kw):pass
        def __enter__(self):self.i=0;return self
        def read(self):
            if self.i==100:return None
            frame=Frame(np.zeros((2,2,3),np.uint8),self.i,self.i/30)
            self.i+=1;return frame
        def __exit__(self,*a):released.append(True)
    monkeypatch.setattr('ai_engine.live_capture.VideoCapture',Capture)
    with LatestCapture(7,allow_webcam=True) as capture:
        assert capture.done.wait(2)
        frames=list(capture)
        assert capture.queue.maxsize==1 and len(frames)==1 and frames[0].frame_index==99 and capture.dropped==99
    assert released and not capture.thread.is_alive()
