---
title: "SQLite"
type: knowledge
status: reference
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# SQLite

## Khái niệm
Cơ sở dữ liệu quan hệ dạng file, không cần server DB riêng.

## Nguyên lý hoạt động
Transaction và index bảo vệ toàn vẹn/truy vấn; FK phải bật trên connection.

## Ví dụ minh họa
Một ứng dụng local ghi metadata; WAL hỗ trợ đọc trong khi ghi, vẫn chỉ có một writer cùng lúc.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
connection.execute("PRAGMA foreign_keys=ON")
connection.execute("PRAGMA busy_timeout=5000")
```

## Vai trò trong dự án
DB ở thư mục cấu hình, không tự xóa; file DB bị Git ignore.

## Ưu điểm và hạn chế
Đơn giản phù hợp tiểu luận; không phù hợp nhiều writer/process AI không điều phối.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.sqlalchemy.org/en/20/dialects/sqlite.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[SQLAlchemy]], [[Database_Design]], [[PHASE_2_PROGRESS]].
