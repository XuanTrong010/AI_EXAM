# AI Engine — Phase 1

Pipeline Python độc lập: nguồn cục bộ → YOLO/MediaPipe → thống kê theo thời gian → JSON → overlay tùy chọn.
Không đánh giá ý định, danh tính, cảm xúc hoặc sự trung thực. Chỉ dùng dữ liệu mô phỏng/có đồng ý.
Không tự ghi video, mở webcam, tải trọng số hoặc gửi dữ liệu ra ngoài khi inference.

## Môi trường

Python 3.11 x64. Bộ được chọn: PyTorch 2.7.1, TorchVision 0.22.1, Ultralytics 8.4.223,
MediaPipe 0.10.31, OpenCV 4.11.0.86 và NumPy 2.2.6. MediaPipe 0.10.31 không kéo gói
OpenCV thứ hai, nên chỉ có `opencv-python` cung cấp `cv2`.
Môi trường riêng `.venv` nằm ở worktree `feature/ai-engine`, không dùng chung với Frontend.

Máy mới, cài bản CPU:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install torch==2.7.1 torchvision==0.22.1 --index-url https://download.pytorch.org/whl/cpu
.\.venv\Scripts\python.exe -m pip install -r ai_engine/requirements.txt
.\.venv\Scripts\python.exe -m pip check
```

Để dùng RTX 5060 với bộ CUDA đã chọn, thay index CPU bằng `https://download.pytorch.org/whl/cu128`.
Không cần cài CUDA Toolkit hệ thống cho wheel này; cần driver phù hợp.
`requirements-lock.txt` (sau khi kiểm chứng môi trường) dùng để tái lập đúng bộ Windows/CUDA,
cài bằng `pip install --extra-index-url https://download.pytorch.org/whl/cu128 -r ai_engine/requirements-lock.txt`.
Không dùng lock CUDA để thay cho bộ CPU. Không tự sửa PATH hoặc ExecutionPolicy.

## Tải trọng số chủ động

```powershell
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.download_models
```

Lệnh tải YOLO26n từ release chính thức Ultralytics và Pose Landmarker Lite từ Google Storage.
Chọn `--only yolo`, `--only pose` hoặc `--directory <thư-mục>` khi cần.
Weights không vào Git. Xem nguồn, checksum và giấy phép trong
`docs/06_Logs/PHASE_1_DECISIONS.md`. YOLO: AGPL-3.0/Enterprise; model pose: Apache-2.0
theo model card được Google liên kết. Không tự thay giấy phép toàn dự án; xem điều khoản trước phân phối.

## Chạy demo từ gốc worktree

```powershell
# Ảnh cục bộ, chỉ YOLO, không GUI
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --image .tools/fixtures/synthetic_person.png --mode yolo --device cpu --imgsz 320
# Video mô phỏng, kết hợp hai mô hình, xử lý tối đa 100 frame
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --video <video-cuc-bo.avi> --mode combined --max-frames 100 --show
# Chỉ pose, CPU
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --image <anh-cuc-bo.png> --mode pose
# Chỉ khi người vận hành chủ động muốn mở webcam
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --webcam 0 --mode combined --show
```

Ảnh tổng hợp trong `.tools/fixtures` là fixture cục bộ đã tạo cho phiên kiểm tra, không tự có khi clone repo.
Mẫu khác: thay bằng ảnh mô phỏng hoặc được đồng ý. Ảnh mặc định xử lý xong rồi thoát;
khi thêm `--show`, ảnh chờ phím để đóng. Video/webcam dừng bằng `q`, Esc hoặc Ctrl+C.
`--device 0` hay `--device cuda:0` chỉ áp dụng YOLO; pose dùng CPU IMAGE mode.

Các tùy chọn đã triển khai: `--confidence`, `--imgsz` (bội số 32), `--resize-width`,
`--frame-step`, `--max-frames`, `--model`, `--pose-model`, `--jsonl <file-mới>`,
`--no-boxes`, `--no-labels`, `--no-confidence`, `--no-skeleton`, `--no-metrics`.
`--mode none` chỉ đọc nguồn và thống kê, dùng kiểm tra capture khi chưa có model.
JSONL chỉ chứa metadata; file đã tồn tại sẽ bị từ chối ghi đè. Không có chức năng lưu video.
Cuối demo in thống kê hiệu năng; `--help` cho danh sách đầy đủ.

## Kiểu dữ liệu và thời gian

`DetectionResult`: class_id, class_name, confidence, bbox xyxy, frame_index, timestamp.
Bbox theo pixel **frame sau resize**; PipelineResult.frame_size trả `(width,height)` để đổi tọa độ.
`PoseResult`: pose_index trong frame, 33 landmark normalized x/y/z cùng visibility/presence nếu có.
x/y có thể ra ngoài [0,1] khi điểm nằm ngoài ảnh; không clamp để che mất tình huống đó.
z tương đối mô hình, không là độ sâu đã hiệu chuẩn. Overlay chỉ vẽ điểm thân có chất lượng đủ tốt,
không vẽ điểm mặt. pose_index không là danh tính hoặc tracking ID.

Timestamp luôn là **giây từ đầu nguồn**, frame_index bắt đầu từ 0.
Video dùng index/FPS (giả định constant frame rate); thiếu FPS thì fallback có cờ đánh dấu.
Webcam dùng đồng hồ monotonic; ảnh là timestamp 0. Video VFR cần adapter PTS riêng khi tích hợp.
OpenCV read thất bại ở video được coi là kết thúc; không phân biệt chắc chắn EOF với decoder lỗi giữa luồng.

TemporalAnalyzer đếm theo lớp toàn cảnh, không theo người. Giữ quan sát trước trên khoảng <= max_gap_s;
gap lớn ghi unknown và không cộng thời lượng. appearance_duration_s là thời gian lớp có mặt,
không nhân với số vật thể. window_mean_counts là trung bình theo thời lượng quan sát đã biết,
giảm nhiễu đếm từng frame. Không tự tạo sự kiện vi phạm; reset khi đổi nguồn.

PipelineResult có `to_dict()` và `to_json()`, không chứa ảnh hoặc NumPy tensor.
Đây là dữ liệu nội bộ; chưa phải payload REST/WebSocket. Đề xuất chuyển đổi tại
`docs/02_Architecture/PHASE_1_CONTRACT_PROPOSALS.md`; API Contract chung được giữ nguyên.

## Kiểm thử và benchmark

```powershell
.\.venv\Scripts\python.exe -X utf8 -m pytest tests/ai_engine -q
# Chỉ bật sau khi có model và fixture tổng hợp như mô tả ở trên
$env:AI_ENGINE_REAL_MODELS='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest tests/ai_engine/test_real_models.py -q
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.benchmark --source <video-mo-phong.avi> --frames 20 --warmup 3 --sizes 320 640 --devices cpu 0 --output <benchmark-moi.json>
```

Test mặc định dùng mock/dữ liệu tổng hợp và skip rõ các smoke cần model thật; không mở webcam.
Trong sandbox chặn socketpair, pytest/TestClient phải chạy ở môi trường cho phép loopback.
Benchmark đo detection, pose, combined; pose CPU; mỗi cấu hình nạp model riêng và warm-up trước đo.
FPS xử lý khác FPS video. Latency gồm decode/resize, chuẩn hóa, detection, pose, temporal và overlay nếu bật;
không gồm nạp model, warm-up, GUI, ghi JSON hoặc thời gian chờ người dùng.
Các yolo_*_ms là thời gian con của detection_ms, không cộng thêm lần nữa.
Xem `docs/07_Testing/PHASE_1_RESULTS.md` và `PHASE_1_BENCHMARK.md` để biết số liệu thật và giới hạn.

Chưa có tập gán nhãn phòng thi để tính precision/recall/F1/mAP. Smoke dương trên ảnh tổng hợp
chỉ chứng minh adapter chạy; không chứng minh chất lượng giám sát hay khả năng tổng quát.
Webcam thật và GUI cần người vận hành kiểm tra riêng nếu chưa có bằng chứng trong kết quả.

## Phase 4 bước 1 — 2026-12-01

### Mở rộng Phase4
VideoCapture nhận thêm CameraSource(index,device_token) cho Windows DirectShow; enumerate_cameras chỉ đọc danh sách,
không bật nguồn. Backend quản lý chọn token và quyền một nguồn; không mặc định index0 khi chọn từ UI.
EngineConfig có draw_fps/draw_latency độc lập, giữ mặc định/CLI cũ. Không viết lại YOLO/Pose/Pipeline.
Kiểm đa đối tượng bằng scripts/check_multi_object.py --source <ảnh-CGI> --output <file-json-mới>;
chỉ lưu metadata, không accuracy hoặc danh tính. Pose num_poses4 là cấu hình, không cam kết tìm đủ4người.
Kết quả thật và giới hạn tại docs/07_Testing/MULTI_OBJECT_TEST.md; capture điện thoại vẫn NOT TESTED.

## Phase 5 — 2026-12-02

EngineConfig thêm precision fp32/fp16(defaultfp32), warmup_frames0, live_latestfalse, camerapropertiesoptional; JPEG qualitythuộcBackend.
optimize_overheadfalse dùng đườngreference để A/B, không là profile UI. Framecaptured_atperf_counter đo từreadxong, khôngsensor.
Fileofflinekhôngdropngầm. [Kết quả](../docs/07_Testing/PERFORMANCE_OPTIMIZATION_RESULTS.md), [giới hạncamera](../docs/07_Testing/FPS_PROFILING_REPORT.md).
`python scripts/profile_phase5.py --source .tools/fixtures/synthetic_person.avi --frames 20 --repeats 3 --output .tools/profile-new.json` dùng outputmới.
Research chỉoffline, không đưa phân loại hành động cá nhân vào worker/WS.
