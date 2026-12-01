---
title: "Thị giác máy tính"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# Thị giác máy tính

## Khái niệm
Thị giác máy tính biến ảnh/video thành thông tin có cấu trúc như vị trí vật thể hoặc điểm khớp. Ảnh là ma trận điểm ảnh; thông tin suy ra phụ thuộc dữ liệu, ánh sáng và góc chụp.

## Nguyên lý hoạt động
Thu nhận ảnh → chuẩn hóa → mô hình/trích đặc trưng → hậu xử lý → đánh giá trên dữ liệu chưa dùng phát triển.

## Ưu điểm
Tự động hóa việc tìm đoạn cần xem; định lượng được sai số.

## Nhược điểm
Che khuất, vật nhỏ và khác biệt bối cảnh gây sai; một ảnh không chứng minh ý định.

## Vai trò trong dự án
Khung kiến thức cho pipeline xử lý video mô phỏng, không dùng để định danh người.

## Ví dụ minh họa
Một frame có hộp quanh vật giống điện thoại chỉ tạo quan sát phone_visible để con người kiểm tra.

## Tài liệu tham khảo
[OpenCV tutorials](https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html). Truy cập ngày 2026-12-01.

## Liên quan
[[OpenCV]], [[Object_Detection]], [[Pose_Estimation]], [[ARCHITECTURE]]
