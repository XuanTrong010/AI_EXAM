---
title: "Nhật ký thay đổi Phase 3 — Frontend"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-3
---

# Nhật ký thay đổi Phase 3 — Frontend

## [0.3.0] — 2026-12-01 (Nhánh `feature/frontend`)

### Đã thêm mới
- Khởi tạo ứng dụng Frontend trong `frontend/` với React 19, TypeScript 5.8, Vite 8, Tailwind CSS v4, React Router 7, Lucide Icons, Recharts 3, Vitest 5, React Testing Library và Playwright.
- Xây dựng Design System (`src/components/ui/`, `src/components/tables/`, `src/components/layout/`) hỗ trợ Light/Dark Mode, Sidebar thu gọn, Toast, Modal, Pagination, Skeleton, Empty/Error State và `@media print`.
- Xây dựng tầng API tách biệt (`src/types/`, `src/services/api/`, `src/services/mock/`, `src/contexts/AppContext.tsx`) gồm `MockApiService`, `RealApiService` (Fetch + Timeout + AbortController), `MockWebSocketClient` và `RealWebSocketClient`.
- Xây dựng 8 trang hoàn chỉnh: Dashboard (`/`), Live Monitoring (`/monitoring`) với `VideoOverlay` độc lập + `SyntheticExamCanvas`, Sessions (`/sessions`), Event History (`/events`), Analytics (`/analytics`), Reports (`/reports`) có xuất CSV và in báo cáo, Settings (`/settings`) và About (`/about`).
- Viết bộ kiểm thử tự động: 20 bài unit/component/integration test (`tests/unit`, `tests/components`, `tests/integration`) và 2 kịch bản E2E Playwright (`tests/e2e/frontend-e2e.spec.ts`).
- Bổ sung 8 ghi chú kiến thức Frontend trong `docs/03_Knowledge/` và 9 tài liệu riêng Phase 3 trong `docs/`.

### Đã điều chỉnh trong quá trình kiểm thử
- Sửa 2 import thừa tại `SessionsPage.tsx`, tách `NAV_ITEMS` sang `src/config/navigation.ts` để `eslint` đạt 0 lỗi, 0 cảnh báo.
- Tắt hoạt ảnh vẽ chậm (`isAnimationActive={false}`) trên biểu đồ Recharts sau khi kiểm tra ảnh chụp thực tế để biểu đồ hiển thị trọn vẹn ngay lập tức.
- Tách `tests/e2e` sang `tsconfig.node.json` để `tsc -b && vite build` biên dịch không lỗi.

## Liên quan
[[PHASE_3_PROGRESS]], [[PHASE_3_DECISIONS]], [[PHASE_3_RESULTS]], [[CHANGELOG]]
