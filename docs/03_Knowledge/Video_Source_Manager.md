---
title: "Quản lý nguồn video"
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

# Quản lý nguồn video

## Khái niệm
Điểm điều phối quyền mở nguồn giữa AI, probe và preview.

## Nguyên lý
Claim một nguồn dưới lock, xử lý trong thread, close context rồi mới cho nguồn khác chạy.

## Ví dụ và code
Đang preview camera mà start AI trả409 SOURCE_BUSY; dừng preview trước khi tạo luồng AI.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
with VideoCapture(path, allow_webcam=False) as source:
    frame = source.read()
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Đơn giản cho một máy; native read có thể block, timeout cooperative không thay hard cancel.

## Tham khảo
[Tài liệu gốc](https://docs.opencv.org/4.x/d8/dfe/classcv_1_1VideoCapture.html), đối chiếu ngày2026-12-01.

## Liên quan
[[Worker_Thread]], [[CAMERA_ARCHITECTURE]], [[INTEGRATION_DATA_FLOW]]
