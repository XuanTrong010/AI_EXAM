---
title: "Yêu cầu chức năng và phi chức năng"
type: project
status: approved
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - project
---

# Yêu cầu chức năng và phi chức năng

## Chức năng
| ID | Yêu cầu | Giai đoạn | Bằng chứng nghiệm thu |
| --- | --- | --- | --- |
| FR-00 | GET /health trả HTTP 200 và JSON ổn định | 0 | TC-001 |
| FR-01 | Đọc video/webcam được phép sử dụng | 1 đề xuất | Clip mẫu, đóng tài nguyên đúng |
| FR-02 | Phát hiện điện thoại và vị trí | 1 đề xuất | Đánh giá detector trên tập giữ riêng |
| FR-03 | Ước lượng tư thế với mức hiển thị điểm khớp | Sau baseline | Kiểm thử che khuất và nhiều người |
| FR-04 | Gom quan sát theo thời gian thành sự kiện | Sau baseline | Clip biên, chống lặp, thứ tự thời gian |
| FR-05 | Giao diện xem sự kiện; cập nhật WebSocket | Sau baseline | Kiểm thử giao tiếp và kết nối lại |
| FR-06 | Lịch sử SQLite và xem xét bởi con người | Sau baseline | Toàn vẹn dữ liệu và trạng thái xem xét |
| FR-07 | Thống kê/xuất báo cáo thực nghiệm | Sau baseline | Không lộ thông tin cá nhân, truy vết cấu hình |
| FR-08 | Vault làm bộ nhớ chung cho AI | 0 | Đủ file, liên kết, metadata, Canvas |

## Phi chức năng
- NFR-01: tài liệu tiếng Việt, định danh mã nguồn tiếng Anh; cài lại theo hướng dẫn.
- NFR-02: xử lý cục bộ; mặc định không lưu video, không upload cá nhân.
- NFR-03: không gắn kết luận gian lận với cá nhân; nhãn mô tả quan sát.
- NFR-04: ghi phiên bản, cấu hình, thiết bị và điều kiện thí nghiệm; không bịa kết quả.
- NFR-05: phát triển trên CPU trước; GPU là khả năng cần kiểm chứng, không là điều kiện `/health`.
- NFR-06: giới hạn độ trễ/FPS, dung lượng và thời gian lưu chỉ chốt sau baseline; hiện chưa đo.
- NFR-07: tài liệu cơ bản đọc được khi không có plugin cộng đồng; bí mật và dữ liệu không vào Git.

## Truy vết
[[PRD]] → [[PROJECT_SCOPE]] → [[API_CONTRACT]] → [[TEST_CASES]].
Các FR ngoài FR-00/FR-08 mới là yêu cầu dự kiến, không phải tính năng đã hoàn thành.
