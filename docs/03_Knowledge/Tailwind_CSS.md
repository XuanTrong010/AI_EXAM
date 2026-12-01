---
title: "Tailwind CSS"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# Tailwind CSS

## Khái niệm
Tailwind CSS là framework CSS theo hướng utility-first, cung cấp các lớp tiện ích nguyên tử (spacing, màu sắc, typography, lưới responsive, trạng thái focus/hover và Dark Mode) để xây dựng giao diện trực tiếp mà không phải duy trì nhiều tệp CSS rời rạc.

## Ví dụ minh họa
```tsx
<div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
  Nội dung thẻ SaaS tương thích cả Light Mode và Dark Mode
</div>
```
Trong Tailwind CSS v4 (`@tailwindcss/vite`), cấu hình Dark Mode theo lớp `.dark` được khai báo ngắn gọn bằng `@custom-variant dark (&:where(.dark, .dark *));`.

## Vai trò trong dự án
Tailwind CSS v4 xây dựng toàn bộ hệ thống lưới responsive (Desktop 1920px, Laptop 1366px, Tablet 768px, Mobile 390px), Dark/Light Mode, vòng tiêu điểm bàn phím (`focus-visible`) và quy tắc in ấn (`@media print`) cho trang Báo cáo của AI Exam Guard.

## Hạn chế
- Chuỗi `className` dài có thể khó đọc nếu không đóng gói vào các component tái sử dụng trong `components/ui/`.
- Cần kỷ luật sử dụng bảng màu nhất quán (trung tính Slate + nhấn Blue), tránh lạm dụng gradient hoặc phối màu tùy tiện làm giảm độ tương phản.

## Tài liệu tham khảo
- [Tailwind CSS Documentation](https://tailwindcss.com/docs). Truy cập ngày 2026-12-01.

## Liên quan
[[Design_System]], [[React]], [[Frontend_Architecture]], [[FRONTEND_ARCHITECTURE]]
