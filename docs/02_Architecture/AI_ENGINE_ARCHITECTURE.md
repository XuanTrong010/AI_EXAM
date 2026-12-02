---
title: "Kiến trúc thực tế AI Engine"
type: architecture
status: implemented
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Kiến trúc thực tế AI Engine

## Phạm vi và cách ly
Nhánh `feature/ai-engine`, worktree riêng từ commit Phase0 `dcb4f7e`.
Không sửa frontend, Backend, API_CONTRACT hoặc nhật ký chung. Phase1 được người dùng giao mới,
ưu tiên hơn trạng thái Phase0 còn ghi trong AGENTS/CLAUDE. Nhật ký riêng là nguồn bàn giao Phase1.

## Các module
| Module | Trách nhiệm |
| --- | --- |
| config.py | EngineConfig bất biến, ngưỡng/đường dẫn/cờ bật tắt |
| video_capture.py | Frame, đọc ảnh/video/webcam chủ động, timestamp, resize, context manager |
| detector.py / detection_result.py | YOLO adapter, metadata lớp, xyxy pixel, confidence |
| pose_estimator.py / pose_result.py | MediaPipe Tasks IMAGE mode CPU, landmark chuẩn hóa và visibility |
| temporal_analyzer.py / event_result.py | Thống kê lớp toàn cảnh, cửa sổ thời gian, gap unknown, reset |
| performance.py | FPS xử lý, latency/stage, percentile, số frame, tài nguyên tùy hỗ trợ |
| visualization.py | Hộp/nhãn/skeleton thân/metrics tùy chọn, copy frame |
| pipeline.py | Vòng đời mô hình, tích hợp đồng bộ, PipelineResult JSON và ảnh riêng |
| demo.py | CLI headless mặc định, GUI/webcam/xuất JSONL chủ động |
| download_models.py | Lệnh tải weights chính thức riêng; inference không tự tải |
| benchmark.py / utils.py | Đo mô hình thật; kiểm tra đầu vào, JSON và IoU |

## Luồng và dữ liệu
VideoCapture → frame BGR uint8 + index + timestamp → YOLO / Pose → TemporalAnalyzer →
PipelineResult → overlay tùy chọn. Hai mô hình chạy tuần tự trong một process, không có web/server/DB.
YOLO nạp một lần trong vòng đời pipeline; PoseLandmarker giữ một task IMAGE mode.
Không giữ tracking state pose qua nguồn; `run()` reset thống kê theo mỗi nguồn.

timestamp dùng giây từ đầu nguồn; video CFR tính index/FPS, webcam monotonic, ảnh0.
Frame skip giữ index/timestamp của nguồn. Hộp xyxy ở frame sau resize; JSON có frame_size.
Pose_index chỉ thứ tự frame, không định danh. Landmark x/y normalized có thể ngoài ảnh; z tương đối,
không phải độ sâu hiệu chuẩn. Không dùng pose để suy luận ý định.

## Temporal
Đếm theo lớp, không ghép người-vật. Giữ mẫu trước trên khoảng ngắn <= max_gap_s;
gap lớn hoàn toàn unknown, không cộng thời lượng. Trung bình cửa sổ được trọng số theo thời gian đã quan sát,
không trung bình đơn thuần số frame. Thời lượng hiện diện lớp không nhân số vật thể cùng lớp.
Chưa tạo lifecycle event cho WebSocket; cần thống nhất adapter ở phase tích hợp.

## Vòng đời và lỗi
ExitStack đóng những mô hình đã khởi tạo nếu khởi tạo tiếp thất bại; context manager đóng capture/mô hình
khi lỗi hoặc dừng. Demo đóng generator khi break, nên không bỏ quên nguồn.
Ảnh/frame rỗng, config sai, model thiếu hoặc GPU không khả dụng trả lỗi rõ; không tự đổi webcam hay tải weights.
OpenCV không phân biệt chắc chắn EOF và decoder lỗi giữa video; video VFR cần PTS adapter riêng.

## Đo thời gian
read_ms gồm đọc/resize; preprocess_ms là chuẩn hóa array; detection_ms là YOLO wrapper có đồng bộ CUDA;
yolo_preprocess/inference/postprocess_ms là các thời gian con do thư viện báo. Pose_ms gồm BGR→RGB,
task inference và chuyển landmark. Postprocess là temporal; visualization_ms là overlay.
Total không cộng yolo_* lần nữa. Không gồm tải/nạp model, GUI, ghi JSON hoặc chờ phím.
FPS overlay dùng thời gian trước vẽ; FPS JSON/monitor dùng tổng sau overlay và cửa sổ gần nhất.

## Liên quan
[[PHASE_1_CONTRACT_PROPOSALS]], [[AI_Pipeline]], [[PHASE_1_RESULTS]],
[[PHASE_1_BENCHMARK]], [[PHASE_1_DECISIONS]], [[ARCHITECTURE]].
