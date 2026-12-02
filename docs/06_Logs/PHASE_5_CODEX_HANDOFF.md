---
title: "Bàn giao Codex Phase 5 cho Antigravity"
type: phase-report
status: partial
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Bàn giao Codex Phase 5 cho Antigravity

Trạng thái toàn Phase 5: **PARTIAL / NOT_READY_FOR_FRONTEND_INTEGRATION**.
Code và tooling đã triển khai, có kiểm thử; camera thật và đánh giá mô hình bằng dataset có nhãn chưa nghiệm thu.

## Git và phạm vi bàn giao

Nhánh `phase-5/ai-performance-research`, HEAD `dcb4f7ecb0667b540bb3d5255bd43931d35e4aed` là mốc Phase 0.
Snapshot `.tools/phase5-baseline.json` ghi 269 file dirty có trước Phase 5. Mã chạy nằm trong working tree, chưa commit.
Frontend tại checkout `D:/AI-EXAM`, branch `feature/frontend`, HEAD `4f55053`, cũng có sửa đổi chưa commit của Antigravity.
Codex đã đọc source và chạy E2E, không sửa Frontend, không push/merge hoặc chuyển Phase 6.
[[PHASE_5_FILE_MANIFEST]] phân biệt thay đổi Phase 5 với baseline.

## Chạy và tái hiện kiểm thử

```powershell
# Từ root repo, dùng Python3.11 đã thiết lập; không nâng bộ AI đang hoạt động.
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
# Swagger http://127.0.0.1:8000/docs ; GET /health
# Chạy từng benchmark riêng, dùng output mới; nguồn CGI phải có sẵn.
.\.venv\Scripts\python.exe -X utf8 scripts/profile_phase5.py --source .tools/fixtures/synthetic_person.avi --frames 20 --repeats 3 --output .tools/profile-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_phase4.py --source .tools/fixtures/synthetic_person.avi --device gpu --cycles 3 --output .tools/backend-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/stability_phase5.py --cycles 30 --hold-seconds 1 --output .tools/stability-new.json
# Ghi aggregate vào data-dir/experiments trống; không sửa DB người dùng.
.\.venv\Scripts\python.exe -X utf8 scripts/register_phase5_experiments.py --profile .tools/profile-new.json --output-dir .tools/experiments-new
$env:AI_ENGINE_REAL_MODELS='1'; $env:BACKEND_REAL_AI='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
```

Các lệnh chạy từ root repo. Python 3.11 và weights/CGI phải được chuẩn bị theo hướng dẫn Phase 1; không tự tải dữ liệu hoặc nâng bộ AI.
Mỗi benchmark dùng output mới và chạy riêng để tránh nhiễu tải. Database benchmark nằm trong TemporaryDirectory.
Backend dùng một process, bind localhost, Swagger tại `/docs`, ReDoc `/redoc`, health tại `/health`.
Artifact API đọc từ `AEG_DATA_DIR/experiments`; thư mục mới trả `[]` cho đến khi người vận hành đăng ký số đo.
Lệnh register ví dụ ghi vào `.tools/experiments-new`; muốn API đọc chúng, đặt AEG_DATA_DIR là thư mục cha tương ứng rồi restart.
Không tự xóa database hoặc ghi đè artifact cũ.

## Kiến trúc và thay đổi AI Engine

Giữ một worker Backend và pipeline YOLO/Pose cũ. Thêm rolling monitor, bulk tensor transfer,
warmup/FP16 opt-in, latest capture queue1 chỉ cho camera, camera properties được yêu cầu và JPEG quality.
FP32/default sequential/preview tắt vẫn giữ; files offline không tự bỏ frame.
Warmup thất bại đóng model và reset ownership. Research validator/metrics/prototype nằm module offline riêng,
không đưa classification hành động cá nhân vào worker, database sự kiện hoặc WebSocket.
[[OPTIMIZED_AI_ARCHITECTURE]], [[ACTION_RECOGNITION_RESEARCH]], [[EXPERIMENT_ARCHITECTURE]].

## Contract và schema

Backend 0.5.0 thêm sáu GET được mô tả đầy đủ trong [[PHASE_5_API_COMPATIBILITY]] và `backend/openapi.json`:

- `/api/v1/performance/profiles`: ProfileRead[], bốn profile, cấu hình đầy đủ, eligibleDevices và limitations.
- `/api/v1/system`: thông tin CPU/RAM/GPU/CUDA/Python và phiên bản thư viện, không mở camera/model.
- `/api/v1/research/status`: BLOCKED, dataset/trained model chưa có, liveSessionActionClassification=false.
- `/api/v1/experiments`: list aggregate, limit1..100/offset0..10000, rỗng khi chưa có artifact.
- `/api/v1/experiments/{identifier}`: ExperimentRecord theo UUID, không có/không hợp lệ trả404.
- `/api/v1/experiments/{identifier}/export?format=json|csv`: attachment, chỉ đọc.

ProcessingSettings/SettingsPatch thêm precision(fp32/fp16), warmupFrames(0..5), liveLatest,
cameraWidth/Height/Fps/BufferSize tùy chọn và jpegQuality(50..95).
FP16 cần GPU khả dụng và detectionEnabled; setting mới áp dụng cho phiên tiếp theo, không đổi phiên đang chạy.
Camera properties là yêu cầu chưa được xác minh trên thiết bị. Profile không tự start nguồn hoặc bật preview.
Các endpoint/schema Phase 4 giữ tương thích; bốn bài Playwright cũ PASS với Backend mới.
Chưa có xác nhận Antigravity chấp thuận phần mở rộng này hoặc triển khai UI mới.

ExperimentRecord dùng timestamp UTC, model/datasetVersion, dataKind/status, configuration/hardware aggregate,
metrics/counts/labels/confusionMatrix và limitations. Confusion rows=true/columns=prediction theo labels.
Blocked phải có metric rỗng/null; không đổi thành accuracy0. Kho cục bộ đã đăng ký 14 record benchmark CGI và hai record blocked.
Không có HTTP upload/train/write experiment hoặc dữ liệu dự đoán từng cá nhân.

## Các chỉ số Frontend có thể hiển thị

Hiển thị system capability, profile được yêu cầu, benchmark aggregate kèm SD/version/dataKind/limitations,
số frame và thời gian từng công đoạn. FPS là frames/s, latency là ms; phân biệt processing/capture/preview/display.
WS giữ envelope/type/version1. processingTime thêm monitor_ms/jpeg_encode_ms/frame_age_ms;
sampling thêm live_capture_dropped_frames khi latest. Không thêm action event.
Không cộng các thời gian con YOLO vào detection_ms lần nữa hoặc gọi frame_age_ms là sensor-to-display.

## Kết quả thực tế

| Phép thử | Kết quả |
| --- | --- |
| Baseline pytest |135 PASS,36.95s|
| Pytest cuối |157 PASS,0 FAIL/0 SKIP,21.36s;1 HTTPX deprecation|
| Playwright |4 PASS,9.8s;2 Phase3 mock và2 Phase4 Live Backend|
| Kiểm dependency |pip check PASS, không nâng AI libraries|
| A/B CGI |42 lượt/840 frame,3 repeat/cấu hình; không cải thiện đồng đều|
| YOLO GPU FP32 |43.91±3.06 →44.66±3.53 wallFPS|
| Pose CPU |20.03±0.78 →19.29±0.60 wallFPS|
| YOLO GPU FP16 tối ưu |39.63±3.04 wallFPS, chậm hơn FP32 trong lần đo|
| TCP aggregate API và CLI |6 GET và2 export200;3 CLI PASS trên oracle tổng hợp|
| Stability metadata giả |30 chu kỳ/33.031s,30/30 adapter đóng,worker/client0|
| Stability AI thật |3 chu kỳ ngắn/9 frame CGI,JPEG/MJPEG/WS;worker/client0|

Tất cả số liệu và giới hạn trong [[PHASE_5_REPORT]], [[PERFORMANCE_OPTIMIZATION_RESULTS]], [[PHASE_5_BACKEND_RESULTS]].
Không dùng cặp baseline/after khác tải để tuyên bố tốc độ cải thiện; cặp này vẫn được lưu để kiểm tra.
Stability ngắn không chứng minh không rò bộ nhớ dài hạn.

## Dữ liệu chưa khả dụng và vấn đề mở

Người dùng xác nhận chưa dataset gán nhãn. Chưa có training LSTM/GRU, checkpoint, loss, accuracy, PR/F1/mAP hoặc confusion thực tế.
Prototype chỉ có raising_hand/unknown offline; bảy nhãn intended là kế hoạch.
DroidCam Client có hình nhưng hai lần OpenCV DirectShow mở nguồn được chọn đều OSError, không nhận frame, đã đóng và không tự reconnect.
480p/720p/1080p, MSMF, USB/Wi-Fi và FPS camera chưa đo được. FPS hiển thị, render/sensor E2E chưa đo.
Native capture có thể không ngắt khi driver treo; timeout báo lỗi, chưa xác minh release trên thiết bị.
Thiếu review độc lập Phase4/5; Graphify query/update lỗi uv trampoline, graph NOT_UPDATED.
[[PHASE_5_BUGS]], [[DATASET_CARD]], [[PHASE_5_LIMITATIONS]].

## Antigravity cần triển khai sau khi nhận bàn giao

Thêm UI chọn profile bằng thao tác người dùng, hiển thị GPU capability và giới hạn FP16, mô tả cấu hình áp dụng phiên tiếp theo.
Hiển thị camera resolution là requested, không verified. Thêm view benchmark/research aggregate và export JSON/CSV,
có empty/blocked/error states và nguồn/version/limitations của số liệu.
Giữ camera consent/activation/token, không tự reconnect. Không đưa hành động cá nhân, điểm gian lận hoặc bảng xếp hạng vào UI.
Nếu được giao đo hiệu năng hiển thị, instrument browser riêng; không suy ra FPS hiển thị từ timer metadata1500ms.
Các UI mới chưa được triển khai trong nhiệm vụ Codex này.

## Claude cần review và điều kiện mở khóa

Review ownership/cancellation/thread join khi native capture stall, queue bounds, privacy/source checks,
oracle PRF/AP và leakage/hash, OpenAPI tương thích, tái hiện A/B và đọc cả regression Pose CPU.
Kiểm tra working tree/snapshot trước commit có chủ đích; không commit hộ baseline các phase cũ.
Chỉ thử camera tiếp sau khi có thay đổi kỹ thuật hữu ích và yêu cầu chủ động của người dùng;
không đoán index để fallback sang camera khác hoặc thay đổi Windows policy.
Chuẩn bị dataset có quyền/nhãn/group/split rồi khóa protocol trước training/evaluation.
Chỉ đánh dấu READY toàn Phase 5 khi có bằng chứng đáp ứng các phần bắt buộc và review phù hợp.
