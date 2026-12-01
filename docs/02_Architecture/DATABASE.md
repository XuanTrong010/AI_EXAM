---
title: "Thiết kế cơ sở dữ liệu"
type: architecture
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
---

# Thiết kế cơ sở dữ liệu

## Trạng thái
Dự thảo SQLite; Phase 0 chưa tạo file DB, ORM hoặc migration.
Sử dụng SQLite có sẵn trong Python, phù hợp thử nghiệm một máy và lượng ghi vừa phải.

## Bảng dự kiến
| Bảng | Trường chính và ràng buộc |
| --- | --- |
| sessions | id TEXT PK; source_type video/webcam; status created/running/stopped/failed; created_at UTC; ended_at nullable; config_json; model_version nullable; video_saved INTEGER DEFAULT 0 CHECK IN (0,1) |
| events | id TEXT PK; session_id FK; event_type; start_offset_ms >= 0; end_offset_ms >= start; confidence nullable trong [0,1]; review_status DEFAULT unreviewed |
| reviews | id TEXT PK; event_id FK; disposition confirmed_observation/dismissed/uncertain; note nullable; reviewed_at UTC |

Không có bảng sinh viên, tên, khuôn mặt, cảm xúc, điểm gian lận hay đường dẫn video mặc định.
`confirmed_observation` xác nhận quan sát hiển thị đúng, không xác nhận gian lận.
Dùng JSON cho cấu hình nhỏ để tái lập, không nhúng ảnh/video/blob vào cơ sở dữ liệu.

## Toàn vẹn và vòng đời
Bật `PRAGMA foreign_keys=ON` trên mỗi connection khi triển khai. Dùng transaction cho cập nhật
review và trạng thái event; truy vấn tham số hóa. Index `(session_id, start_offset_ms, id)` phục vụ phân trang.
Chỉ một thành phần Backend ghi DB; không để AI Engine ghi trực tiếp.
Chính sách lưu/xóa cần người phụ trách xác định trước thu dữ liệu; khi xóa phiên cần xóa các event/review liên quan.
Chưa chọn WAL, migration tool hoặc ORM vì chưa có workload thực tế.

## Kiểm thử tương lai
Khóa ngoại sai, thời gian âm, confidence ngoài khoảng, review không hợp lệ, transaction rollback,
phân trang ổn định, dữ liệu bị xóa và việc không ghi video mặc định.
Xem [[API_CONTRACT]], [[ARCHITECTURE]], [[TEST_PLAN]].
Nguồn: [SQLite foreign keys](https://www.sqlite.org/foreignkeys.html),
[Python sqlite3](https://docs.python.org/3.11/library/sqlite3.html).
