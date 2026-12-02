import json
from types import SimpleNamespace

import numpy as np
import pytest

from ai_engine.config import EngineConfig
from ai_engine.detector import ObjectDetector
from ai_engine.detection_result import DetectionResult


def test_metadata_filter_bbox_clipping_and_json(image):
    box = SimpleNamespace(cls=np.array(7),conf=np.array(.9),xyxy=np.array([[-1,12,200,42]]))
    class Model:
        names = {7:"cell phone",42:"person"}
        calls = 0
        def predict(self,**kwargs):
            self.calls += 1
            assert kwargs["classes"] == [7]
            assert kwargs["save"] is False
            return [SimpleNamespace(boxes=[box],speed={"inference":1.2})]
    model = Model()
    with ObjectDetector(EngineConfig(classes=("cell phone","absent")),model=model) as detector:
        result = detector.detect(image,2,.2)[0]
        assert detector.unavailable_classes == ["absent"]
        assert result.bbox == (0.0,12.0,128.0,42.0)
        assert json.loads(result.to_json())["class_id"] == 7
        detector.detect(image,3,.3)
        assert model.calls == 2
    with pytest.raises(RuntimeError):
        detector.detect(image,4,.4)


def test_empty_and_missing_class_metadata(image):
    model = SimpleNamespace(names={0:"person"},predict=lambda **_: [])
    assert ObjectDetector(EngineConfig(classes=("person",)),model=model).detect(image,0,0) == []
    with pytest.raises(ValueError):
        ObjectDetector(EngineConfig(classes=("book",)),model=model)


def test_invalid_empty_frame(image):
    detector = ObjectDetector(EngineConfig(classes=("person",)),model=SimpleNamespace(names={0:"person"}))
    with pytest.raises(ValueError):
        detector.detect(np.zeros((0,0,3),dtype=np.uint8),0,0)


@pytest.mark.parametrize("confidence,bbox", [(float("nan"),(0,0,1,1)),(1.1,(0,0,1,1)),(.5,(2,0,1,1)),(.5,(-1,0,1,1))])
def test_invalid_detection_contract(confidence,bbox):
    with pytest.raises(ValueError):
        DetectionResult(0,"person",confidence,bbox,0,0)


def test_missing_weights_never_auto_download(tmp_path):
    with pytest.raises(FileNotFoundError):
        ObjectDetector(EngineConfig(model_path=tmp_path/"missing.pt"))


def test_download_manager_rejects_changed_local_weight(tmp_path):
    from ai_engine.download_models import download_models
    (tmp_path/"yolo26n.pt").write_bytes(b"untrusted contents")
    with pytest.raises(OSError,match="Checksum"):
        download_models(tmp_path,only="yolo")
