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

## Bổ sung Phase 2 — 2026-12-01

### Hiện thực v1
Thiết kế Phase0 phía trên là dự thảo lịch sử. Phase2 đã triển khai sessions, observations,
performance_metrics, settings, reports và schema_version bằng SQLAlchemy; xem [[DATABASE_ERD]].
Tên bảng observations thay cho events là tên lưu trữ nội bộ; API vẫn dùng /events theo hợp đồng.
Không có bảng định danh/review người; trạng thái xem xét/note cập nhật trong observations, report có snapshot metadata.
Các cột/kiểu/index/check thể hiện trực tiếp trong backend/app/models.py và ERD.

Mỗi operation có SQLAlchemy Session riêng, commit/rollback/close bằng context manager.
SQLite bật foreign_keys, busy_timeout5000 và WAL; UTC TEXT chuẩn hóaZ, JSON chỉ config/counts/timing.
Partial unique index ngăn hơn một active session, process lock ngăn hai Backend cùng một DB.
Không lưu media/landmark/bbox trong observations, không có xóa tự động.

Khởi tạo: `python -m backend.init_db` hoặc lifespan, create_all cho schema mới và version1.
Database có bảng không quản lý hoặc version không hỗ trợ sẽ từ chối, không drop hoặc tự migrate.
Alembic chưa cần cho baseline v1; khi thay schema phải viết migration, backup và test giữ dữ liệu trước.
[[02_Architecture/BACKEND_ARCHITECTURE]], [[SQLAlchemy]], [[PHASE_2_RESULTS]].

## Phase 4 bước 1 — 2026-12-01

Schema vẫnv1, không thêm cột hoặc xóa dữ liệu. preview_enabled và overlays là phần JSON config,
Pydantic cấp defaultfalse khi đọc config cũ thiếu trường mới. Camera token dùng tại start/probe, không thêm raw hardware path vào DB.
JPEG/source preview chỉ RAM, không sessionDB cho preview không AI. Báo cáo/lịch sử chỉ metadata như trước.
[[CAMERA_ARCHITECTURE]], [[PHASE_4_BACKEND_RESULTS]].
