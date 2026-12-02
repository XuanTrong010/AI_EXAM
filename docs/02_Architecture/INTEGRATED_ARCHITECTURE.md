---
title: "Kiến trúc tích hợp Version 2"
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

# Kiến trúc tích hợp Version 2

## Phạm vi đã giao và thực trạng
Phase4 bước1: Codex tích hợp AI/Backend/camera, dừng ở bàn giao; không sửa Frontend hoặc làm Phase5.
Nhánh integration/phase-4 từ dcb4f7e cùng mã Phase1/2 chưa commit được giữ và mở rộng theo nhiệm vụ mới.
Frontend tại feature/frontend/4f55053 được đọc trực tiếp để đối chiếu, không merge mã UI.
Phase1/3 review Claude CONDITIONAL PASS, Phase2 có95PASS; chưa tìm thấy PHASE_2_REVIEW hoặc kế hoạch Phase4 trước phiên.
Các review bên ngoài ở worktree Frontend là bằng chứng lịch sử, không là review Phase4.

## Module thực tế
| Module | Trách nhiệm |
| --- | --- |
| ai_engine/camera_sources.py | DirectShow enumerate moniker/PropertyBag, index/token, kiểm lại trước mở; không khởi động filter |
| ai_engine/video_capture.py | Một interface ảnh/video/int camera/CameraSource, đọc/index/offset/FPS/size/close |
| AIPipeline + ObjectDetector + PoseEstimator | Model một lần/phiên, inference native trong worker, cảnh quay; Pose IMAGE CPU num_poses4 |
| backend/app/sources.py | Quyền sở hữu nguồn cho AI/probe/preview; preview không AI có lease120s và cooperative stop |
| backend/app/ai_adapter.py | Mapping config, gọi lại pipeline, overlay và encode JPEG chủ động |
| worker.py / services.py | Queue8, validation/sampling/event lifecycle, SQLite transaction rồi công bố JPEG/WS |
| preview.py | Một JPEG RAM≤512KiB, TTL5s, tối đa4 stream, resize tối đa960px ngang, nhịp≤10FPS |
| routers.py / schemas.py | REST/Pydantic/error schema/OpenAPI0.4.0; WS transport riêng |
| websocket.py | Metadata queue16/client,16client, rate500ms, timeout2s, heartbeat10s, close handshake hữu hạn |

## Quyền riêng tư và lỗi
Không camera khi startup/GET inventory. Camera cần AEG_WEBCAM_ENABLED=true, POST activateWebcam=true,
consent và cameraToken từ danh sách. Tạo session không mở nguồn.
previewEnabled=false mặc định; bật theo yêu cầu cho phiên mới. Ảnh/video/JPEG/pose không ghi vào DB hoặc log.
Chỉ nguồn trong allowlist, không URL/RTSP/IP điện thoại tùy ý. Mọi AI chạy trên PC; không gửi dữ liệu lên dịch vụ AI.
DB schema v1 giữ nguyên; JSON config nhận cờ mới bằng default Pydantic, không drop/migrate ngầm.
Consumer vẫn rút queue/đóng worker nếu ghi trạng thái lỗi cũng thất bại; DB không phục hồi thì startup sau xử lý interrupted.
Native call kẹt không cưỡng bức hủy được bằng thread, không báo release khi chưa kết thúc.

## Ranh giới nghiệm thu
CGI/models thật và TCP đã đo; thiết bị camera vật lý, điện thoại và browser Frontend chưa nghiệm thu.
DirectShow không bảo đảm thấy camera chỉ có Media Foundation; không đổi index/backend âm thầm.
Chỉ một app Uvicorn process/một nguồn; process lock bảo vệ DB, không điều khiển ứng dụng camera khác của Windows.
[[INTEGRATION_DATA_FLOW]], [[CAMERA_ARCHITECTURE]], [[API_CONTRACT]], [[PHASE_4_BACKEND_RESULTS]], [[PHASE_4_BACKEND_HANDOFF]].
