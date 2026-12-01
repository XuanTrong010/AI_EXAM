---
title: "Kiến trúc hệ thống"
type: architecture
status: approved
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
---

# Kiến trúc hệ thống

## Kiến trúc được định hướng
Ứng dụng cục bộ một máy, chia module thay vì microservice. `ai_engine/` chịu trách nhiệm
xử lý hình ảnh và tạo quan sát; `backend/` điều phối API, sự kiện và lưu metadata;
`frontend/` cung cấp giao diện xem xét; `docs/` lưu tri thức và quyết định.

## Hiện thực Phase 0
`backend.app.main:app` là FastAPI; `GET /health` trả trạng thái tiến trình.
Chưa import thư viện AI, đọc webcam, mở database, ghi video hoặc phát WebSocket.

## Luồng mục tiêu, chưa triển khai
Nguồn được phép → OpenCV đọc frame → YOLO detector / MediaPipe pose →
bộ gom theo thời gian → FastAPI → SQLite metadata + WebSocket → React → người xem xét.
Dùng hàng đợi hữu hạn khi triển khai xử lý nền; ưu tiên bỏ frame cũ nếu quá tải,
ghi số frame bỏ và không dùng một hàng đợi tăng vô hạn.

## Ranh giới module
- AI Engine nhận frame và timestamp, trả observation trung lập; không truy cập UI hay SQLite trực tiếp.
- Backend kiểm tra dữ liệu, quản lý phiên, lưu metadata và phân phối sự kiện.
- Frontend hiển thị trạng thái và ý kiến xem xét; không tự diễn giải confidence thành gian lận.
- SQLite là kho metadata trên máy; chưa tạo schema trong Phase 0.

## Quyền riêng tư và vận hành
Không danh tính, cảm xúc hoặc điểm cá nhân. ID track tương lai chỉ tồn tại trong phiên,
không nối danh tính qua các phiên. Không lưu video mặc định; không gửi video ra ngoài.
Server hướng dẫn bind `127.0.0.1`; xác thực và kiểm soát truy cập phải thiết kế trước khi mở mạng.

## Tài liệu liên quan
[[SYSTEM_ARCHITECTURE.canvas]], [[DATA_FLOW]], [[API_CONTRACT]], [[DATABASE]],
[[DECISIONS]], [[PROJECT_SCOPE]], [[Computer_Vision]].
