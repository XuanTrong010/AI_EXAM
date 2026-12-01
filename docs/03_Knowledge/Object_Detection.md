---
title: "Phát hiện vật thể"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# Phát hiện vật thể

## Khái niệm
Phát hiện vật thể trả nhãn và bounding box (hộp bao vị trí), khác với chỉ phân loại toàn ảnh.

## Nguyên lý hoạt động
Mô hình dự đoán hộp/nhãn/confidence; hậu xử lý lọc dự đoán. Đánh giá ghép hộp với nhãn thật theo IoU, tức tỉ lệ diện tích giao trên hợp.

## Ưu điểm
Cho biết vật gì ở đâu; có thể thống kê false positive và false negative.

## Nhược điểm
Không chắc vật thuộc về ai hoặc đang được sử dụng; nhầm máy tính cầm tay với điện thoại là tình huống cần thử.

## Vai trò trong dự án
Tạo observation cho điện thoại xuất hiện; không tạo kết luận gian lận.

## Ví dụ minh họa
IoU >= ngưỡng ghép giúp xác định dự đoán đúng vị trí khi tính metric; ngưỡng này khác ngưỡng confidence dùng lọc dự đoán.

## Tài liệu tham khảo
[Ultralytics object detection](https://docs.ultralytics.com/tasks/detect/), [YOLO gốc](https://arxiv.org/abs/1506.02640). Truy cập ngày 2026-12-01.

## Liên quan
[[YOLO]], [[Computer_Vision]], [[EVALUATION]]
