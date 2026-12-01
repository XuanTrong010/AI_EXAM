---
title: "TypeScript"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# TypeScript

## Khái niệm
TypeScript là tập mở rộng có kiểu tĩnh (static typing) của JavaScript, biên dịch về JavaScript chuẩn để chạy trên trình duyệt. Hệ thống kiểu giúp phát hiện lỗi sai tên trường, thiếu thuộc tính hoặc sai kiểu dữ liệu ngay lúc phát triển trước khi chạy ứng dụng.

## Ví dụ minh họa
```ts
export type ReviewStatus =
  | 'unreviewed'
  | 'confirmed_observation'
  | 'dismissed'
  | 'uncertain';

export interface ObservationEvent {
  eventId: string;
  sessionId: string;
  startOffsetMs: number;
  confidence: number;
  reviewStatus: ReviewStatus;
}
```
Nhờ union type `ReviewStatus`, trình biên dịch ngăn chặn mọi trạng thái sai ngữ nghĩa hoặc gắn nhãn gian lận ngoài hợp đồng.

## Vai trò trong dự án
TypeScript ở chế độ `strict: true` định nghĩa toàn bộ mô hình dữ liệu trong `frontend/src/types/domain.ts` và hợp đồng dịch vụ `ExamGuardApiClient` trong `frontend/src/types/api.ts`, đảm bảo `MockApiService` và `RealApiService` hoàn toàn tương thích khi chuyển đổi ở Phase 4.

## Hạn chế
- Kiểm tra kiểu chỉ diễn ra lúc biên dịch (compile-time), không thay thế việc kiểm tra dữ liệu thực tế từ Backend lúc chạy (runtime validation).
- Cần giữ cấu hình `tsconfig` tách biệt giữa mã chạy trên trình duyệt (`tsconfig.app.json`) và mã cấu hình/Playwright chạy trên Node (`tsconfig.node.json`).

## Tài liệu tham khảo
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html). Truy cập ngày 2026-12-01.

## Liên quan
[[React]], [[REST_API]], [[Mock_API]], [[FRONTEND_ARCHITECTURE]], [[PHASE_3_CONTRACT_PROPOSALS]]
