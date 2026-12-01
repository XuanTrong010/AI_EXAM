---
title: "MediaPipe"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# MediaPipe

## Khái niệm
MediaPipe cung cấp các tác vụ học máy xử lý tín hiệu, trong đó Pose Landmarker ước lượng các điểm trên cơ thể.

## Nguyên lý hoạt động
Khởi tạo task với model asset, chọn image/video/live stream và cung cấp timestamp đúng chế độ. Dữ liệu đầu ra là điểm mốc và các mức chất lượng liên quan.

## Ưu điểm
API sẵn có, phù hợp làm baseline tư thế với ít mã tích hợp.

## Nhược điểm
Sai khi che khuất hoặc người quá nhỏ; hiệu năng nhiều người phải đo. Có GPU không có nghĩa task Windows tự dùng GPU.

## Vai trò trong dự án
Khảo sát tư thế trong video diễn tập; chỉ lấy điểm khớp cần thiết, không triển khai face identity hay cảm xúc.

## Ví dụ minh họa
Minh họa chưa chạy: chọn VIDEO, tăng timestamp_ms theo offset video và đánh dấu unknown khi không đủ điểm nhìn thấy.

## Tài liệu tham khảo
[Thiết lập Python](https://developers.google.com/edge/mediapipe/solutions/setup_python), [Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/python). Truy cập ngày 2026-12-01.

## Liên quan
[[Pose_Estimation]], [[OpenCV]], [[Action_Recognition]], [[TECH_STACK]]
