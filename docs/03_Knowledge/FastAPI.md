---
title: "FastAPI"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# FastAPI

## Khái niệm
FastAPI là framework Python xây API dựa trên type hints. ASGI là giao diện giữa ứng dụng Python bất đồng bộ và web server như Uvicorn.

## Nguyên lý hoạt động
Route nhận HTTP request, kiểm tra kiểu dữ liệu và tạo response; Pydantic mô tả schema. TestClient kiểm tra ứng dụng mà không cần mở cổng mạng.

## Ưu điểm
Mã ngắn, tài liệu OpenAPI tự sinh, tích hợp kiểm thử thuận tiện.

## Nhược điểm
Hàm suy luận nặng không được chạy chặn vòng lặp bất đồng bộ; tài liệu tự sinh không thay thế hợp đồng API.

## Vai trò trong dự án
Hiện thực backend.app.main:app và GET /health trong Phase 0; điều phối AI ở phase sau.

## Ví dụ minh họa
Chạy python -m uvicorn backend.app.main:app rồi GET /health. Endpoint chỉ kiểm tra tiến trình, chưa kiểm tra model/DB.

## Tài liệu tham khảo
[FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/), [FastAPI documentation](https://fastapi.tiangolo.com/). Truy cập ngày 2026-12-01.

## Liên quan
[[API_CONTRACT]], [[WebSocket]], [[TEST_PLAN]]

## Bổ sung Phase 2 — 2026-12-01
## Khái niệm
Framework Python tạo HTTP API với type hints và OpenAPI.

## Nguyên lý hoạt động
Router kiểm request/response, dependency cung cấp Services; lifespan mở/đóng tài nguyên.

## Ví dụ minh họa
GET /health giữ JSON status/service, không khởi tạo AI.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
@app.get("/health")
def health():
    return {"status": "ok"}
```

## Vai trò trong dự án
main.py/routers.py; sync handlers chạy threadpool, inference ở worker riêng.

## Ưu điểm và hạn chế
Schema/docs rõ, dễ test; không tự giải quyết tác vụ CPU nặng hoặc xác thực.

## Tài liệu tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/advanced/events/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[REST_API]], [[Dependency_Injection]], [[PHASE_2_PROGRESS]].
