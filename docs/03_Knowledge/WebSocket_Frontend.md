---
title: "WebSocket Frontend"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
  - phase-3
---

# WebSocket Frontend

## Khái niệm
WebSocket là giao thức truyền thông hai chiều bền vững trên một kết nối TCP duy nhất, cho phép máy chủ đẩy ngay bản tin JSON tới trình duyệt khi có sự kiện mới mà không cần client gọi lặp (polling).

## Ví dụ minh họa
```json
{
  "schema_version": 1,
  "type": "event.created",
  "sequence": 1,
  "data": {
    "event_id": "ws-mock-sim-sess-001-1",
    "session_id": "sim-sess-001",
    "event_type": "phone_visible",
    "start_offset_ms": 4500,
    "end_offset_ms": 7300,
    "confidence": 0.74,
    "review_status": "unreviewed"
  }
}
```
Ở phía trình duyệt, `RealWebSocketClient` áp dụng cơ chế kết nối lại theo exponential backoff có giới hạn số lần thử và tập `seenIds` để khử trùng theo `event_id`.

## Vai trò trong dự án
Cập nhật luồng metadata sự kiện thời gian thực trên trang Giám sát trực tiếp (`/monitoring`) thông qua interface chung `RealtimeClient` (dùng `MockWebSocketClient` ở Phase 3 và `RealWebSocketClient` cho `/ws/v1/sessions/{session_id}` ở Phase 4). Theo [[API_CONTRACT]], WebSocket chỉ truyền metadata, mặc định không truyền luồng video.

## Hạn chế
- WebSocket không bảo đảm giao đúng một lần (exactly-once); khi mất kết nối, Frontend cần gọi lại REST API để bù lịch sử sự kiện và khử trùng theo `event_id`.
- Phải đóng kết nối (`subscription.close()`) khi người dùng rời trang để tránh rò rỉ tài nguyên và bộ nhớ.

## Tài liệu tham khảo
- [MDN WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket). Truy cập ngày 2026-12-01.

## Liên quan
[[WebSocket]], [[API_CONTRACT]], [[REST_API]], [[Mock_API]], [[FRONTEND_ARCHITECTURE]]
