---
title: "Truyền hình ảnh camera"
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

# Truyền hình ảnh camera

## Khái niệm
Cung cấp ảnh preview qua HTTP riêng với kênh metadata WebSocket.

## Nguyên lý
Worker encode một JPEG mới nhất; MJPEG ghép các part JPEG, client chậm nhận latest, không có queue ảnh tăng vô hạn.

## Ví dụ và code
Ảnh có X-Frame-Index/X-Offset-Ms; AI overlay đã vẽ, không lưu JPEG vào DB.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
response = Response(jpeg_bytes, media_type="image/jpeg", headers={"Cache-Control": "no-store"})
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Dễ dùng ở localhost; không audio/adaptive codec/full video history; MJPEG ngốn băng thông hơn codec video.

## Tham khảo
[Tài liệu gốc](https://fastapi.tiangolo.com/advanced/custom-response/#streamingresponse), đối chiếu ngày2026-12-01.

## Liên quan
[[Video_Synchronization]], [[WebSocket]], [[CAMERA_ARCHITECTURE]]
