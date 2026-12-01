---
title: "React"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# React

## Khái niệm
React là thư viện JavaScript/TypeScript xây dựng giao diện người dùng theo mô hình thành phần (component-based) và luồng dữ liệu một chiều. Mỗi component là một hàm nhận `props`, quản lý trạng thái cục bộ qua Hooks (`useState`, `useEffect`, `useContext`, `useMemo`) và trả về cấu trúc UI mô tả trạng thái hiện tại.

## Ví dụ minh họa
```tsx
function ReviewCounter({ unreviewed }: { unreviewed: number }) {
  return (
    <span className="text-xs font-medium">
      Còn {unreviewed} sự kiện chưa xem xét
    </span>
  );
}
```
Trong dự án, hook tùy chỉnh `useAsyncData` kết hợp `useEffect` với `AbortController` giúp tự động hủy yêu cầu mạng cũ khi người dùng chuyển trang hoặc thay đổi bộ lọc.

## Vai trò trong dự án
React 19 là nền tảng giao diện của `frontend/` trong Phase 3, kết hợp với React Router để điều hướng 8 trang chức năng (Dashboard, Live Monitoring, Sessions, Events, Analytics, Reports, Settings, About) và Context API cho Theme, Toast và trạng thái kết nối API.

## Hạn chế
- React chỉ chịu trách nhiệm tầng hiển thị (View); định tuyến, gọi API, biểu đồ và kiểm thử cần phối hợp thêm các thư viện bổ trợ.
- Lạm dụng Context hoặc render lại cây lớn không kiểm soát có thể làm chậm giao diện cập nhật tần suất cao (ví dụ khung hình Live Monitoring), nên cần tách riêng vòng lặp canvas và `VideoOverlay`.

## Tài liệu tham khảo
- [React Official Documentation](https://react.dev/). Truy cập ngày 2026-12-01.
- [React Router Documentation](https://reactrouter.com/). Truy cập ngày 2026-12-01.

## Liên quan
[[TypeScript]], [[Frontend_Architecture]], [[Design_System]], [[FRONTEND_ARCHITECTURE]], [[PHASE_3_PROGRESS]]
