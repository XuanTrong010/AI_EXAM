---
title: "Camera ảo"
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

# Camera ảo

## Khái niệm
Driver xuất một nguồn hình ảnh như thiết bị camera để ứng dụng khác sử dụng.

## Nguyên lý
OpenCV truy cập backend/index của driver; tên thiết bị không chứng minh đang có video từ điện thoại.

## Ví dụ và code
DroidCam Video xuất hiện trong inventory nhưng vẫn phải probe/preview chủ động để kiểm hình ảnh.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
selection = {"videoSource": device["sourceId"], "cameraToken": device["deviceToken"]}
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Mỗi backend có thứ tự index riêng; driver có thể thiếu DirectShow hoặc bị ứng dụng khác chiếm.

## Tham khảo
[Tài liệu gốc](https://learn.microsoft.com/en-us/windows/win32/directshow/using-the-system-device-enumerator), đối chiếu ngày2026-12-01.

## Liên quan
[[Mobile_Camera]], [[Video_Source_Manager]]
