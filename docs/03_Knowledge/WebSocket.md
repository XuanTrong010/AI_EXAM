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
