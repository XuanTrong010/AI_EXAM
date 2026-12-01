---
title: "Luồng xử lý dữ liệu"
type: architecture
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
---

# Luồng xử lý dữ liệu

## Phase 0 đang có
Client gửi GET /health → FastAPI tạo HealthResponse → JSON HTTP 200.
Không có frame, AI, video hoặc ghi dữ liệu trong luồng đang chạy.

## Luồng video dự kiến
1. Người vận hành xác nhận quyền sử dụng nguồn; cấu hình mặc định không lưu video.
2. OpenCV mở nguồn, đọc frame kèm offset_ms; EOF thì đóng nguồn và kết thúc phiên.
3. Tiền xử lý giữ metadata tỉ lệ ảnh; đổi BGR/RGB đúng yêu cầu từng mô hình.
4. YOLO trả hộp/nhãn/confidence; MediaPipe trả điểm khớp và mức hiển thị.
5. Bộ gom dùng cửa sổ thời gian, ngưỡng và cooldown có cấu hình; thiếu dữ liệu trả unknown,
   không coi mất khớp hay mất frame là hành vi bất thường.
6. Backend gán event_id, lưu metadata trong SQLite và phát thông báo WebSocket.
7. React đọc sự kiện, cho con người xem xét và xuất báo cáo có cấu hình/phiên bản.

## Lỗi và tài nguyên
Nguồn không mở được → lỗi rõ ràng, không tự đổi webcam. Queue đầy → bỏ frame theo chính sách đã chọn,
ghi số lượng bỏ. Model lỗi → dừng bộ xử lý an toàn, không tạo sự kiện giả.
Client chậm → giới hạn queue gửi; cho phép REST bù lịch sử. Luôn đóng capture/connection khi dừng hoặc lỗi.

## Dữ liệu được giữ
Metadata sự kiện và cấu hình theo chính sách đã duyệt. Frame chỉ ở bộ nhớ cho xử lý;
không mặc định ghi video, ảnh hoặc log chứa thông tin cá nhân. Theo dõi hiệu năng theo phiên,
không theo danh tính. Xem [[ARCHITECTURE]], [[API_CONTRACT]], [[DATABASE]], [[Action_Recognition]].
