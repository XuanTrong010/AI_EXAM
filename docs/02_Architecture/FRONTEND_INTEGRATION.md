---
title: "Kiến trúc tích hợp Frontend với Backend 0.4.0 (Phase 4)"
type: architecture
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
  - phase-4
---

# Kiến trúc tích hợp Frontend với Backend 0.4.0 (Phase 4)

## 1. Tổng quan tích hợp
Ở Phase 4 – Bước 2, `frontend/` (nhánh `feature/frontend`) được nâng cấp để kết nối trực tiếp với **Backend FastAPI 0.4.0** (trên worktree `integration/phase-4` của Codex, chạy tại `http://127.0.0.1:8000` và `ws://127.0.0.1:8000`) mà không viết lại giao diện Phase 3 và không chỉnh sửa `backend/` hay `ai_engine/`.

## 2. Đối chiếu hợp đồng dữ liệu đã hoàn thiện
- **Vòng đời phiên (`SessionStatus`)**: Giữ nguyên 6 trạng thái thật của Backend: `created → starting → running → stopping → completed | failed` (không ánh xạ trung gian sang `active`/`stopped`).
- **Mô hình thật (`AiModelOption`)**: `yolo26n`, `pose-lite`, `combined`; đồng bộ danh mục thiết bị qua `GET /api/v1/models` (`cpuAvailable`, `gpuAvailable`) và cấu hình mặc định qua `GET/PATCH /api/v1/settings`.
- **Nguồn video & camera**: `GET /api/v1/sources`, `GET /api/v1/cameras`, `POST /api/v1/sources/check`, `POST /api/v1/previews`, `GET /api/v1/previews/{id}`, `POST /api/v1/previews/{id}/stop`, `frame.jpg` và `stream.mjpeg`.
- **Xem trước AI & tránh vẽ trùng Bounding Box**:
  - `fetchJpegFrame` (`frontend/src/services/api/httpClient.ts`) đọc `image/jpeg` kèm 5 header CORS được expose: `X-Frame-Index`, `X-Offset-Ms`, `X-Frame-Width`, `X-Frame-Height`, `X-Overlay-Rendered`.
  - Khi `X-Overlay-Rendered=true` (Backend AI đã vẽ Bounding Box / Pose trực tiếp lên ảnh), `LiveBackendMonitoringView` hiển thị nhãn `Overlay vẽ từ Backend (Không vẽ chồng)` và **không gắn thêm `VideoOverlay`** để tránh vẽ lặp 2 lần.
  - Hình ảnh giữ đúng tỷ lệ gốc (`object-contain`), hỗ trợ nút Toàn màn hình (Fullscreen API) và xóa sạch trạng thái cũ khi đổi phiên/nguồn.
- **WebSocket metadata (`/ws/v1/sessions/{id}`)**:
  - Discriminated union cho 7 loại thông điệp (`connection.status`, `session.status`, `event.created`, `metrics.tick`, `frame.available`, `error`, `heartbeat`).
  - Chỉ gửi text `"ping"`, dừng reconnect với mã đóng `4403`/`4404`/`4429`/`1009`, khử trùng `event_id`, và tự gọi REST bù lịch sử khi reconnect hoặc `delivery.dropped_messages > 0`.
- **Chính sách lỗi và Mock Mode**:
  - Mặc định `VITE_USE_MOCK_API=false` (Live API Mode).
  - **Không tự động chuyển sang Mock Mode** khi Backend lỗi hoặc mất kết nối; vẫn giữ Mock Mode chủ động trong trang Cài đặt dành cho kiểm thử ngoại tuyến.

## Liên quan
[[FRONTEND_ARCHITECTURE]], [[API_CONTRACT]], [[PHASE_4_FRONTEND_RESULTS]], [[PHASE_4_E2E_RESULTS]], [[FRONTEND_CAMERA_TEST]], [[PHASE_4_FRONTEND_HANDOFF]]
