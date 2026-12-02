---
title: "REST API"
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

# REST API

## Khái niệm
Giao tiếp qua tài nguyên, HTTP method, status và representation JSON.

## Nguyên lý hoạt động
Client gửi yêu cầu độc lập; Backend kiểm schema và điều kiện trạng thái trước transaction.

## Ví dụ minh họa
POST sessions tạo bản ghi201; start là tác vụ riêng202.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
response = client.get("/api/v1/sessions", params={"page": 1})
assert response.status_code == 200
```

## Vai trò trong dự án
Các API sessions/events/metrics/settings/reports, không API trùng dashboard.

## Ưu điểm và hạn chế
Dễ kiểm thử và xem OpenAPI; polling không thay WS và GET không dùng để khởi động camera.

## Tài liệu tham khảo
[Tài liệu gốc](https://www.rfc-editor.org/rfc/rfc9110.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[FastAPI]], [[API_Validation]], [[PHASE_2_PROGRESS]].
