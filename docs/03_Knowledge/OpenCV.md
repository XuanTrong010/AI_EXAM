---
title: "OpenCV"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# OpenCV

## Khái niệm
OpenCV là thư viện xử lý ảnh/video. cv2 là tên module Python dùng cho nhiều biến thể gói OpenCV.

## Nguyên lý hoạt động
VideoCapture đọc frame; thao tác trên ma trận để resize, đổi màu, vẽ hộp và xuất kết quả. Phải release nguồn khi kết thúc.

## Ưu điểm
Nhiều hàm chuẩn, dễ kết nối webcam và NumPy.

## Nhược điểm
Codec/backend phụ thuộc máy; FPS khai báo có thể khác thực tế. Không cài nhiều gói cung cấp cv2 trong một môi trường.

## Vai trò trong dự án
Đọc nguồn mô phỏng, tiền xử lý và hiển thị; không mặc định ghi video.

## Ví dụ minh họa
Minh họa chưa chạy: cap = cv2.VideoCapture(path); ok, frame = cap.read(); cap.release(). Đổi BGR sang RGB trước mô hình yêu cầu RGB.

## Tài liệu tham khảo
[OpenCV Python tutorials](https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html), [quy tắc chọn một gói cv2](https://pypi.org/project/opencv-python/). Truy cập ngày 2026-12-01.

## Liên quan
[[Computer_Vision]], [[YOLO]], [[MediaPipe]], [[ENVIRONMENT]]


## Bổ sung triển khai Phase 1 — 2026-12-01

## Khái niệm
Thư viện xử lý ảnh/video; cv2 là module chung của nhiều distribution.

## Nguyên lý
VideoCapture đọc frame BGR; imdecode hỗ trợ đường dẫn Unicode; resize và overlay.

## Công thức và quy ước
Chiều cao sau resize = round(h * new_width / w).

## Ví dụ
Ảnh128x96 đổi width64 thành64x48.

## Vai trò Phase 1
video_capture.py và visualization.py; dùng duy nhất opencv-python4.11.0.86.

## Hạn chế
Codec phụ thuộc máy; không phân biệt EOF/decoder lỗi; không cài nhiều gói cv2.

## Nguồn kiểm chứng
[Tài liệu gốc](https://pypi.org/project/opencv-python/), truy cập2026-12-01.

## Liên kết
[[Video_Processing]], [[Bounding_Box]], [[PHASE_1_PROGRESS]].
