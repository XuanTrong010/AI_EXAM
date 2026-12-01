---
title: "Đề xuất bổ sung Hợp đồng API từ Phase 3"
type: architecture
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
  - phase-3
---

# Đề xuất bổ sung Hợp đồng API từ Phase 3

> **Lưu ý quan trọng:** Đây là tài liệu **đề xuất** từ phía Frontend (Google Antigravity) nhằm làm rõ các trường dữ liệu và endpoint còn thiếu trong [[API_CONTRACT]] cho giai đoạn tích hợp Phase 4. Các đề xuất dưới đây **chưa phải hợp đồng API chính thức** và cần ChatGPT cùng Codex rà soát, phê duyệt trước khi cập nhật [[API_CONTRACT]].

## 1. Đối chiếu với API_CONTRACT hiện có
Hiện tại [[API_CONTRACT]] đã có:
- Đã triển khai: `GET /health` → `{"status":"ok","service":"ai-exam-guard"}`.
- Dự thảo REST: `POST /api/v1/sessions`, `GET /api/v1/sessions/{id}`, `POST /api/v1/sessions/{id}/stop`, `GET /api/v1/sessions/{id}/events`, `PATCH /api/v1/events/{id}/review`.
- Dự thảo WebSocket: `/ws/v1/sessions/{session_id}` với bản tin `event.created`.

## 2. Các endpoint đề xuất bổ sung (chưa phê duyệt)
| Phương thức / Đường dẫn đề xuất | Mục đích phục vụ giao diện | Ghi chú |
| --- | --- | --- |
| `GET /api/v1/dashboard/summary` | KPI tổng quan Dashboard (tổng phiên, phiên hoạt động, tổng quan sát, FPS/Latency TB, chuỗi hiệu năng) | Có thể gom từ nhiều endpoint hoặc cung cấp endpoint tổng hợp |
| `GET /api/v1/sessions` | Danh sách phiên có tìm kiếm (`search`), lọc `status`, phân trang (`page`, `page_size`) | Hiện mới có `GET /api/v1/sessions/{id}` |
| `PATCH /api/v1/sessions/{id}` | Chỉnh sửa tên phiên, mô hình cấu hình và ghi chú nghiên cứu | Phục vụ chức năng sửa phiên trên trang Sessions |
| `GET /api/v1/events` | Danh sách sự kiện toàn cục có lọc theo `session_id`, `event_type`, `review_status`, `search` | Hiện mới có `GET /api/v1/sessions/{id}/events` |
| `GET /api/v1/sessions/{id}/frame?offset_ms=...` | Metadata detection/pose theo mốc thời gian cho `VideoOverlay` | Trả tọa độ chuẩn hóa `[0..1]`, không truyền dữ liệu cá nhân |
| `GET /api/v1/analytics/performance` | Chuỗi FPS/Latency/Inference, thống kê lớp vật thể, CPU/GPU telemetry (nullable), kết quả đánh giá thực nghiệm thật | `realEvaluationResults` trả mảng rỗng khi chưa có benchmark |
| `GET /api/v1/reports` và `GET /api/v1/reports/{session_id}` | Tổng hợp báo cáo kỹ thuật theo phiên | Phục vụ trang Reports; có thể bổ sung `GET /api/v1/reports/{id}/pdf` ở Phase 4 |

## 3. Các trường dữ liệu đề xuất làm rõ
1. **Session**: `session_id`, `name`, `video_source` (chỉ nhận định danh trong allowlist), `started_at`, `ended_at`, `status` (`active|completed|stopped|error`), `model_name`, `compute_device` (`cpu|gpu`), `notes`, `total_frames`, `observation_count`, `avg_fps`, `avg_latency_ms`.
2. **ObservationEvent**: bổ sung `detected_objects` (`[{label, confidence, bbox_normalized}]`), `reviewer_note`, `reviewed_at`, `model_version`, giữ nguyên 4 trạng thái trung lập `unreviewed | confirmed_observation | dismissed | uncertain`.
3. **Pagination**: thống nhất cấu trúc phản hồi `{ items, total, page, page_size, total_pages }` hoặc `cursor` giữa Backend và Frontend.
4. **CORS cục bộ**: Backend cần bật CORS cho `http://127.0.0.1:5173` và `http://localhost:5173` khi tích hợp ở Phase 4.

## Liên quan
[[API_CONTRACT]], [[FRONTEND_ARCHITECTURE]], [[REST_API]], [[PHASE_3_HANDOFF]], [[PHASE_3_DECISIONS]]
