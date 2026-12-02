---
title: "SQLAlchemy"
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

# SQLAlchemy

## Khái niệm
Thư viện SQL/ORM ánh xạ bảng và query thành cấu trúc Python.

## Nguyên lý hoạt động
Engine quản connection; Session quản unit of work và transaction; query dùng tham số.

## Ví dụ minh họa
Mỗi operation worker có Session mới, không chia một Session qua nhiều thread.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
with database.session() as db:
    row = db.get(ResearchSession, session_id)
```

## Vai trò trong dự án
models.py/database.py/repositories.py; khóa ngoại/check/index SQLite.

## Ưu điểm và hạn chế
Tách nghiệp vụ khỏi SQL và dễ rollback; ORM không thay thiết kế schema hoặc kiểm tra quyền.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.sqlalchemy.org/en/20/orm/session_basics.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[ORM]], [[SQLite]], [[Database_Design]], [[PHASE_2_PROGRESS]].
