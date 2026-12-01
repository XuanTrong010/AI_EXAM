---
title: "Lỗi và vấn đề còn mở"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
---

# Lỗi và vấn đề còn mở

| ID | Vấn đề | Trạng thái / xử lý |
| --- | --- | --- |
| ENV-001 | python PATH là alias WindowsApps; py không thấy Python cài | Có workaround: .venv Python3.11 cục bộ; không sửa hệ thống |
| ENV-002 | DNS và socket loopback bị giới hạn trong sandbox | Tải gói/test ngoài sandbox bằng quyền được duyệt; không là lỗi route /health |
| COMPAT-001 | YOLO kéo opencv-python, MediaPipe kéo opencv-contrib-python | Mở cho Phase1: không cài chung; chưa chốt bộ AI |
| DEP-001 | Starlette 1.10.0 cảnh báo HTTPX TestClient deprecated | Mở: 2 test pass; Claude xem xét chuyển httpx2 cùng kiểm thử |
| UI-001 | Công cụ không kiểm tra được UI vì cửa sổ báo minimized/foreground process | Đã nghiệm thu theo xác nhận trực tiếp của người dùng: HOME và Canvas hiển thị bình thường; hạn chế công cụ vẫn được ghi nhận |
| GPU-001 | Có GPU/driver nhưng chưa xác minh inference CUDA | Chưa thực hiện, ngoài Phase0; không báo GPU-ready |

## Tái hiện ENV-002
`python -m pytest -q` trong sandbox treo ở TestClient. Chẩn đoán bằng faulthandler 15 giây
cho thấy socket.accept → socketpair → asyncio ProactorEventLoop. Ngoài sandbox: 2 passed.
Không đổi logic sản phẩm để né kiểm thử; chạy ở môi trường cho phép loopback.

## Tái hiện COMPAT-001
Đọc metadata resolver trong `.tools/ai-resolution.json`: ultralytics yêu cầu opencv-python,
mediapipe yêu cầu opencv-contrib-python. Pip vẫn giải thành công nhưng hai gói dùng chung cv2.
Không dùng pip check đơn thuần làm bằng chứng tương thích runtime của bộ AI.

Không có lỗi chức năng `/health` đang được xác nhận sau kiểm thử; đây không phải cam kết các module chưa làm hoạt động.
Xem [[TEST_RESULTS]], [[TECH_STACK]], [[BUG_TEMPLATE]].
