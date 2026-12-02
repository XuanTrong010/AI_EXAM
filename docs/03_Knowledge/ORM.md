---
title: "Object Relational Mapping"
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

# Object Relational Mapping

## Khái niệm
Ánh xạ lớp/đối tượng Python với hàng trong bảng quan hệ.

## Nguyên lý hoạt động
Model khai báo cột; Session theo dõi thay đổi và flush SQL trong transaction.

## Ví dụ minh họa
Thay row.review_status trong transaction rồi commit; không nối SQL từ input.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
row = db.get(Observation, event_id)
row.review_status = "uncertain"
```

## Vai trò trong dự án
Các model metadata; repository truy vấn, service quyết định trạng thái.

## Ưu điểm và hạn chế
Dễ đọc và tái sử dụng; query N+1 hoặc session sống quá lâu vẫn có thể gây chậm.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.sqlalchemy.org/en/20/orm/quickstart.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[SQLAlchemy]], [[Database_Design]], [[PHASE_2_PROGRESS]].
