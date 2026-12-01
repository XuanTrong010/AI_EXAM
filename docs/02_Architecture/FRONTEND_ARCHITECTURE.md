---
title: "Kiến trúc Frontend Phase 3"
type: architecture
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
  - phase-3
---

# Kiến trúc Frontend Phase 3

## Mục tiêu kiến trúc
Xây dựng toàn bộ giao diện quản lý và nghiên cứu cho AI Exam Guard trong `frontend/` chạy độc lập bằng Mock API ở Phase 3, đồng thời tách biệt hoàn toàn lớp dữ liệu để chuyển sang Backend FastAPI thật ở Phase 4 mà không cần viết lại component giao diện.

## Phân tầng thư mục
```text
frontend/
├── public/                 # Favicon SVG
├── src/
│   ├── components/
│   │   ├── ui/             # Design System (Button, Card, Badge, Modal, Pagination, States, FormControls, Tooltip)
│   │   ├── layout/         # AppLayout, Sidebar thu gọn, Header thống nhất
│   │   ├── dashboard/      # StatCard, StatusBadges
│   │   ├── monitoring/     # SyntheticExamCanvas, VideoOverlay độc lập
│   │   ├── charts/         # PerformanceChart, EventsTimelineChart, ObjectClassChart (Recharts)
│   │   └── tables/         # Table responsive có cuộn ngang
│   ├── pages/              # 8 trang: Dashboard, Monitoring, Sessions, Events, Analytics, Reports, Settings, About
│   ├── services/
│   │   ├── api/            # httpClient (Fetch + Timeout + AbortController), RealApiService, RealWebSocketClient
│   │   └── mock/           # mockData tổng hợp, MockApiService, MockWebSocketClient
│   ├── contexts/           # ThemeContext, ToastContext, AppContext
│   ├── hooks/              # useAsyncData (hỗ trợ AbortController)
│   ├── types/              # domain.ts, api.ts (ExamGuardApiClient, RealtimeClient)
│   ├── config/             # env.ts, navigation.ts
│   ├── routes/             # AppRoutes.tsx
│   ├── utils/              # cn.ts, format.ts, csv.ts, storage.ts
│   └── styles/             # index.css (Tailwind CSS v4 + Dark Mode + @media print)
└── tests/                  # Unit, Component, Integration (Vitest/RTL) và E2E (Playwright)
```

## Thiết kế tách biệt dữ liệu và giao diện
1. Tất cả các trang lấy `apiClient` và `realtimeClient` từ `AppContext`, chỉ phụ thuộc vào interface `ExamGuardApiClient` và `RealtimeClient`.
2. `MockApiService` và `RealApiService` dùng chung kiểu dữ liệu `domain.ts`. Khi chuyển sang Live Backend (Phase 4), chỉ cần cấu hình `.env` (`VITE_USE_MOCK_API=false`) hoặc đổi chế độ trong trang Cài đặt và cập nhật adapter nếu hợp đồng thay đổi.
3. Không tự động chuyển từ Mock Mode sang Live Mode khi Backend chưa sẵn sàng.

## Thiết kế Video Overlay độc lập
- `VideoOverlay` (`src/components/monitoring/VideoOverlay.tsx`) tách biệt hoàn toàn khỏi trình phát video (`SyntheticExamCanvas` hoặc thẻ `<video>` cục bộ).
- Tọa độ Bounding Box và Pose Landmark dùng hệ quy chiếu chuẩn hóa `[0..1]`; `ResizeObserver` đo kích thước thực tế của vùng chứa 16:9 để vẽ lại SVG chính xác trên mọi kích thước màn hình.
- Không tự bật webcam, không tải video cục bộ lên máy chủ ngoài.

## Lưu trữ cục bộ và quyền riêng tư
- `localStorage` chỉ lưu `ai_exam_guard_theme_v1`, `ai_exam_guard_ui_settings_v1` và `ai_exam_guard_sidebar_collapsed_v1` (tùy chọn giao diện không nhạy cảm).
- Tuyệt đối không lưu token bí mật, video hay thông tin cá nhân.

## Liên quan
[[ARCHITECTURE]], [[API_CONTRACT]], [[PHASE_3_CONTRACT_PROPOSALS]], [[Frontend_Architecture]], [[Design_System]], [[Mock_API]], [[PHASE_3_DECISIONS]]
