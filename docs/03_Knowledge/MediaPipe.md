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


## Bổ sung triển khai Phase 1 — 2026-12-01

## Khái niệm
Bộ công cụ tác vụ ML; Phase1 dùng Tasks Pose Landmarker0.10.31.

## Nguyên lý
Ảnh BGR→RGB→mp.Image→PoseLandmarker.detect→33 điểm và chất lượng.

## Công thức và quy ước
x/y normalized theo ảnh, z theo hệ tương đối mô hình.

## Ví dụ
Ảnh trống trả danh sách pose rỗng; không bịa tư thế.

## Vai trò Phase 1
PoseEstimator CPU IMAGE mode và close; không legacy mp.solutions.

## Hạn chế
Lite thiên về fitness và một người; chưa xác minh chất lượng nhiều người/xa/che khuất. Không dùng cho giám sát danh tính.

## Nguồn kiểm chứng
[Tài liệu gốc](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/python), truy cập2026-12-01.

## Liên kết
[[Pose_Estimation]], [[AI_Pipeline]], [[PHASE_1_PROGRESS]].
