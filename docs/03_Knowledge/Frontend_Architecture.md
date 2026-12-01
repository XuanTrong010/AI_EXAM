---
title: "Kiến trúc Frontend (Khái niệm)"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# Kiến trúc Frontend (Khái niệm)

## Khái niệm
Kiến trúc Frontend phân tầng (Layered Component Architecture) tách ứng dụng web thành các lớp độc lập: tầng giao diện nguyên tử (`components/ui`), tầng bố cục (`components/layout`), tầng trang nghiệp vụ (`pages`), tầng quản lý trạng thái/hook (`contexts`, `hooks`), tầng hợp đồng kiểu dữ liệu (`types`) và tầng giao tiếp dịch vụ (`services`).

## Ví dụ minh họa
```text
Page (SessionsPage)
  └─> Hook (useAsyncData)
        └─> Context (AppContext -> apiClient: ExamGuardApiClient)
              ├─> MockApiService (Phase 3)
              └─> RealApiService (Phase 4)
```
Component trang chỉ làm việc qua `ExamGuardApiClient`, hoàn toàn không biết dữ liệu đến từ Mock hay FastAPI Backend.

## Vai trò trong dự án
Giữ mã nguồn `frontend/` gọn gàng, dễ bảo trì cho sinh viên đại học và dễ chuyển từ Mock Mode sang Live API Mode ở Phase 4 mà không phải viết lại giao diện. Đặc biệt, `VideoOverlay` được thiết kế tách khỏi trình phát video để tọa độ Bounding Box và Pose Skeleton luôn chính xác khi đổi kích thước màn hình.

## Hạn chế
- Nếu không tuân thủ ranh giới tầng (ví dụ gọi `fetch` trực tiếp trong component hoặc hardcode mảng mock trong JSX), cấu trúc sẽ nhanh chóng rối và khó kiểm thử.

## Tài liệu tham khảo
- [Bulletproof React Architecture Guide](https://github.com/alan2207/bulletproof-react). Truy cập ngày 2026-12-01.

## Liên quan
[[FRONTEND_ARCHITECTURE]], [[React]], [[Design_System]], [[Mock_API]], [[ARCHITECTURE]]
