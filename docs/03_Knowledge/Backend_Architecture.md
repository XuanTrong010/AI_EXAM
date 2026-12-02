---
title: "Kiến trúc Backend"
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

# Kiến trúc Backend

## Khái niệm
Tách transport, nghiệp vụ, truy vấn và model để thay đổi dễ kiểm soát.

## Nguyên lý hoạt động
Router→Services→Repository→Database; worker gọi adapter mà không import Frontend.

## Ví dụ minh họa
Review event cập nhật metadata, không gọi model hoặc ghi ảnh.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
services = Services(database, catalog, worker, config)
```

## Vai trò trong dự án
Kiến trúc một process phù hợp máy cá nhân, chưa dùng microservices/Redis/Celery.

## Ưu điểm và hạn chế
Ít thành phần, dễ bảo vệ tiểu luận; hiện giới hạn một phiên AI, không dùng public khi chưa có auth.

## Tài liệu tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/tutorial/bigger-applications/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[02_Architecture/BACKEND_ARCHITECTURE]], [[Dependency_Injection]], [[PHASE_2_PROGRESS]].
