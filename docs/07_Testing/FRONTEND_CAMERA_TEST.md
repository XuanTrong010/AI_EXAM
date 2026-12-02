---
title: "Kiểm thử giao diện chọn nguồn và Camera (Phase 4)"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
  - phase-4
---

# Kiểm thử giao diện chọn nguồn và Camera (Phase 4)

## Thành phần giao diện
`frontend/src/components/monitoring/SourceSelector.tsx` cung cấp bộ chọn nguồn thống nhất trên trang Giám sát trực tiếp (`/monitoring`) cho:
- File video / ảnh trong allowlist `AEG_SOURCE_ROOT` (`GET /api/v1/sources`).
- Camera laptop, camera USB và camera điện thoại được Windows nhận diện qua DirectShow (`GET /api/v1/cameras`), chỉ đọc danh sách, **không tự động bật camera** khi mở trang.

## Kết quả kiểm thử thực tế trên trình duyệt
| Kịch bản | Trạng thái | Chi tiết quan sát |
| --- | --- | --- |
| Liệt kê file allowlist máy chủ | **PASS** | Hiển thị `synthetic_person.avi`, `synthetic_person.png`, `synthetic_person_overlay.png` kèm kích thước tệp |
| Liệt kê camera Windows DirectShow (`GET /cameras`) | **PASS** | Hiển thị `[#0] Integrated Camera (dshow • not_tested)` và `[#1] DroidCam Video (dshow • not_tested)` cùng badge `AEG_WEBCAM_ENABLED=false` |
| Chặn mở camera khi server tắt (`403`) | **PASS** | Gửi `POST /sources/check` với `activateWebcam=true` khi server khóa camera -> hiển thị thông báo lỗi rõ ràng, không tự chuyển Mock Mode |
| Kiểm tra nguồn file video (`POST /sources/check`) | **PASS** | Đọc `synthetic_person.avi` trả `640×640`, `12.0 FPS`, `Frame #0` |
| Preview nguồn không AI JPEG (`POST /previews`) | **PASS** | Hiển thị ảnh thô (`overlayRendered=false`, `960×960`, `object-contain`), khóa nút Start AI khi preview đang giữ nguồn, dừng sạch trước khi chạy AI |
| Capture webcam laptop vật lý | **NOT TESTED** | Chưa bật `AEG_WEBCAM_ENABLED=true` và chưa có phiên diễn tập camera vật lý được xác nhận |
| Capture camera USB vật lý | **NOT TESTED** | Không có thiết bị camera USB vật lý kết nối trong phiên kiểm thử |
| Capture camera điện thoại (DroidCam / Connected Camera) | **NOT TESTED** | Driver DroidCam có trong danh sách DirectShow nhưng chưa kết nối điện thoại vật lý được cho phép |

## Liên quan
[[PHASE_4_E2E_RESULTS]], [[PHASE_4_FRONTEND_RESULTS]], [[FRONTEND_INTEGRATION]], [[PHASE_4_FRONTEND_HANDOFF]]
