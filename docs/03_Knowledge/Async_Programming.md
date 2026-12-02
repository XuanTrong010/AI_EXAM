---
title: "Lập trình bất đồng bộ"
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

# Lập trình bất đồng bộ

## Khái niệm
Điều phối công việc chờ I/O bằng async/await, không đồng nghĩa tự chạy CPU song song.

## Nguyên lý hoạt động
Event loop chạy coroutine; blocking I/O/ORM chuyển to_thread, inference có producer thread riêng.

## Ví dụ minh họa
Client WS chậm chỉ ảnh hưởng sender của chính nó.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
packet = await asyncio.to_thread(queue.get, True, 0.1)
```

## Vai trò trong dự án
Lifespan/consumer/WS dùng async, router nghiệp vụ đồng bộ qua threadpool.

## Ưu điểm và hạn chế
Phục vụ nhiều kết nối nhẹ; chạy inference trực tiếp trên event loop sẽ chặn các client.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.python.org/3.11/library/asyncio.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[Worker_Thread]], [[WebSocket]], [[PHASE_2_PROGRESS]].
