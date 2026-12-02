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


## Bổ sung triển khai Phase 1 — 2026-12-01

## Khái niệm
Trả lớp, độ tin cậy và vị trí hộp trong ảnh.

## Nguyên lý
Model dự đoán, adapter lọc theo metadata thực tế và chuẩn hóa xyxy/frame_index/timestamp.

## Công thức và quy ước
TP/FP được xác định qua protocol ghép nhãn/hộp, không chỉ confidence.

## Ví dụ
cell phone xuất hiện là quan sát; không chứng minh ai sử dụng hoặc gian lận.

## Vai trò Phase 1
DetectionResult có JSON, bbox theo frame sau resize.

## Hạn chế
Chưa có nhãn phòng thi; không báo mAP/recall từ smoke test.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/tasks/detect/), truy cập2026-12-01.

## Liên kết
[[Bounding_Box]], [[IoU]], [[Model_Evaluation]], [[PHASE_1_PROGRESS]].
