---
title: "Nhật ký thay đổi Frontend Phase 4"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-4
---

# Nhật ký thay đổi Frontend Phase 4

## [0.4.0] — 2026-12-01 (Nhánh `feature/frontend` — Tích hợp Backend 0.4.0)

### Đã bổ sung và tích hợp
- **Đồng bộ Schema Backend 0.4.0 (`src/types/domain.ts`, `src/types/api.ts`)**:
  - Cập nhật `SessionStatus` theo 6 trạng thái thật (`created`, `starting`, `running`, `stopping`, `completed`, `failed`), `AiModelOption` (`yolo26n`, `pose-lite`, `combined`), `ProcessingSettings`, `ModelsCatalog`, `SourceItem`, `CamerasInventory`, `SourceCheckResult`, `PreviewState`, `PreviewFrameData`, `MetricSample` và discriminated union 7 loại thông điệp `WebSocketMessage`.
- **Hoàn thiện lớp API & WebSocket (`src/services/api/`)**:
  - Bổ sung `fetchJpegFrame` đọc ảnh JPEG + 5 CORS frame headers (`X-Frame-Index`, `X-Offset-Ms`, `X-Frame-Width`, `X-Frame-Height`, `X-Overlay-Rendered`).
  - Kết nối đầy đủ các REST endpoint Backend 0.4.0 (`sources`, `cameras`, `sources/check`, `previews`, `sessions/start`, `models`, `settings`, `metrics`, `reports/snapshots`, `reports/export`).
  - Nâng cấp `RealWebSocketClient` chỉ gửi text `"ping"`, dừng reconnect cho mã đóng `4403`/`4404`/`4429`/`1009`, và kích hoạt `onGapDetected` để bù lịch sử REST.
  - Đổi mặc định `VITE_USE_MOCK_API=false`, giữ Mock Mode chủ động và đảm bảo không tự chuyển sang Mock Mode khi Backend lỗi.
- **Nguồn video, Camera & Giám sát trực tiếp (`SourceSelector.tsx`, `MonitoringPage.tsx`)**:
  - Thêm bộ chọn nguồn allowlist + camera DirectShow Windows, probe `/sources/check`, preview không AI JPEG/MJPEG có nút dừng trước khi chạy AI.
  - Kết nối Live Monitoring với phiên UUID thật, JPEG/MJPEG preview thật giữ đúng tỷ lệ (`object-contain`), hỗ trợ Fullscreen, hiển thị số lượng đối tượng & danh sách nhiều Bounding Box, **không vẽ `VideoOverlay` trùng lặp** khi `X-Overlay-Rendered=true`, và xóa sạch state cũ khi đổi phiên.
- **Kết nối đầy đủ 8 trang**: Cập nhật `Dashboard`, `Monitoring`, `Sessions`, `Events`, `Analytics`, `Reports`, `Settings`, `About` giữ nguyên Design System Phase 3.
- **Kiểm thử**: Mở rộng unit/integration test lên 23 tests và bổ sung bộ E2E thật `tests/e2e/phase4-live.spec.ts` chạy với Backend 0.4.0.

### Lỗi đã phát hiện và sửa ngay trong quá trình kiểm thử E2E
- Sửa race condition khởi tạo `formSource` trong modal Tạo phiên (`SessionsPage.tsx`) khi người dùng mở modal trước lúc `listSources()` hoàn tất.
- Sửa dependency trong `useEffect` polling của `SourceSelector.tsx` (dùng `previewId` + cờ chạy thay vì cả object `previewState`) để không hủy bỏ lượt tải ảnh JPEG thô.

## Liên quan
[[PHASE_3_CHANGELOG]], [[PHASE_4_FRONTEND_BUGS]], [[PHASE_4_FRONTEND_RESULTS]], [[PHASE_4_FRONTEND_HANDOFF]]
