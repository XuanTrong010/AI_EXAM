---
title: "Phân tích sự kiện theo thời gian"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# Phân tích sự kiện theo thời gian

## Khái niệm
Nhận diện hành động dùng chuỗi frame hoặc điểm khớp. Dự án ưu tiên quy tắc thời gian đơn giản cho các quan sát trung lập trước khi nghiên cứu mô hình phức tạp.

## Nguyên lý hoạt động
Gom observation theo cửa sổ thời gian, yêu cầu độ bền, dùng hysteresis (ngưỡng bật/tắt khác nhau) và cooldown (thời gian chờ) để giảm lặp.

## Ưu điểm
Quy tắc dễ giải thích và kiểm tra trên clip ngắn.

## Nhược điểm
Ngưỡng không tự tổng quát sang mọi phòng; frame mất hoặc tốc độ phát khác có thể gây sai nếu dùng số frame thay thời gian.

## Vai trò trong dự án
Gom phone_visible thành khoảng thời gian; không đặt nhãn gian lận theo động tác.

## Ví dụ minh họa
Ví dụ giả định, chưa chọn ngưỡng: chỉ mở sự kiện sau quan sát liên tiếp trong T mili giây; kết thúc sau khoảng mất quan sát được quy định.

## Tài liệu tham khảo
[Carreira và Zisserman, I3D/Kinetics](https://arxiv.org/abs/1705.07750). Truy cập ngày 2026-12-01.

## Liên quan
[[Pose_Estimation]], [[Object_Detection]], [[DATA_FLOW]], [[EXPERIMENTS]]
