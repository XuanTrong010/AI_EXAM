---
title: "Quyết định kỹ thuật Phase 1"
type: log
status: accepted
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Quyết định kỹ thuật Phase 1

| ID | Quyết định và lý do |
| --- | --- |
| P1-DEC-001 | Worktree riêng từ dcb4f7e, nhánh feature/ai-engine; bảo vệ phần Frontend/Mock API song song |
| P1-DEC-002 | Giữ Python3.11, venv riêng; PyTorch2.7.1+cu128/TorchVision0.22.1 cho Blackwell và CPU |
| P1-DEC-003 | MediaPipe0.10.31 + duy nhất opencv-python4.11.0.86; metadata .31 không yêu cầu contrib, .32/1.2.3 lại yêu cầu |
| P1-DEC-004 | YOLO26n official, nhẹ; đọc class_id từ metadata, không hard-code ID COCO |
| P1-DEC-005 | Pose Lite Tasks IMAGE mode CPU; không legacy solutions, không giữ ID người qua nguồn |
| P1-DEC-006 | Pipeline đồng bộ cục bộ trong AI Engine; chưa thêm service hoặc thay API/kiến trúc chung |
| P1-DEC-007 | Temporal thống kê lớp, duration time-weighted và gap unknown; không tạo risk score/event vi phạm |
| P1-DEC-008 | Inference không tự tải weights; tải bằng lệnh riêng, YOLO sync/auto-install tắt, không upload |
| P1-DEC-009 | Dùng ảnh CGI người tổng hợp từ imagegen và clip tổng hợp để kiểm tra mô hình; không tải ảnh cá nhân thật |
| P1-DEC-010 | Nhật ký Phase1 riêng, shared HANDOFF/CHANGELOG/PROGRESS và API_CONTRACT giữ nguyên |

## Models và giấy phép
YOLO26n: [tài liệu chính thức](https://docs.ultralytics.com/models/yolo26/),
[nguồn release](https://github.com/ultralytics/assets/releases/download/v8.4.0/yolo26n.pt),
[AGPL-3.0 hoặc Enterprise](https://www.ultralytics.com/license).
Không tự công khai repo hoặc thay giấy phép toàn dự án; người phụ trách cần xem điều khoản trước phân phối.

MediaPipe Pose Lite: nguồn Google Storage phiên bản1;
[Google Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) liên kết
[model card](https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite) ghi Apache-2.0.
Hash tải 59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a khớp hash trong model card.
YOLO hash ghi nhận: 9b09cc8bf347f0fc8a5f7657480587f25db09b34bf33b0652110fb03a8ad4fef.
Không khẳng định checksum YOLO là chữ ký độc lập. Weights không đưa vào Git.

## Dữ liệu kiểm tra
Built-in imagegen tạo nhân vật CGI, không dựa trên người thật; lưu `.tools/fixtures/synthetic_person.png`.
Prompt: “realistic CGI rendered adult human figure, entirely synthetic, full body facing camera,
arms diagonally out, blue sports shirt, gray pants, plain gray studio, visible limbs, no text or real identity”.
Ảnh dùng smoke/benchmark, không là dataset đánh giá accuracy. Clip tổng hợp tạo từ ảnh đó, không ghi webcam.

## Nguồn phiên bản
[PyTorch versions](https://pytorch.org/get-started/previous-versions/),
[MediaPipe0.10.31](https://pypi.org/project/mediapipe/0.10.31/),
[OpenCV package](https://pypi.org/project/opencv-python/). Đối chiếu 2026-12-01.
Xem [[PHASE_1_RESULTS]], [[PHASE_1_BENCHMARK]], [[PHASE_1_BUGS]].

## Xác minh cuối
Pip check không lỗi; bộ AI chạy import/inference thật CPU và YOLO CUDA. Giữ bộ phiên bản đã kiểm tra trong ai_engine/requirements-lock.txt. Model manifest nhỏ lưu URL/hash/license; binary và fixture nằm ngoài Git. Không đổi source/backend/contract chung để phục vụ demo.
