---
title: "Thiết kế cơ sở dữ liệu"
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

# Thiết kế cơ sở dữ liệu

## Khái niệm
Chọn thực thể, khóa, ràng buộc và index phù hợp nghiệp vụ.

## Nguyên lý hoạt động
Session là gốc; observation/metric/report tham chiếu bằng FK; check bảo vệ trạng thái/giá trị.

## Ví dụ minh họa
Partial unique index chỉ cho một starting/running/stopping.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
Index("ix_metric_session_offset", "session_id", "offset_ms")
```

## Vai trò trong dự án
6bảng v1, dữ liệu tối thiểu không chứa media/nhận dạng.

## Ưu điểm và hạn chế
Truy vết và toàn vẹn tốt; thay schema cần migration/version và test giữ dữ liệu.

## Tài liệu tham khảo
[Tài liệu gốc](https://www.sqlite.org/foreignkeys.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[DATABASE_ERD]], [[SQLite]], [[ORM]], [[PHASE_2_PROGRESS]].
