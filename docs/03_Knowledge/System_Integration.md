---
title: "Tích hợp hệ thống"
type: knowledge
status: reference
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Tích hợp hệ thống

## Khái niệm
Nối các module bằng hợp đồng dữ liệu, vòng đời và lỗi được xác minh.

## Nguyên lý
Đối chiếu schema/types/mock, giữ ranh giới AI/DB/UI, kiểm cả trạng thái rỗng/lỗi và nguồn thật.

## Ví dụ và code
Create không start; start202→frame/WS→review→stop→report; từng bước có điều kiện và bằng chứng.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
app = create_app(config)
# Test dùng database tạm và nguồn CGI, không database người dùng.
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Test mock không chứng minh camera/model, test Backend không thay browser Frontend E2E.

## Tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/advanced/testing-events/), đối chiếu ngày2026-12-01.

## Liên quan
[[INTEGRATED_ARCHITECTURE]], [[PHASE_4_API_COMPATIBILITY]], [[API_Testing]]
