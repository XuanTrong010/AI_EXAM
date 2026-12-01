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
