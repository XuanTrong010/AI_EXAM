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


## Bổ sung triển khai Phase 1 — 2026-12-01

## Khái niệm
Dự đoán vị trí các điểm trên cơ thể; không xác định cảm xúc/ý định.

## Nguyên lý
Detect vùng người rồi landmark; chỉ vẽ cạnh khi cả điểm đủ hiển thị/presence và ở trong ảnh.

## Công thức và quy ước
pixel_x=normalized_x*width; z không mặc nhiên là mét đã hiệu chuẩn.

## Ví dụ
Điểm vai bị che có visibility thấp thì skeleton bỏ cạnh đó, không kết luận hành vi.

## Vai trò Phase 1
PoseResult giữ landmark và timestamp; pose_index chỉ thứ tự frame, không trackID.

## Hạn chế
Chưa đánh giá accuracy pose; nhiều người và điều kiện phòng thi còn là giới hạn.

## Nguồn kiểm chứng
[Tài liệu gốc](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/python), truy cập2026-12-01.

## Liên kết
[[MediaPipe]], [[Temporal_Analysis]], [[Bounding_Box]], [[PHASE_1_PROGRESS]].

## Phase 5 — 2026-12-02

Featureprototypeoffline dùng khớp11/12/15/16/23/24, trừ tâm vai/chia độ rộng vai; thiếu/visibility<.5 hoặc>1 thì abstain.
Không có persontracking hoặc classifier hành độngđã train. PoseLandmarker33khớp khác actionlabel.
Ví dụ `from research.action_baseline import pose_features; features = pose_features({})` trảNone.
Ưu điểm pose là hình học gọn; che khuất/góc nhìn làm sai, cần validation trên dataset có nhãn.
[MediaPipe chính thức](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker).
[[Human_Action_Recognition]], [[ACTION_RECOGNITION_RESEARCH]], [[DATASET_CARD]].
