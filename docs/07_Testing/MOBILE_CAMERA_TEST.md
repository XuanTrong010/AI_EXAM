---
title: "Kiểm thử camera điện thoại và thiết bị"
type: phase-4
status: NOT_TESTED
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Kiểm thử camera điện thoại và thiết bị

## Phân biệt discovery và capture
Camera inventory thật bằng Windows DirectShow đã chạy, không mở capture/filter.
Quan sát hai thiết bị: index0 Integrated Camera, index1 DroidCam Video. Không hardcode các index này vào ứng dụng;
thứ tự/token có thể thay đổi. CaptureStatus not_tested là đúng, không nâng lên available/readable khi chưa đọc frame.

| Trường hợp | Kết quả | Bằng chứng/điều kiện |
| --- | --- | --- |
| DirectShow enumerate Windows thật | PASS | Hai tên ở trên, không ảnh/video/device path được giữ |
| Token đổi/camera không còn/không tự đổi nguồn | PASS với camera giả | Test CameraSource.verify và Catalog |
| Camera bị chiếm/mất frame/release | PASS với capture giả | OSError/failed, context close; không auto reconnect |
| Webcam laptop đọc/preview/AI thật | NOT TESTED | Chưa mở camera vật lý/có nguồn diễn tập được xác nhận trong phiên |
| CameraUSB thực | NOT TESTED | Chưa có phiên captureUSB |
| DroidCamAndroid Wi-Fi/USB | NOT TESTED | Driver được liệt kê không chứng minh điện thoại đang nối/truyền hình |
| DroidCamiPhone Wi-Fi/USB | NOT TESTED | Chưa có kiểm chứng iPhone |
| WindowsConnectedCamera | NOT TESTED | Chưa kiểm driver/Windows/điện thoại cụ thể qua DirectShow |

## Quy trình thực hiện sau bởi người vận hành
Chuẩn bị cảnh diễn tập có đồng ý, đóng ứng dụng đang chiếm camera, bật cấu hình/consent một cách chủ động.
GET cameras→chọn record/token→POST sources/check→POST preview→kiểm nguồn/size/FPS/index→stop và chờrelease.
Tiếp đến start AI với cùng selection mới, kiểm nhiều đối tượng, rút cáp/mất Wi-Fi, chờfailed, không tự nối lại.
Kết thúc không còn worker/client, nguồn được đóng; chưa ghi PASS các bước này trước khi thực thi thật.
Hướng dẫn Android/iPhone và driver [[Mobile_Camera]], API [[CAMERA_ARCHITECTURE]], [[PHASE_4_BACKEND_HANDOFF]].
