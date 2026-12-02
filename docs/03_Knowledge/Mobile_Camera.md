---
title: "Camera điện thoại"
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

# Camera điện thoại

## Khái niệm
Điện thoại cung cấp hình ảnh cho PC; AI và lưu metadata vẫn ở PC.

## Nguyên lý
App/driver biến camera điện thoại thành thiết bị Windows, Backend chọn từ danh sách như webcam.

## Ví dụ và code
DroidCam qua Wi-Fi/USB hoặc Connected Camera tương thích; không nhận URL điện thoại ở Backend.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
cameras = httpx.get("http://127.0.0.1:8000/api/v1/cameras").json()
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Chỉ discovery đã thử; Wi-Fi/USB Android/iPhone chưa capture thật. Không phát triển app điện thoại riêng.

## Tham khảo
[Tài liệu gốc](https://droidcam.app/windows/), đối chiếu ngày2026-12-01.

## Liên quan
[[Virtual_Camera]], [[CAMERA_ARCHITECTURE]], [[MOBILE_CAMERA_TEST]]

## Phase 4 bước 1 — 2026-12-01

### Thiết lập do người dùng thực hiện trên Windows
DroidCam Wi-Fi: PC/điện thoại cùng mạng, mở app và chọn thiết bị trong Client.
Android USB: USB Debugging và driver đúng hãng nếu cần; tự cấp quyền khi điện thoại hỏi.
iPhone USB: cáp dữ liệu, Trust PC và Apple Mobile Device Support theo tài liệu hãng.
Không nhầm cặp app/client Classic với bản mới. Không script nào của dự án tự cài driver hoặc kết nối điện thoại.
[DroidCam hướng dẫn chính thức](https://droidcam.app/help/).

Connected Camera: tài liệu Microsoft yêu cầu Windows11, Android10+, Link to Windows1.24022.0+.
Người dùng liên kết tại Settings→Bluetooth & devices→Mobile devices và bật Use as connected camera.
Không áp hướng dẫn Android này cho iPhone. Backend chỉ dùng nếu driver xuất hiện và đọc được qua DirectShow.
[Microsoft](https://support.microsoft.com/en-gb/windows/apps/phonelink/use-your-mobile-device-s-camera).

Trong ứng dụng: chủ động bật AEG_WEBCAM_ENABLED, GET /cameras, chọn sourceId/token, POST probe hoặc preview
với consent và activateWebcam=true. Không tự reconnect; rút cáp/mất Wi-Fi phải chọn/bắt đầu lại có chủ động.
Chưa capture điện thoại thật, xem [[MOBILE_CAMERA_TEST]].
