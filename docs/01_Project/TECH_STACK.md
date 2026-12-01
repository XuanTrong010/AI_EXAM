---
title: "Công nghệ và tương thích"
type: project
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - project
---

# Công nghệ và tương thích

## Giữ công nghệ đã yêu cầu
Python 3.11; Ultralytics YOLO; OpenCV; MediaPipe; FastAPI; WebSocket; SQLite;
React; TypeScript; Tailwind CSS; Git/GitHub; Obsidian. Phase 0 chỉ cài phần Backend và kiểm thử.

## Bộ Backend đã cài và kiểm thử
| Gói | Phiên bản | Vai trò |
| --- | --- | --- |
| Python | 3.11.9 x64 | Interpreter cục bộ, tạo venv |
| FastAPI | 0.165.0 | HTTP API |
| Uvicorn | 0.34.2 | ASGI server |
| Pydantic / Starlette | 2.14.4 / 1.10.0 | Schema / nền ASGI, được resolver chọn |
| HTTPX | 0.28.1 | TestClient transport |
| pytest | 8.3.5 | Kiểm thử |

`backend/requirements-lock.txt` khóa toàn bộ dependency thực tế. Bộ này chạy 2 bài test thành công,
`pip check` không lỗi. Starlette cảnh báo HTTPX TestClient bị deprecate, đề xuất httpx2;
chưa đổi công cụ vì vẫn hoạt động, giao Claude review rồi cập nhật cùng kiểm thử.

CPython 3.11.9 là bản binary Windows truyền thống dùng bootstrap cục bộ, không khẳng định là bản vá
3.11 mới nhất. Các bản bảo trì sau có thể chỉ cung cấp source; cần xem chính sách cập nhật trước vận hành rộng.
Phiên này chỉ cấu hình chạy local trên 127.0.0.1.

## Khảo sát dependency AI, chưa cài hoặc chạy
Thực thi `pip install --dry-run --ignore-installed --report .tools/ai-resolution.json ultralytics mediapipe opencv-python`
trên Python 3.11 Windows x64; resolver chọn 46 gói. Các phiên bản quan sát được:
| Gói | Phiên bản resolver chọn | Nhận xét |
| --- | --- | --- |
| ultralytics | 8.4.223 | Python >=3.8; yêu cầu opencv-python |
| mediapipe | 1.2.3 | Có wheel win_amd64; yêu cầu opencv-contrib-python |
| opencv-python / opencv-contrib-python | 5.1.0.95 / 5.1.0.95 | Cùng cung cấp cv2 — không chấp nhận cài chung |
| numpy | 2.4.6 | Có wheel cp311 Windows |
| torch / torchvision | 2.15.0 / 0.29.2 | Có bộ wheel resolver chọn; chưa kiểm chứng CPU/CUDA |

Đây là kết quả khảo sát, **không phải bộ AI được chốt**. Pip giải ràng buộc tên gói nhưng không phát hiện
hai distribution ghi chung module cv2. Không cài cả bộ từ lệnh khảo sát trên.
Phase 1 cần thử chọn một biến thể OpenCV và kiểm soát dependency của YOLO/MediaPipe; nếu cần tách
môi trường xử lý, phải đánh giá và ghi quyết định trước. Không đổi công nghệ chỉ để bỏ qua xung đột.

## GPU và Frontend
Chưa cài PyTorch hoặc CUDA Toolkit. Số CUDA từ nvidia-smi là khả năng driver, không xác định bản wheel cần dùng.
Chọn wheel PyTorch bằng hướng dẫn chính thức phù hợp kiến trúc GPU, rồi kiểm tra cuda.is_available và inference thật.
Không suy ra MediaPipe Windows dùng được GPU. Node/npm đã có; chưa chọn phiên bản React/TypeScript/Tailwind
vì chưa cần cài và phải kiểm tra engine/toolchain tại thời điểm thực hiện Frontend.

## Nguồn chính thức
- [FastAPI PyPI](https://pypi.org/project/fastapi/), [FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/).
- [Ultralytics installation](https://docs.ultralytics.com/quickstart).
- [MediaPipe Python setup](https://developers.google.com/edge/mediapipe/solutions/setup_python).
- [OpenCV package guidance](https://pypi.org/project/opencv-python/).
- [PyTorch installation selector](https://pytorch.org/get-started/locally/).
- [Python trên Windows](https://docs.python.org/3.11/using/windows.html).

Ngày đối chiếu: 2026-12-01. Xem [[ENVIRONMENT]], [[DECISIONS]], [[LIMITATIONS]].
