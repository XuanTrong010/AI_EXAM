---
title: "Quyền riêng tư dữ liệu"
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

# Quyền riêng tư dữ liệu

## Khái niệm
Chỉ thu/giữ dữ liệu tối thiểu cần cho mục đích nghiên cứu đã được đồng ý.

## Nguyên lý hoạt động
Local-first, source allowlist, privacy defaults bất biến, không log input/traceback nhạy cảm.

## Ví dụ minh họa
Observation chỉ counts/review/timing; không lưu video/face/landmark; không có hồ sơ sinh viên.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
class PrivacySettings(BaseModel):
    store_video_by_default: Literal[False] = False
```

## Vai trò trong dự án
Thiết kế schema, config, error/log và WS; chỉ nguồn mô phỏng/có đồng ý.

## Ưu điểm và hạn chế
Giảm dữ liệu nhạy cảm; localhost/CORS không thay auth hoặc chính sách lưu trữ được người phụ trách duyệt.

## Tài liệu tham khảo
[Tài liệu gốc](https://cheatsheetseries.owasp.org/cheatsheets/User_Privacy_Protection_Cheat_Sheet.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[API_Validation]], [[DATABASE_ERD]], [[PHASE_2_PROGRESS]].
