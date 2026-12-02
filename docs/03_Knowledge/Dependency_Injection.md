---
title: "Dependency Injection"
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

# Dependency Injection

## Khái niệm
Cung cấp dependency cho component thay vì tạo cứng ở mọi hàm.

## Nguyên lý hoạt động
App factory wiring Database/Catalog/Worker/Services; Depends lấy Services từ app.state.

## Ví dụ minh họa
Test đưa FakeFactory/database tạm, production đưa RealAIAdapter mà router không đổi.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
def get_services(request: Request):
    return request.app.state.services
```

## Vai trò trong dự án
create_app và router, hỗ trợ test độc lập không DB thật.

## Ưu điểm và hạn chế
Dễ thay và test; cần quản vòng đời rõ, không dùng global DB Session chung thread.

## Tài liệu tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/tutorial/dependencies/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[FastAPI]], [[API_Testing]], [[PHASE_2_PROGRESS]].
