---
title: "YOLO"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# YOLO

## Khái niệm
YOLO (You Only Look Once) là họ mô hình phát hiện vật thể theo hướng dự đoán vị trí và nhãn trong một lượt suy luận.

## Nguyên lý hoạt động
Ảnh được đổi kích thước rồi đi qua mạng; đầu ra được lọc theo confidence. Cách loại hộp trùng phụ thuộc phiên bản mô hình; không mặc định mọi YOLO mới dùng NMS.

## Ưu điểm
Có mô hình huấn luyện sẵn, API thuận tiện và nhiều kích cỡ để cân bằng tốc độ/chất lượng.

## Nhược điểm
Điện thoại nhỏ hoặc bị che có thể bị bỏ sót; confidence không là xác suất gian lận. Cần kiểm tra giấy phép và phiên bản trọng số trước dùng.

## Vai trò trong dự án
Detector cho người và điện thoại trên dữ liệu diễn tập; chưa chọn hoặc tải trọng số ở Phase 0.

## Ví dụ minh họa
Mã minh họa chưa chạy: results = model(frame); lọc class theo model.names thay vì hard-code số lớp từ mô hình khác.

## Tài liệu tham khảo
[Bài báo YOLO gốc](https://arxiv.org/abs/1506.02640), [Ultralytics detection](https://docs.ultralytics.com/tasks/detect/). Truy cập ngày 2026-12-01.

## Liên quan
[[Object_Detection]], [[OpenCV]], [[TECH_STACK]]


## Bổ sung triển khai Phase 1 — 2026-12-01

## Khái niệm
Họ detector một lượt; Phase1 dùng YOLO26n pretrained chính thức.

## Nguyên lý
Nạp model một lần, predict array BGR, đọc names và boxes từ kết quả, lọc lớp/confidence.

## Công thức và quy ước
Confidence thuộc detector; không là xác suất gian lận.

## Ví dụ
Tên cell phone lấy từ model.names, không dùng ID từ một model khác.

## Vai trò Phase 1
ObjectDetector hỗ trợ CPU/CUDA, weights cục bộ; sync và auto-install tắt.

## Hạn chế
YOLO26 end-to-end có thể NMS-free; không gán mọi bản YOLO cùng kiến trúc. License AGPL/Enterprise cần xem trước phân phối.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/models/yolo26/), truy cập2026-12-01.

## Liên kết
[[NMS]], [[COCO_Dataset]], [[Confidence_Score]], [[PHASE_1_PROGRESS]].
