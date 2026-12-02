"""Tiện ích nghiên cứu offline cho notebook; không import Backend hoặc mở camera."""

from collections import Counter
from contextlib import closing
from datetime import datetime, timezone
from importlib import metadata
import json
from pathlib import Path, PureWindowsPath
import random
import zipfile
from time import perf_counter
from uuid import uuid4

import cv2
import numpy as np

from .action_baseline import classify_sequence
from .dataset import ACTION_LABELS, DatasetManifest
from .metrics import Box, classification_metrics, detection_metrics


def relative_file(root: Path, value: str, *, must_exist: bool = True) -> Path:
    """Giới hạn input trong thư mục chỉ định, dùng được trên Windows và Linux."""
    if not value or PureWindowsPath(value).drive or ':' in value or Path(value).is_absolute():
        raise ValueError('Cần đường dẫn tương đối, không URL/ổ đĩa Windows.')
    if '..' in value.replace('\\', '/').split('/'):
        raise ValueError('Không cho phép path traversal.')
    root = root.resolve()
    path = (root / value).resolve()
    if not path.is_relative_to(root) or (must_exist and not path.is_file()):
        raise ValueError('Input không tồn tại hoặc ra ngoài root.')
    return path


def write_json(path: Path, value: dict) -> Path:
    """Tạo artifact mới, từ chối ghi đè; không tự lấy media hoặc biến môi trường."""
    with path.open('x', encoding='utf-8') as stream:
        json.dump(value, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.write('\n')
    return path


def new_run(root: Path) -> Path:
    name = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ') + '-' + uuid4().hex[:8]
    path = root / name
    path.mkdir(parents=True, exist_ok=False)
    return path


def environment_report() -> dict:
    """Chỉ phiên bản/hardware tổng hợp, không hostname, URL pip hoặc token."""
    import platform
    import torch
    versions = {}
    for name in ('torch', 'torchvision', 'ultralytics', 'mediapipe', 'opencv-python', 'numpy',
                 'pydantic', 'onnx', 'onnxruntime', 'psutil'):
        try:
            versions[name] = metadata.version(name)
        except metadata.PackageNotFoundError:
            versions[name] = None
    return {'timestamp': datetime.now(timezone.utc).isoformat(), 'python': platform.python_version(),
            'platform': platform.system(), 'versions': versions, 'cuda_runtime': torch.version.cuda,
            'gpu_available': torch.cuda.is_available(),
            'gpu_name': torch.cuda.get_device_name(0) if torch.cuda.is_available() else None}


def create_simulated_video(path: Path, *, frames: int = 60, fps: int = 15) -> Path:
    """Tạo hình học diễn hoạt, không hình người thật và không tự tạo ground truth."""
    if path.exists() or not 1 <= frames <= 300 or not 1 <= fps <= 60:
        raise ValueError('Cần output mới, frames1..300 và fps1..60.')
    path.parent.mkdir(parents=True, exist_ok=True)
    writer = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*'MJPG'), fps, (320, 320))
    if not writer.isOpened():
        writer.release()
        raise OSError('Codec MJPG không khả dụng; cung cấp video mô phỏng tương thích.')
    try:
        for index in range(frames):
            image = np.full((320, 320, 3), 240, np.uint8)
            x = 100 + index % 80
            cv2.circle(image, (x, 70), 22, (80, 100, 120), -1)
            cv2.rectangle(image, (x-25, 95), (x+25, 200), (100, 140, 180), -1)
            cv2.line(image, (x-20, 110), (x-55, 100-index % 30), (60, 70, 80), 12)
            cv2.line(image, (x+20, 110), (x+50, 165), (60, 70, 80), 12)
            cv2.line(image, (x-15, 200), (x-25, 275), (60, 70, 80), 15)
            cv2.line(image, (x+15, 200), (x+25, 275), (60, 70, 80), 15)
            writer.write(image)
    finally:
        writer.release()
    return path


def process_video(source: Path, config, *, max_frames: int = 300) -> dict:
    """Tái dùng AIPipeline, chỉ trả tổng hợp; không lưu ảnh, box hoặc pose."""
    from ai_engine.pipeline import AIPipeline
    if not isinstance(source, Path) or not source.is_file() or not 1 <= max_frames <= 10000:
        raise ValueError('Chỉ nhận file video có sẵn và giới hạn frame hợp lệ.')
    counts, count = Counter(), 0
    started = perf_counter()
    with AIPipeline(config) as pipeline:
        with closing(pipeline.run(source, allow_webcam=False)) as stream:
            for output in stream:
                counts.update(item.class_name for item in output.result.detections)
                count += 1
                if count >= max_frames:
                    break
        summary = pipeline.performance.summary()
    return {'processed_frames': count, 'class_detection_counts': dict(counts),
            'pipeline': summary, 'wall_s_including_model_load': perf_counter()-started,
            'media_saved': False, 'accuracy': None,
            'limitations': ['Số detection không phải số vật thể duy nhất hoặc ground truth.',
                            'Không phải FPS camera hoặc sensor-to-display latency.']}


def offline_action_summary(source: Path, pose_model: Path, *, window: int = 15, max_frames: int = 300) -> dict:
    """Prototype luật trên cửa sổ; không track người, không lưu feature ra disk."""
    from ai_engine.config import EngineConfig
    from ai_engine.pipeline import AIPipeline
    if not isinstance(source, Path) or not source.is_file() or not 3 <= window <= 300 or not 1 <= max_frames <= 10000:
        raise ValueError('Cần video cục bộ và window/frame limit hợp lệ.')
    config = EngineConfig(detection_enabled=False, pose_enabled=True, pose_model_path=pose_model,
                          num_poses=2, image_size=320, resize_width=320, live_latest=False)
    labels, batch, count = Counter(), [], 0
    with AIPipeline(config) as pipeline:
        with closing(pipeline.run(source, allow_webcam=False)) as stream:
            for output in stream:
                poses = output.result.pose_results
                points = {p.index: (p.x, p.y, p.visibility or 0.0) for p in poses[0].landmarks} if len(poses)==1 else {}
                batch.append(points)
                count += 1
                if len(batch) == window:
                    labels[classify_sequence(batch)['label']] += 1
                    batch.clear()
                if count >= max_frames:
                    break
    return {'method': 'geometry_prototype_untrained', 'processed_frames': count,
            'window_label_counts': dict(labels), 'discarded_tail_frames': len(batch),
            'trained_model': False, 'accuracy': None, 'research_only': True,
            'limitations': ['Không có tracking/identity; nhiều pose hoặc thiếu pose được abstain.',
                            'Chưa được kiểm chứng bằng dataset gán nhãn; không đưa vào live monitoring.']}


def validated_manifest(path: Path, root: Path, *, no_personal_data_confirmed: bool) -> DatasetManifest:
    """Quyền sử dụng chưa đủ cho cloud: yêu cầu riêng xác nhận không dữ liệu cá nhân."""
    if not no_personal_data_confirmed:
        raise ValueError('Chưa xác nhận dữ liệu không cá nhân và được phép dùng trên cloud.')
    if path.stat().st_size > 50 * 1024 * 1024:
        raise ValueError('Manifest vượt50MiB.')
    return DatasetManifest.model_validate_json(path.read_text(encoding='utf-8')).validate_files(root)


def make_pose_gru(class_count: int, hidden_size: int = 32):
    """Baseline nhỏ cho feature6khớp×xy; không phải model đang dùng trong Backend."""
    import torch
    from torch import nn
    if class_count < 2 or not 4 <= hidden_size <= 128:
        raise ValueError('Cần ít nhất2lớp và hidden_size4..128.')

    class PoseGRU(nn.Module):
        def __init__(self):
            super().__init__()
            self.gru = nn.GRU(12, hidden_size, batch_first=True)
            self.head = nn.Linear(hidden_size, class_count)

        def forward(self, values, lengths):
            packed = nn.utils.rnn.pack_padded_sequence(values, lengths.cpu(), batch_first=True, enforce_sorted=False)
            _, hidden = self.gru(packed)
            return self.head(hidden[-1])

    return PoseGRU()


def train_pose_gru(manifest_path: Path, dataset_root: Path, output_root: Path, *,
                   no_personal_data_confirmed: bool, epochs: int = 10, seed: int = 42,
                   device: str = 'cpu', hidden_size: int = 32, abstain_threshold: float = .6) -> dict:
    """Fit train, chọn best bằng validation, đánh giá test sau cùng; NPZ không pickle."""
    import torch
    from torch import nn
    manifest = validated_manifest(manifest_path, dataset_root, no_personal_data_confirmed=no_personal_data_confirmed)
    if manifest.task != 'action' or not 1 <= epochs <= 50 or not 0 <= seed <= 2**31-1 or not 0 <= abstain_threshold <= 1:
        raise ValueError('Cần dataset action và tham số training hợp lệ.')
    if len(manifest.samples) > 10000:
        raise ValueError('Baseline giới hạn10000sequence; chia protocol khác nếu dữ liệu lớn hơn.')
    if device != 'cpu' and (device != 'cuda:0' or not torch.cuda.is_available()):
        raise ValueError('Thiết bị yêu cầu không khả dụng.')
    splits = {name: [s for s in manifest.samples if s.split == name] for name in ('train', 'validation', 'test')}
    classes = sorted({s.label for s in splits['train']})
    if len(classes)<2 or any(len(rows)<2 for rows in splits.values()):
        raise ValueError('Cần≥2lớp train và≥2sequence ở mỗi split độc lập.')
    train_counts = Counter(s.label for s in splits['train'])
    if any(v<2 for v in train_counts.values()) or any(s.label not in classes for rows in splits.values() for s in rows):
        raise ValueError('Mỗi lớp train cần≥2sequence; validation/test không được có lớp chưa học.')
    labels = classes + ([] if 'unknown' in classes else ['unknown'])
    sequences = {}
    for sample in manifest.samples:
        path = relative_file(dataset_root, sample.file)
        if path.suffix.lower() != '.npz' or path.stat().st_size > 2*1024*1024:
            raise ValueError('Mỗi mẫu cần NPZ feature≤2MiB, không nhận video/ảnh/pickle.')
        with zipfile.ZipFile(path) as archive:
            entries = archive.infolist()
            if len(entries)!=1 or entries[0].filename!='features.npy' or entries[0].file_size>2*1024*1024:
                raise ValueError('NPZ chỉ được chứa features.npy≤2MiB sau giải nén.')
            with archive.open('features.npy') as member:
                version = np.lib.format.read_magic(member)
                if version not in {(1,0),(2,0)}:
                    raise ValueError('Chỉ nhận NPYv1/v2 chứa feature số học.')
                reader = np.lib.format.read_array_header_1_0 if version==(1,0) else np.lib.format.read_array_header_2_0
                shape, _, dtype = reader(member)
                if len(shape)!=2 or not 3<=shape[0]<=300 or shape[1]!=12 or dtype.kind!='f' or dtype.itemsize not in {4,8}:
                    raise ValueError('Header NPZ không đúng feature[T,12] float32/64, T3..300.')
        with np.load(path, allow_pickle=False) as item:
            values = item['features']
            if values.ndim!=2 or values.shape[1]!=12 or not 3<=len(values)<=300 or values.dtype.kind!='f':
                raise ValueError('features cần float32/64[T,12], T3..300.')
            if not np.isfinite(values).all() or np.abs(values).max()>100:
                raise ValueError('Feature phải hữu hạn và đã chuẩn hóa hình học.')
            sequences[sample.sample_id] = values.astype(np.float32)
    # Chỉ train đóng góp vào normalization; không nhìn validation/test để fit scaler.
    train_values = np.concatenate([sequences[s.sample_id] for s in splits['train']])
    center = train_values.mean(axis=0)
    scale = np.maximum(train_values.std(axis=0), 1e-6)
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
    model = make_pose_gru(len(classes), hidden_size).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=.001)
    criterion = nn.CrossEntropyLoss()
    rng = random.Random(seed)

    def batch(rows):
        tensors = [torch.from_numpy((sequences[s.sample_id]-center)/scale) for s in rows]
        values = nn.utils.rnn.pad_sequence(tensors, batch_first=True).to(device)
        lengths = torch.tensor([len(v) for v in tensors])
        targets = torch.tensor([classes.index(s.label) for s in rows], device=device)
        return values, lengths, targets

    def validation_loss():
        model.eval()
        losses, sizes = [], []
        with torch.inference_mode():
            for start in range(0, len(splits['validation']), 32):
                rows = splits['validation'][start:start+32]
                values, lengths, target = batch(rows)
                losses.append(criterion(model(values, lengths), target).item()*len(rows))
                sizes.append(len(rows))
        return sum(losses)/sum(sizes)

    best_loss, best, history = float('inf'), None, []
    started = perf_counter()
    for epoch in range(epochs):
        model.train()
        order = list(splits['train'])
        rng.shuffle(order)
        losses = []
        for start in range(0, len(order), 32):
            rows = order[start:start+32]
            values, lengths, target = batch(rows)
            optimizer.zero_grad(set_to_none=True)
            loss = criterion(model(values, lengths), target)
            loss.backward()
            optimizer.step()
            losses.append(loss.item()*len(rows))
        valid_loss = validation_loss()
        history.append({'epoch': epoch+1, 'train_loss': sum(losses)/len(order), 'validation_loss': valid_loss})
        if valid_loss < best_loss:
            best_loss = valid_loss
            best = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}
    model.load_state_dict(best)
    model.eval()
    predictions = []
    with torch.inference_mode():
        for start in range(0, len(splits['test']), 32):
            rows = splits['test'][start:start+32]
            values, lengths, _ = batch(rows)
            confidence, indices = model(values, lengths).softmax(-1).max(-1)
            predictions.extend(classes[i] if score>=abstain_threshold else 'unknown'
                               for i,score in zip(indices.cpu().tolist(), confidence.cpu().tolist()))
    truth = [s.label for s in splits['test']]
    result = {'status': 'completed', 'method': 'pose_gru_baseline', 'data_kind': manifest.origin,
              'dataset_version': manifest.version, 'seed': seed, 'device': device,
              'config': {'epochs': epochs, 'hidden_size': hidden_size, 'abstain_threshold': abstain_threshold},
              'split_counts': {k:len(v) for k,v in splits.items()}, 'history': history,
              'training_and_evaluation_s': perf_counter()-started,
              'metrics': classification_metrics(truth, predictions, labels),
              'limitations': ['Baseline offline; không đưa vào phiên giám sát hoặc kết luận cá nhân.',
                              'Ngưỡng abstain là cấu hình trước test; không bảo đảm tái lập bitwise trên GPU.',
                              'Validator không thay thế kiểm chất lượng nhãn hoặc độ đại diện dataset.']}
    destination = new_run(output_root)
    torch.save({'architecture':'pose_gru_v1','input_size':12,'hidden_size':hidden_size,'classes':classes,
                'state_dict':best,'center':torch.from_numpy(center),'scale':torch.from_numpy(scale),
                'dataset_version':manifest.version,'seed':seed,'abstain_threshold':abstain_threshold}, destination/'pose_gru.pt')
    write_json(destination/'action_evaluation.json', result)
    return {'directory': destination, 'report': result}


def evaluate_yolo_dataset(payload_path: Path, dataset_root: Path, model_path: Path, *,
                          no_personal_data_confirmed: bool, device: str = 'cpu') -> dict:
    """Suy luận test images có bbox truth; chỉ xuất aggregate AP101, không raw predictions."""
    from ai_engine.config import EngineConfig, RESEARCH_CLASSES
    from ai_engine.detector import ObjectDetector
    from ai_engine.video_capture import VideoCapture
    if not no_personal_data_confirmed or payload_path.stat().st_size>50*1024*1024:
        raise ValueError('Cần xác nhận không dữ liệu cá nhân và payload≤50MiB.')
    payload = json.loads(payload_path.read_text(encoding='utf-8'))
    manifest = DatasetManifest.model_validate(payload['dataset']).validate_files(dataset_root)
    labels = payload['labels']
    if manifest.task!='detection' or not labels or not set(labels)<=set(RESEARCH_CLASSES):
        raise ValueError('Cần detection manifest và các lớp vật thể được hỗ trợ.')
    test = [s for s in manifest.samples if s.split=='test']
    if not test or len(test)>10000:
        raise ValueError('Cần1..10000test images độc lập.')
    truth = [Box.model_validate(item) for item in payload['truth']]
    predictions = []
    config = EngineConfig(model_path=model_path, pose_enabled=False, device=device, classes=tuple(labels), image_size=320)
    with ObjectDetector(config) as detector:
        for sample in test:
            path = relative_file(dataset_root, sample.file)
            if path.suffix.lower() not in VideoCapture.IMAGE_SUFFIXES:
                raise ValueError('Detection evaluation nhận ảnh đã gán bbox, không video không có frame annotations.')
            with VideoCapture(path, allow_webcam=False) as capture:
                frame = capture.read()
            height,width = frame.image.shape[:2]
            for item in detector.detect(frame.image,0,0):
                a,b,c,d = item.bbox
                predictions.append(Box(sample_id=sample.sample_id,label=item.class_name,
                    xyxy=(a/width,b/height,c/width,d/height),score=item.confidence))
    return {'status':'completed','data_kind':manifest.origin,'dataset_version':manifest.version,
            'model':'pretrained_yolo26n','device':device,'confidence_threshold':.25,'image_size':320,
            'metrics':detection_metrics(truth,predictions,[s.sample_id for s in test],labels),
            'limitations':['Ground truth đầy đủ, kể cả ảnh âm, phải do người chuẩn bị xác minh.',
                           'Protocol AP101_box_no_crowd_v1 không phải COCOeval đầy đủ.']}
