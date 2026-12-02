---
title: "WebSocket"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - knowledge
---

# WebSocket

## Khái niệm
WebSocket là kết nối hai chiều kéo dài giữa client và server, phù hợp gửi sự kiện mà client không phải hỏi liên tục.

## Nguyên lý hoạt động
Sau handshake, hai bên trao đổi message. Ứng dụng cần quản lý mất kết nối, heartbeat, queue hữu hạn và thứ tự message.

## Ưu điểm
Giảm độ trễ cập nhật và hỗ trợ trao đổi hai chiều.

## Nhược điểm
Không tự có lịch sử bền vững hoặc giao đúng một lần; client chậm có thể gây tăng bộ nhớ nếu không giới hạn queue.

## Vai trò trong dự án
Dự kiến phát metadata sự kiện từ Backend tới React; chưa triển khai ở Phase 0.

## Ví dụ minh họa
Client nhận event.created, khử trùng theo event_id; sau reconnect đọc REST để bù phần sự kiện bị lỡ.

## Tài liệu tham khảo
[FastAPI WebSockets](https://fastapi.tiangolo.com/advanced/websockets/). Truy cập ngày 2026-12-01.

## Liên quan
[[FastAPI]], [[API_CONTRACT]], [[DATABASE]], [[DATA_FLOW]]

## Bổ sung Phase 2 — 2026-12-01
## Khái niệm
Kết nối hai chiều kéo dài để phát metadata nhanh hơn polling.

## Nguyên lý hoạt động
Mỗi kết nối có queue/sender/receiver; timeout/rate-limit và cleanup độc lập worker.

## Ví dụ minh họa
event.created gửi sau khi khoảng quan sát đã lưu; reconnect bù REST.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
queue = asyncio.Queue(maxsize=16)
await websocket.send_json({"type": "heartbeat", "data": {"state": "alive"}})
```

## Vai trò trong dự án
websocket.py; không truyền video/ảnh/landmark.

## Ưu điểm và hạn chế
Cập nhật liên tục nhưng không tự có replay/exactly-once; client chậm cần backpressure.

## Tài liệu tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/advanced/websockets/), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[WEBSOCKET_PROTOCOL]], [[Async_Programming]], [[PHASE_2_PROGRESS]].
