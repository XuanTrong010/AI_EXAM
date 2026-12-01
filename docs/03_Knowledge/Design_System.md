---
title: "Design System"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# Design System

## Khái niệm
Design System là tập hợp thống nhất các quy chuẩn thị giác (bảng màu, typography, khoảng cách, bo góc, bóng đổ) và thư viện thành phần giao diện tái sử dụng (`Button`, `Input`, `Select`, `Card`, `Badge`, `Modal`, `Table`, `Pagination`, `Toast`, `Skeleton`, `EmptyState`, `ErrorState`) giúp toàn bộ sản phẩm nhất quán và dễ tiếp cận.

## Ví dụ minh họa
- Bảng màu trung tính `Slate` làm nền, `Blue` làm màu tương tác chính, `Emerald/Amber/Rose/Violet` dùng có mục đích cho trạng thái và nhãn `Mock Data`.
- Hỗ trợ chuyển đổi tức thì giữa Light Mode và Dark Mode thông qua `ThemeProvider`, đồng thời tôn trọng tùy chọn giảm chuyển động (`prefers-reduced-motion`).

## Vai trò trong dự án
Cung cấp ngôn ngữ thiết kế phong cách SaaS Dashboard hiện đại, tối giản, dễ đọc trên máy tính nghiên cứu (1920×1080, 1366×768) và tương thích tốt với Tablet/Mobile. Tất cả biểu mẫu đều có `label` gắn `htmlFor`, modal đóng bằng phím `Escape` và các nút có trạng thái `focus-visible`.

## Hạn chế
- Cần duy trì kỷ luật dùng đúng component trong `src/components/ui/` khi thêm tính năng mới ở Phase 4 để tránh phát sinh kiểu dáng lệch chuẩn.

## Tài liệu tham khảo
- [WCAG 2.1 Accessibility Guidelines](https://www.w3.org/TR/WCAG21/). Truy cập ngày 2026-12-01.
- [Tailwind CSS Theme & Design Tokens](https://tailwindcss.com/docs/theme). Truy cập ngày 2026-12-01.

## Liên quan
[[Tailwind_CSS]], [[React]], [[Frontend_Architecture]], [[FRONTEND_ARCHITECTURE]], [[PHASE_3_DECISIONS]]
