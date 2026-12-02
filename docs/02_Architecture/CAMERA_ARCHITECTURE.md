---
title: "Kiến trúc nguồn camera và preview"
type: phase-4
status: implemented
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Kiến trúc nguồn camera và preview

## Các loại nguồn
- image/video: định danh tương đối trong AEG_SOURCE_ROOT, suffix/kích thước≤500MiB, chặn traversal/symlink ra ngoài.
- webcam: webcam:N với N lấy từ GET /api/v1/cameras, không mặc định N=0.
- Laptop/USB/DroidCam/điện thoại được Windows nhận diện dùng chung CameraSource DirectShow nếu driver tương thích.
  Không nhận IP điện thoại, URL tải video, hoặc tự cài app/driver. Windows Connected Camera có thể chỉ hiện ở backend khác;
  trường hợp không có trong danh sách được ghi unsupported/not_tested, không đoán index MSMF.

## Danh sách và lựa chọn
Windows COM System Device Enumerator đọc FriendlyName và DevicePath; không BindToObject/filter/start capture.
DevicePath chỉ hash thành token, không trả hoặc lưu raw hardware path. ID và token gắn thứ tự DirectShow hiện tại.
Catalog đối chiếu token lúc start/probe/preview, VideoCapture kiểm lại ngay trước cv2.VideoCapture(index,CAP_DSHOW).
Thiết bị bị rút/đổi thứ tự → yêu cầu chọn lại; không tự reconnect hoặc đổi camera.
Đây là discovery, không chứng minh thiết bị đang truyền hình; captureStatus luôn not_tested cho inventory.

## API thao tác
GET cameras → chọn sourceId/deviceToken → POST sources/check (tùy chọn, có mở một frame rồi đóng)
→ POST previews (không AI) hoặc tạo session/config previewEnabled rồi POST start.
Dừng preview trước khi start AI. POST stop yêu cầu dừng, client chờ completed/failed; không giả đã release khi stopping.
Không có frame thì GET ảnh/stream trả404, không mở nguồn ngầm. Preview không AI tối đa120s cooperative;
stream HTTP tối đa120s/kết nối, có thể kết nối lại để đọc cùng worker đang chạy.
GET không tự mở lại camera. Mất nguồn → failed, không retry tự động.

## Giới hạn đã đo/thiết kế
Một nguồn/worker; queue AI8, mỗi JPEG≤512KiB, latest cache một frame/owner và TTL5s, encoder≤10FPS,
4 MJPEG client; consumer dọn cache hết hạn. Stop chủ động xóa ảnh cache; EOF giữ tối đa TTL để lấy frame cuối.
Số byte này không gồm model/runtime/buffer ảnh native; không tuyên bố tổng RAM ứng dụng≤một JPEG.
Mutex trong process và lock DB không phải khóa camera toàn Windows; ứng dụng khác có thể chiếm nguồn.
Camera native có thể block vượt timeout; stop không phải hard cancel.

## Nguồn và bằng chứng
[Microsoft System Device Enumerator](https://learn.microsoft.com/en-us/windows/win32/directshow/using-the-system-device-enumerator),
[OpenCV VideoCapture](https://docs.opencv.org/4.x/d8/dfe/classcv_1_1VideoCapture.html).
Liệt kê thật thấy Integrated Camera và DroidCam Video; chưa mở/capture hai thiết bị.
[[MOBILE_CAMERA_TEST]], [[Mobile_Camera]], [[Virtual_Camera]], [[Camera_Streaming]], [[PHASE_4_BACKEND_HANDOFF]].

## Sửa cấu hình camera Phase 4 — 2026-12-01

Cấu hình cục bộ đã được bật theo yêu cầu người phụ trách trong .env của checkout Backend;
giá trị mặc định repo vẫnfalse. Ưu tiên process>.env>default, cần restart snapshot.
Discovery/selection không capture; giữ consent/activation/token. [[PHASE_4_CAMERA_CONFIG_FIX]], [[PHASE_4_CAMERA_CONFIG_RESULTS]].
