---
title: "Kiểm tra dữ liệu API"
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

# Kiểm tra dữ liệu API

## Khái niệm
Từ chối input sai kiểu, giới hạn hoặc không hợp trạng thái trước khi gây side effect.

## Nguyên lý hoạt động
Pydantic kiểm schema; Catalog kiểm nguồn/model/GPU; Service kiểm lifecycle.

## Ví dụ minh họa
Path ../ hoặc URL model bị từ chối dù client bỏ qua validation giao diện.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
if not resolved.is_relative_to(source_root):
    raise DomainError(422, "INVALID_SOURCE", "Nguồn không được phép.")
```

## Vai trò trong dự án
Ngăn nguồn tùy ý, cấu hình không ổn định và thiếu consent.

## Ưu điểm và hạn chế
Giảm lỗi/sai dữ liệu; kiểm client không thay kiểm server, CORS không là auth.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.pydantic.dev/latest/concepts/models/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[Data_Privacy]], [[REST_API]], [[PHASE_2_PROGRESS]].
