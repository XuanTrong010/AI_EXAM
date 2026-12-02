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


## Bổ sung triển khai Phase 1 — 2026-12-01

## Khái niệm
Ảnh là ma trận tín hiệu; model biến tín hiệu thành quan sát, không xác định ý định.

## Nguyên lý
Nguồn → frame → detector/pose → thống kê → người xem xét.

## Công thức và quy ước
Không có công thức đơn lẻ đại diện mọi pipeline.

## Ví dụ
Ảnh CGI phát hiện person chỉ xác nhận adapter chạy.

## Vai trò Phase 1
ai_engine/pipeline.py; chỉ nghiên cứu dữ liệu mô phỏng/có đồng ý.

## Hạn chế
Khác biệt dữ liệu, ánh sáng và che khuất làm sai; không thay giám thị.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html), truy cập2026-12-01.

## Liên kết
[[AI_Pipeline]], [[Object_Detection]], [[PHASE_1_PROGRESS]].
