---
title: "Kết quả kiểm thử Phase 3 — Frontend"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
  - phase-3
---

# Kết quả kiểm thử Phase 3 — Frontend

## Môi trường kiểm thử thực tế
- Hệ điều hành: Windows (PowerShell, không thay đổi ExecutionPolicy, chạy qua `npm.cmd`).
- Runtime: Node.js `v26.13.0`, npm `11.20.0`.
- Trình duyệt kiểm thử E2E: Google Chrome cài sẵn trên máy (chạy qua Playwright `channel: 'chrome'`).
- Nhánh Git: `feature/frontend`.

## Bảng lệnh và kết quả thực tế (ngày 2026-12-01)
| Hạng mục | Lệnh thực thi | Kết quả thực tế |
| --- | --- | --- |
| Cài đặt dependency | `npm.cmd install` + `npm.cmd install -D @playwright/test` | Thành công, **0 vulnerabilities** |
| TypeScript check | `npm.cmd run typecheck` (`tsc --noEmit`) | **PASS** — 0 lỗi |
| ESLint | `npm.cmd run lint` (`eslint .`) | **PASS** — 0 lỗi, 0 cảnh báo |
| Unit / Component / Integration | `npm.cmd run test` (`vitest run`) | **PASS** — 3/3 test files, **20/20 tests passed** (2.99s) |
| Trình duyệt thật E2E & Responsive | `npm.cmd run test:e2e` (`playwright test`) | **PASS** — **2/2 specs passed** (8.0s), 0 console error, 0 page error, 0 tràn ngang tại 1920×1080, 1366×768, 768×1024 và 390×844 |
| Production Build | `npm.cmd run build` (`tsc -b && vite build`) | **PASS** — build xong trong 235ms (`dist/index.html` 0.76 kB, CSS 44.64 kB / 8.12 kB gzip, JS 869.76 kB / 250.65 kB gzip) |
| Kiểm tra Obsidian Vault | `.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py` | **PASS** — 90 notes, 693 wikilinks, 8 canvas nodes, 5 edges, **0 lỗi** |

## Phạm vi kiểm thử đã thực hiện
1. **Unit & Mock/Real API (`tests/unit/utilsAndMockApi.test.ts` — 10 tests):** Định dạng `offset_ms`, confidence, metric trung thực, chống công thức Excel và UTF-8 BOM trong CSV, vòng đời phiên (tạo/sửa/dừng), từ chối thiếu consent, lọc & xem xét sự kiện, mảng đánh giá thật rỗng trong Mock Mode, hủy yêu cầu bằng `AbortSignal`, đọc `GET /health` và xử lý HTTP 503 ở `RealApiService`.
2. **Component & Overlay (`tests/components/designSystemAndOverlay.test.tsx` — 3 tests):** Chuyển Dark/Light Mode + lưu `localStorage`, lọc Bounding Box theo ngưỡng confidence và bật/tắt Pose Skeleton trên `VideoOverlay` độc lập, đóng Modal bằng phím `Escape`.
3. **Integration & Navigation (`tests/integration/appNavigationAndFlows.test.tsx` — 7 tests):** Dashboard Mock Data & Error State + nút Thử tải lại, điều hướng Sidebar, validation form Tạo phiên, cập nhật trạng thái xem xét Event History, trạng thái chưa có dữ liệu thực nghiệm thật ở Analytics, validation Confidence threshold ở Settings, phân biệt Xuất CSV (enabled) và Xuất PDF (disabled) ở Reports.
4. **Trình duyệt thật Playwright (`tests/e2e/frontend-e2e.spec.ts` — 2 specs):** Kiểm tra trực tiếp toàn bộ 8 trang, Dark/Light Mode, thu gọn Sidebar, phát/tạm dừng/dừng video diễn tập, bật/tắt Pose Skeleton, tạo phiên + mở/đóng modal, xem xét sự kiện, bật mẫu bố cục Analytics, kiểm tra Reports/Settings/About và kiểm tra không tràn ngang trên 4 kích thước màn hình; đã xem trực quan các ảnh chụp màn hình.

## Kiểm thử chưa thể thực hiện ở Phase 3
- Kiểm thử kết nối end-to-end với Backend `/api/v1/*`, WebSocket thật và luồng AI YOLO/MediaPipe thật (thuộc phạm vi Phase 4 khi Backend và Phase 1 hoàn chỉnh).
- Công cụ `webview_browser` nội bộ báo `BROWSER_HOST_UNSUPPORTED` (đã thay thế bằng kiểm thử trình duyệt Chrome thật qua Playwright).

## Liên quan
[[TEST_RESULTS]], [[PHASE_3_PROGRESS]], [[PHASE_3_BUGS]], [[PHASE_3_HANDOFF]]
