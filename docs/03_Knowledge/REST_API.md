---
title: "REST API"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# REST API

## Khái niệm
REST API là kiến trúc giao tiếp client–server dựa trên giao thức HTTP, biểu diễn tài nguyên bằng đường dẫn rõ ràng (`/health`, `/api/v1/sessions`, `/api/v1/events`) và thao tác chuẩn qua các phương thức `GET`, `POST`, `PATCH`, `DELETE` với dữ liệu JSON UTF-8.

## Ví dụ minh họa
```ts
const response = await fetchJson<{ status: string; service: string }>(
  'http://localhost:8000',
  '/health',
  { method: 'GET' },
  { timeoutMs: 8000, signal: abortController.signal },
);
```
Dự án chuẩn hóa lỗi HTTP thành lớp `ApiClientError` phân biệt rõ lỗi mạng, timeout, hủy yêu cầu (`isAborted`) và mã trạng thái từ máy chủ (`404`, `422`, `503`).

## Vai trò trong dự án
Lớp `frontend/src/services/api/realApiService.ts` hiện thực giao tiếp REST theo [[API_CONTRACT]] cho `/health` (đã có ở Phase 0) và chuẩn bị sẵn các phương thức CRUD phiên thử nghiệm, lịch sử sự kiện, phân tích và báo cáo theo [[PHASE_3_CONTRACT_PROPOSALS]] cho Phase 4.

## Hạn chế
- REST theo mô hình hỏi–đáp nên không tối ưu cho thông báo sự kiện đẩy tức thời từ máy chủ; do đó cần kết hợp với [[WebSocket_Frontend]].
- Không được truyền đường dẫn tệp tùy ý từ client khi Backend chưa kiểm tra allowlist và chống path traversal.

## Tài liệu tham khảo
- [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API). Truy cập ngày 2026-12-01.
- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110). Truy cập ngày 2026-12-01.

## Liên quan
[[API_CONTRACT]], [[FastAPI]], [[Mock_API]], [[WebSocket_Frontend]], [[PHASE_3_CONTRACT_PROPOSALS]]
