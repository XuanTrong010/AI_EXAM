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
