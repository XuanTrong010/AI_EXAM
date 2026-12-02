---
title: "Kết quả kiểm thử Phase 1"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Kết quả kiểm thử Phase 1

## Lượt đã thực hiện
Windows x64, Python3.11.9, worktree feature/ai-engine từ dcb4f7e.
Lệnh `python -X utf8 -m pytest -q tests/ai_engine`: **42 PASS, 0 FAIL, 3 SKIP** trong0.68s.
Ba smoke model thật bị skip theo thiết kế khi chưa bật AI_ENGINE_REAL_MODELS=1.
`pip check`: No broken requirements found.

Lượt full đầu với cờ real-model: **44 PASS, 3 FAIL** do đường dẫn fixture trong test lệch một cấp.
Đã sửa lỗi test, không thay tiêu chí smoke để bỏ qua model; kết quả chạy lại sẽ ghi ở phần nghiệm thu cuối.
JUnit/log cục bộ nằm trong `.tools`; không lưu dữ liệu cá nhân vào báo cáo.

## Phân biệt bằng chứng
Test fake adapter/logic không chứng minh YOLO hoặc Pose chạy thật. Smoke thật cần model chính thức,
ảnh CGI tổng hợp, có kiểm tra person và 33 landmark, cùng kiểm tra ảnh trống.
Webcam thật chưa kiểm thử; test camera dùng fake capture có kiểm tra release khi lỗi.
Demo headless/JSONL được kiểm tra; GUI cần kiểm tra thủ công riêng.

## Nghiệm thu cuối
Lệnh cuối: `$env:AI_ENGINE_REAL_MODELS='1'; .\.venv\Scripts\python.exe -X utf8 -m pytest -q --junitxml=.tools/phase1-final-tests.xml`.
**50 PASS, 0 FAIL, 0 SKIP, 0 ERROR, 1 warning**, thời gian7.37s; JUnit ghi7.371s.
Trong50 test:45 logic/integration/demo/resource/invalid input AI,3 smoke mô hình thật CPU,2 regression Backend /health.
Các lượt trung gian:47 PASS sau sửa fixture;49 PASS sau bảo vệ temporal/checksum;50 PASS sau sửa readability overlay.
Không xóa hoặc che lịch sử3 FAIL do đường dẫn test; lượt cuối đã chạy thành công.

- YOLO26n thật tìm `person` trên CGI; metadata đủ sáu lớp nghiên cứu; ảnh trống trả rỗng.
- Pose Lite thật trả ít nhất một pose với33 landmark; ảnh trống trả rỗng.
- Kết hợp thật tạo JSON và đóng tài nguyên; test mock chứng minh cleanup trên đường lỗi.
- Video MJPG tổng hợp được OpenCV đọc đúng index/FPS/EOF; demo combined headless xử lý4frame,
  frame-step2 cho index[0,2,4,6], dropped_frames3; cả detection/pose dương; JSONL đọc lại hợp lệ.
- CUDA torch2.7.1+cu128 nhận RTX5060; benchmark10scenario có đầu ra model dương,20frame/scenario.
- `pip check`: No broken requirements found; chỉ opencv-python cung cấp cv2, không cài opencv-contrib-python.
- Ảnh overlay đã render và xem trực tiếp: hộp/skeleton thân và bảng chữ nền tối hiển thị rõ;
  đây là kiểm tra ảnh render, không khẳng định đã tương tác cửa sổ OpenCV.

## Cảnh báo giữ nguyên
Backend vẫn có StarletteDeprecationWarning về HTTPX TestClient;2 regression pass, không sửa Backend ngoài phạm vi.
MediaPipe C++ in cảnh báo feedback tensor/NORM_RECT; suy luận dương và empty smoke vẫn pass;
không tắt cảnh báo hoặc coi đây là bằng chứng độ sâu đã hiệu chuẩn.
Graphify query/update thất bại `uv trampoline failed to canonicalize script path`, nên graph chưa cập nhật.
Không đánh dấu graph đã đồng bộ.

## Khả năng tái lập và phần chưa thử
Unit mặc định dùng mock/dữ liệu tổng hợp và skip3 smoke khi chưa bật cờ.
Muốn chạy real smoke cần tải model và tạo/cung cấp fixture CGI ở `.tools/fixtures/synthetic_person.png`;
fixture cục bộ không tự có khi clone, provenance/prompt tại PHASE_1_DECISIONS.
**Chưa kiểm thử webcam thật, phím q/Esc/cửa sổ GUI thật, VFR, độ chính xác trên dataset gán nhãn hoặc nhiều người.**
Các giới hạn này được công bố, không suy ra thành tính năng đã kiểm chứng.
Xem [[PHASE_1_BENCHMARK]], [[PHASE_1_PROGRESS]], [[PHASE_1_BUGS]].
