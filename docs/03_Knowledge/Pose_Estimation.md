---
title: "Ước lượng tư thế"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# Ước lượng tư thế

## Khái niệm
Ước lượng tư thế tìm các keypoint (điểm khớp như vai, khuỷu tay, cổ tay), thường ở tọa độ ảnh hoặc tọa độ tương đối mô hình.

## Nguyên lý hoạt động
Detector tìm người/vùng quan tâm; mô hình dự đoán điểm khớp. Chuẩn hóa theo kích thước cơ thể trước khi so sánh hình học.

## Ưu điểm
Mô tả được chuyển động bằng thông tin hình học và có thể giảm phụ thuộc màu quần áo.

## Nhược điểm
Góc nhìn phối cảnh và che khuất làm sai điểm. Tọa độ 3D mô hình không mặc nhiên là đo đạc 3D đã hiệu chuẩn.

## Vai trò trong dự án
Khảo sát quy tắc mô tả tư thế trên dữ liệu diễn tập; không suy ra cảm xúc hoặc ý định.

## Ví dụ minh họa
Tính góc khuỷu tay từ vai–khuỷu–cổ tay chỉ khi các điểm đủ hiển thị; thiếu điểm thì trả unknown.

## Tài liệu tham khảo
[MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/python). Truy cập ngày 2026-12-01.

## Liên quan
[[MediaPipe]], [[Action_Recognition]], [[LIMITATIONS]]
