---
title: "Mock API"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# Mock API

## Khái niệm
Mock API là lớp giả lập phản hồi dịch vụ phía máy chủ ngay tại tầng client hoặc máy chủ giả lập, cài đặt chung một interface với API thật để đội ngũ Frontend có thể phát triển và kiểm thử song song khi Backend chưa hoàn tất.

## Ví dụ minh họa
```ts
export function getApiClient(mode: ApiMode): ExamGuardApiClient {
  return mode === 'live' ? realApiInstance : mockApiInstance;
}
```
Trong `MockApiService`, mọi thao tác tạo phiên, chỉnh sửa, dừng phiên và lưu trạng thái xem xét sự kiện đều cập nhật trực tiếp trạng thái bộ nhớ giả lập và hỗ trợ `AbortSignal` cùng mô phỏng lỗi (`setSimulatedError`) để kiểm thử Error State.

## Vai trò trong dự án
Giúp Phase 3 (Google Antigravity) phát triển độc lập song song với Phase 1 (Codex) mà không chạm vào `backend/` hay `ai_engine/`. Tất cả dữ liệu giả lập đều gắn cờ `isMock: true` và hiển thị nhãn **Mock / Demo Data** rõ ràng; riêng các chỉ số nghiên cứu khoa học (Precision, Recall, F1, mAP) giữ rỗng ở dữ liệu thật để không bịa kết quả thực nghiệm.

## Hạn chế
- Dữ liệu Mock chỉ tồn tại trong bộ nhớ phiên trình duyệt hiện tại và mất khi tải lại trang.
- Mock API không phát hiện được lỗi CORS, lỗi xác thực hoặc sai khác schema phía Backend thật; cần kiểm thử tích hợp thực tế ở Phase 4.

## Tài liệu tham khảo
- [Martin Fowler — Test Double](https://martinfowler.com/bliki/TestDouble.html). Truy cập ngày 2026-12-01.

## Liên quan
[[REST_API]], [[TypeScript]], [[Frontend_Architecture]], [[PHASE_3_CONTRACT_PROPOSALS]], [[PHASE_3_DECISIONS]]
