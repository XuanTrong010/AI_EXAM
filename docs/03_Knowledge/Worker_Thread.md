---
title: "Worker thread"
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

# Worker thread

## Khái niệm
Luồng nền thực hiện xử lý nặng ngoài handler/event loop.

## Nguyên lý hoạt động
Một producer giữ vòng đời model, Event yêu cầu dừng; bounded Queue tạo backpressure.

## Ví dụ minh họa
Stop trả stopping, đợi native inference hiện tại rồi đóng capture/model.

## Code đơn giản
Đoạn rút gọn minh họa nguyên lý, không phải lệnh chạy độc lập đầy đủ.
```python
stop = threading.Event()
thread = threading.Thread(target=run_pipeline, daemon=True)
```

## Vai trò trong dự án
worker.py và RealAIAdapter; từng DB operation dùng Session riêng.

## Ưu điểm và hạn chế
Đơn giản và dùng được thư viện native; không cưỡng bức hủy thread đang kẹt native call.

## Tài liệu tham khảo
[Tài liệu gốc](https://docs.python.org/3.11/library/threading.html), đối chiếu2026-12-01; hiện thực cụ thể trong backend/app/.

## Liên quan
[[Async_Programming]], [[AI_Pipeline]], [[PHASE_2_PROGRESS]].
