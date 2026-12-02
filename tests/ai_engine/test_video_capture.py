from pathlib import Path

import cv2
import numpy as np
import pytest

from ai_engine.video_capture import VideoCapture


def test_unicode_image_resize_eof_and_release(tmp_path, image):
    path = tmp_path/"ảnh tổng hợp.png"
    cv2.imencode(".png",image)[1].tofile(path)
    capture = VideoCapture(path,resize_width=64)
    with capture:
        frame = capture.read()
        assert (frame.frame_index,frame.timestamp) == (0,0.0)
        assert frame.image.shape == (48,64,3)
        assert frame.original_size == (128,96)
        assert (capture.width,capture.height) == (128,96)
        assert capture.read() is None
    assert not capture._opened
    capture.close()
    with pytest.raises(RuntimeError):
        capture.read()


def test_video_frame_indices_timestamps_and_eof(tmp_path, image):
    path = tmp_path/"synthetic.avi"
    writer = cv2.VideoWriter(str(path),cv2.VideoWriter_fourcc(*"MJPG"),10,(128,96))
    assert writer.isOpened(), "Codec MJPG cần khả dụng để kiểm thử video thật"
    try:
        for _ in range(4):
            writer.write(image)
    finally:
        writer.release()
    with VideoCapture(path) as capture:
        frames = list(capture)
        assert capture.fps == pytest.approx(10)
    assert [f.frame_index for f in frames] == [0,1,2,3]
    assert [f.timestamp for f in frames] == pytest.approx([0,.1,.2,.3])


@pytest.mark.parametrize("source", [0,-1,True,[],None])
def test_no_implicit_webcam_or_invalid_source(source):
    with pytest.raises(ValueError):
        VideoCapture(source)


def test_missing_source_does_not_fallback_to_webcam(tmp_path):
    with pytest.raises(FileNotFoundError):
        VideoCapture(tmp_path/"missing.mp4").open()


def test_corrupt_image_releases_source(tmp_path):
    path = tmp_path/"bad.png"
    path.write_bytes(b"not an image")
    capture = VideoCapture(path)
    with pytest.raises(OSError):
        capture.open()
    assert not capture._opened


def test_video_fps_fallback_and_exception_cleanup(monkeypatch, image):
    class Camera:
        released = False
        def isOpened(self): return True
        def get(self, _): return 0
        def read(self): return True,image
        def release(self): self.released = True
    camera = Camera()
    monkeypatch.setattr(cv2,"VideoCapture",lambda _:camera)
    with pytest.raises(RuntimeError):
        with VideoCapture(0,allow_webcam=True,fallback_fps=25) as capture:
            assert capture.fps_is_estimated and capture.fps == 25
            assert capture.read().timestamp >= 0
            raise RuntimeError("stop")
    assert camera.released


def test_unopened_camera_release(monkeypatch):
    class Camera:
        released = False
        def isOpened(self): return False
        def release(self): self.released = True
    camera = Camera()
    monkeypatch.setattr(cv2,"VideoCapture",lambda _:camera)
    with pytest.raises(OSError):
        VideoCapture(0,allow_webcam=True).open()
    assert camera.released
