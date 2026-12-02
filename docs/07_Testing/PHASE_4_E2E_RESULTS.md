---
title: "Kết quả kiểm thử E2E Frontend ↔ Backend 0.4.0 (Phase 4)"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
  - phase-4
---

# Kết quả kiểm thử E2E Frontend ↔ Backend 0.4.0 (Phase 4)

## Cấu hình chạy E2E thực tế
- **Backend thật:** Khởi chạy `backend.app.main:app` (Backend 0.4.0 từ worktree Codex) tại `http://127.0.0.1:8000` với `AEG_DATA_DIR` tạm riêng (không làm bẩn DB người dùng), `AEG_SOURCE_ROOT` trỏ tới `.tools/fixtures` (`synthetic_person.avi`, `synthetic_person.png`), `AEG_WEBCAM_ENABLED=false`.
- **Frontend thật:** `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` (Live API Mode).
- **Trình duyệt:** Google Chrome thật thông qua Playwright (`tests/e2e/phase4-live.spec.ts` + `tests/e2e/frontend-e2e.spec.ts`).

## Bảng kết quả từng kịch bản kiểm thử trình duyệt
| Hạng mục | Kết quả | Quan sát thực tế |
| --- | --- | --- |
| Health Check & CORS | **PASS** | Header hiển thị `Live Backend` xanh, `GET /health` trả `ok (ai-exam-guard)`, không có banner Mock |
| Camera Source Selector (DirectShow) | **PASS** | `GET /api/v1/cameras` hiển thị 2 thiết bị Windows (`Integrated Camera`, `DroidCam Video`) với `captureStatus=not_tested` và `AEG_WEBCAM_ENABLED=false`, không mở camera |
| Xử lý lỗi 403 & không fallback Mock | **PASS** | Thử probe camera khi server khóa camera trả alert lỗi rõ ràng, giữ nguyên trạng thái `Live Backend` |
| Source Probe (`POST /sources/check`) | **PASS** | Kiểm tra `synthetic_person.avi` trả `640×640 • 12.0 FPS • Frame #0` |
| Raw Preview JPEG không AI (`POST /previews`) | **PASS** | Hiển thị `overlayRendered=false`, ảnh CGI thật (`naturalWidth > 0`, giữ đúng tỷ lệ vuông `960×960`), dừng sạch trước khi chạy AI |
| Tạo + Bắt đầu phiên AI thật (`POST /sessions`, `/start`) | **PASS** | YOLO26n chạy thật trên `synthetic_person.avi`, ảnh preview JPEG hiển thị khung bao từ Backend (`Overlay vẽ từ Backend (Không vẽ chồng)`, `naturalWidth > 0`), `data-testid="video-overlay"` = 0 (không vẽ chồng) |
| WebSocket & Dừng phiên (`POST /stop`) | **PASS** | Kênh `/ws/v1/sessions/{uuid}` nhận `session.status`, `metrics.tick`, `frame.available`; dừng phiên chuyển sang `completed` sạch |
| Sessions & Events | **PASS** | Phiên thật hiển thị trên Sessions với UUID thật và trạng thái `Đã hoàn thành`; trang Event History kết nối `GET /api/v1/events` không lỗi |
| Analytics (số đo thật) | **PASS** | Hiển thị số đo thật từ phiên vừa chạy (`7.4 FPS`, `134.9 ms` Latency, `52.8 ms` Inference, `24` khung hình, biểu đồ `person: 24`) và giữ trung thực `Chưa có dữ liệu đánh giá thực nghiệm thật` |
| Reports | **PASS** | Hiển thị `Báo cáo Backend thật`, giới hạn khoa học từ server, bật `Chốt Snapshot`/`Xuất CSV`/`Xuất JSON`/`In báo cáo`, tắt `Xuất PDF (Chưa hỗ trợ)` |
| Settings (`GET/PATCH /settings` & `/models`) | **PASS** | Hiển thị `Runtime: CPU=OK • GPU=CUDA OK`, gửi `PATCH /api/v1/settings` cập nhật `confidenceThreshold=0.30` thành công |
| Responsive (1920, 1366, 768, 390) | **PASS** | Không tràn ngang (`scrollWidth - clientWidth <= 2`) trên cả Live Mode và Mock Mode |
| Camera điện thoại / webcam vật lý capture | **NOT TESTED** | Chưa bật `AEG_WEBCAM_ENABLED=true` và chưa có thiết bị/cảnh diễn tập vật lý được xác nhận |

## Liên quan
[[PHASE_4_FRONTEND_RESULTS]], [[FRONTEND_CAMERA_TEST]], [[PHASE_4_FRONTEND_BUGS]], [[PHASE_4_FRONTEND_HANDOFF]]
