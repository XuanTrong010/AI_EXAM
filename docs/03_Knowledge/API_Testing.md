---
title: "Kiểm thử API"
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

# Kiểm thử API

## Khái niệm
Kiểm chứng hành vi HTTP/WS, DB và side effect theo contract.

## Nguyên lý hoạt động
App factory nhận dependency giả; DB tạm; test mock/real tách bằng cờ và provenance.

## Ví dụ minh họa
Double start trả409, client WS ngắt không dừng worker, nguồn ngoài allowlist422.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
with TestClient(create_app(test_config)) as client:
    assert client.get("/health").status_code == 200
```

## Vai trò trong dự án
Pytest Backend, regression AI/health, benchmark Uvicorn qua loopback thật.

## Ưu điểm và hạn chế
Tái lập lỗi và ranh giới; mock không chứng minh model thật, TestClient không thay đo TCP latency.

## Tài liệu tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/tutorial/testing/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[API_Validation]], [[PHASE_2_RESULTS]], [[PHASE_2_PROGRESS]].
