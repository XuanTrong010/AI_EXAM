---
title: "Danh sách nhiệm vụ Phase 3 — Frontend"
type: task-index
status: done
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - task-index
  - phase-3
---

# Danh sách nhiệm vụ Phase 3 — Frontend

Owner: Google Antigravity (`feature/frontend`). Phạm vi: chỉ `frontend/` và tài liệu riêng Phase 3 trong `docs/`. Không chỉnh sửa `ai_engine/`, `backend/` hay nhật ký chung của Phase 0/1.

## Tiến độ 13 nhiệm vụ Phase 3
- [x] **Nhiệm vụ 1 — Design System**: Bảng màu SaaS tối giản, Typography, Light/Dark Mode (`ThemeProvider`), Toast, Button, Input, Select, Textarea, Switch, Card, Badge, Modal, Tooltip, Table, Pagination, Skeleton, EmptyState, ErrorState, MockDataNotice.
- [x] **Nhiệm vụ 2 — Dashboard tổng quan**: 7 thẻ KPI kỹ thuật, biểu đồ hiệu năng (FPS/Latency), biểu đồ sự kiện theo thời gian, bảng phiên gần đây, đánh dấu rõ Mock Data, không có bảng xếp hạng hay tỷ lệ gian lận.
- [x] **Nhiệm vụ 3 — Live Monitoring**: Cảnh diễn tập tổng hợp + chọn video cục bộ (không tự bật webcam, không upload ngoài), trình phát Play/Pause/Stop/Seek, `VideoOverlay` độc lập dùng `ResizeObserver` cho Bounding Box, nhãn + Confidence, Pose Skeleton, HUD FPS/Latency và luồng WebSocket mô phỏng.
- [x] **Nhiệm vụ 4 — Quản lý phiên thử nghiệm (Sessions)**: Danh sách, tìm kiếm, lọc trạng thái, phân trang, tạo mới có kiểm tra consent & chống path traversal, xem chi tiết, sửa, dừng phiên.
- [x] **Nhiệm vụ 5 — Lịch sử sự kiện (Event History)**: Tìm kiếm, lọc đa tiêu chí, phân trang, modal xem xét theo 4 nhãn trung lập (`Chưa xem xét`, `Đã xem xét`, `Bỏ qua`, `Cần kiểm tra thêm`) và ghi chú thủ công.
- [x] **Nhiệm vụ 6 — Analytics**: Biểu đồ FPS/Latency/Inference, thống kê lớp vật thể, trạng thái chờ telemetry CPU/GPU, trạng thái trung thực chưa có dữ liệu đánh giá thực nghiệm thật (Precision/Recall/F1/mAP) cùng công tắc tùy chọn xem bố cục mẫu minh họa.
- [x] **Nhiệm vụ 7 — Reports**: Chọn phiên, thống kê quan sát & hiệu năng, xem trước báo cáo, bố cục in (`@media print`), xuất CSV cục bộ (UTF-8 BOM, chống công thức Excel), nút Xuất PDF gắn nhãn rõ chờ Backend.
- [x] **Nhiệm vụ 8 — Settings**: Light/Dark Mode, chọn mô hình/CPU-GPU/Input size, kiểm tra hợp lệ Confidence threshold (0.10–0.95), bật/tắt overlay, chính sách quyền riêng tư cố định, chọn Mock/Live API Mode (chỉ lưu tùy chọn UI không nhạy cảm vào LocalStorage).
- [x] **Nhiệm vụ 9 — About**: Mục tiêu, kiến trúc, công nghệ, vai trò 4 AI, giới hạn hệ thống, quyền riêng tư và giải thích nhận diện vật thể ≠ kết luận gian lận.
- [x] **Nhiệm vụ 10 — API Service & Mock API**: Tách `ExamGuardApiClient` / `RealtimeClient`, `MockApiService`, `RealApiService` (Fetch + Timeout + AbortController), `MockWebSocketClient`, `RealWebSocketClient` (backoff + khử trùng `event_id`).
- [x] **Nhiệm vụ 11 — Responsive & Accessibility**: Đã kiểm chứng trên 1920×1080, 1366×768, 768×1024 và 390×844 không tràn ngang, điều khiển bàn phím, Escape đóng modal, `prefers-reduced-motion`.
- [x] **Nhiệm vụ 12 — Kiểm thử**: `tsc --noEmit`, `eslint`, 20/20 test Vitest + RTL, 2/2 Playwright E2E trên Chrome thật (9 ảnh chụp đã kiểm tra trực quan), Production Build thành công.
- [x] **Nhiệm vụ 13 — Cập nhật Obsidian**: 8 ghi chú kiến thức mới tại `docs/03_Knowledge/` và 9 tài liệu riêng Phase 3, xác minh tự động bằng `scripts/validate_vault.py`.

## Liên quan
[[PHASE_3_PROGRESS]], [[PHASE_3_RESULTS]], [[PHASE_3_HANDOFF]], [[PHASE_3_DECISIONS]], [[PHASE_3_CHANGELOG]]
