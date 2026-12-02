---
title: "Tiến độ tích hợp Phase 4 — Bước 1 & Bước 2"
type: dashboard
status: ready_for_qa
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - dashboard
  - phase-4
---

# Tiến độ tích hợp Phase 4 — Bước 1 & Bước 2

## Trạng thái hiện tại
- **Phase 4 – Bước 1 (Codex — AI Engine & Backend 0.4.0 trên `integration/phase-4`):** `READY_FOR_FRONTEND_INTEGRATION` (đã đối chiếu trực tiếp từ worktree Codex: 33 REST operations, WebSocket, 123 PASS, 0 FAIL, 0 SKIP, 6 test model thật).
- **Phase 4 – Bước 2 (Google Antigravity — Tích hợp Frontend trên `feature/frontend`):** **`READY_FOR_QA`** — sẵn sàng bàn giao cho Claude Code kiểm thử và nghiệm thu độc lập. Không tự chuyển sang Phase 5.

> Ghi chú phối hợp Git: Tài liệu `PHASE_4_PROGRESS.md` của Codex nằm trên nhánh `integration/phase-4`; khi người phụ trách hợp nhất `feature/frontend` và `integration/phase-4`, cần giữ nguyên cả bảng bước 1 của Codex và bảng bước 2 dưới đây.

## Checklist tiêu chí bàn giao Phase 4 – Bước 2 (Frontend)
- [x] Frontend khởi chạy thành công (`npm.cmd run dev` trên `http://127.0.0.1:5173`).
- [x] Backend 0.4.0 thật được kết nối (`GET /health` OK, CORS chuẩn, đồng bộ đầy đủ các REST endpoint cần thiết).
- [x] Bộ chọn nguồn video & camera DirectShow (`SourceSelector`) hoạt động; không tự kích hoạt camera.
- [x] Preview JPEG/MJPEG hoạt động cả cho nguồn thô không AI (`overlayRendered=false`) lẫn phiên AI (`X-Overlay-Rendered=true`, không vẽ chồng Bounding Box).
- [x] WebSocket `/ws/v1/sessions/{id}` hoạt động với discriminated union, `ping`-only và bù REST khi reconnect.
- [x] Cả 8 trang chính (`Dashboard`, `Monitoring`, `Sessions`, `Events`, `Analytics`, `Reports`, `Settings`, `About`) kết nối Backend thật; không tự fallback sang Mock Mode khi Backend lỗi; không hiển thị kết quả thực nghiệm giả.
- [x] Luồng xử lý video thật (`synthetic_person.avi` + YOLO26n) đã được kiểm chứng trực tiếp trên trình duyệt Chrome qua Playwright E2E (4/4 specs PASS).
- [x] `typecheck`, `eslint` (0 lỗi, 0 cảnh báo), 23/23 Vitest unit/component/integration tests và Production Build (`tsc -b && vite build`) thành công.
- [x] Capture camera điện thoại / webcam vật lý được ghi trung thực `NOT TESTED` tại [[FRONTEND_CAMERA_TEST]].
- [x] Không còn lỗi nghiêm trọng cản trở luồng chính.
- [x] Obsidian Vault đã cập nhật và vượt qua kiểm tra tự động.
- [x] Có tài liệu bàn giao đầy đủ cho Claude Code tại [[PHASE_4_FRONTEND_HANDOFF]].

## Liên kết tài liệu Phase 4 (Frontend)
| Nhóm | Tài liệu |
| --- | --- |
| Kiến trúc tích hợp | [[FRONTEND_INTEGRATION]], [[FRONTEND_ARCHITECTURE]] |
| Kết quả kiểm thử & E2E | [[PHASE_4_FRONTEND_RESULTS]], [[PHASE_4_E2E_RESULTS]], [[FRONTEND_CAMERA_TEST]] |
| Nhật ký & Bàn giao | [[PHASE_4_FRONTEND_CHANGELOG]], [[PHASE_4_FRONTEND_BUGS]], [[PHASE_4_FRONTEND_HANDOFF]] |

Xem thêm: [[HOME]], [[PHASE_3_PROGRESS]], [[ANTIGRAVITY]]
