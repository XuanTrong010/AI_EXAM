---
title: "Bàn giao Phase 4 bước1 cho Antigravity"
type: phase-4
status: ready_for_frontend_integration
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Bàn giao Phase 4 bước1 cho Antigravity

## Trạng thái, nhánh và mốc mã
Codex→Antigravity; chỉ bàn giao bằng file, chưa gửi tin nhắn hoặc giả định Antigravity đã nhận.
Backend0.4.0 trên integration/phase-4, HEADdcb4f7e. Mã Phase1/2/4 vẫn chưa commit/push;
HEAD một mình không tái tạo hiện trạng. Không reset worktree, stage hoặc commit hộ công việc khác.
Frontend feature/frontend/4f55053 không sửa/merge ở bước này. Có thể chạy Backend từ worktree Codex,
Frontend từ worktree riêng qua loopback; merge/commit mã đã review do người phụ trách phối hợp sau.
Trạng thái sẵn sàng cuối cùng xem [[PHASE_4_PROGRESS]], bằng chứng [[PHASE_4_BACKEND_RESULTS]].

## Khởi động
Chạy tại gốc worktree chứa file này, Python3.11.9; không dùng nhầm Backend Phase0 ở worktree Frontend.
PowerShell7 đã kiểm tra, Windows PowerShell5.1 bị chính sách hiện có chặn script; không đổi ExecutionPolicy.

```powershell
.\scripts\check_environment.ps1
.\scripts\setup.ps1 -CheckOnly
.\scripts\start_backend.ps1
# Hoặc lệnh trực tiếp, dùng được khi không chạy ps1:
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 -m backend.init_db
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
```

Máy mới: setup.ps1 cài Backend; -InstallAI là opt-in cho môi trường cần AI, xem ai_engine/README.md.
Model tải bằng download_models chủ động riêng, không startup tự tải.
Frontend chạy ở checkout riêng với scripts/start_frontend.ps1 -FrontendPath <checkout/frontend>;
start_dev.ps1 có cùng tham số, không chuyển Mock/Live Mode. Nếu không có package.json thì báo lỗi rõ.
Ctrl+C Backend chờ worker đóng native call; không mở camera khi startup. Script start_dev dọn đúng cây Frontend do nó tạo.

Base URL http://127.0.0.1:8000; Swagger/docs, ReDoc/redoc, OpenAPI/openapi.json.
WebSocket ws://127.0.0.1:8000/ws/v1/sessions/{sessionId}.
CORS localhost/127.0.0.1:5173, không wildcard/credentials; chỉ localhost nghiên cứu, chưa auth/RBAC.

## Endpoint hiện thực
Danh sách đầy đủ33 operation và schema ở [[API_CONTRACT]] và backend/openapi.json, không chỉ danh sách dự kiến.
Nhóm health/sources/cameras/sessions/events/metrics/dashboard/analytics/models/settings/reports/snapshots/preview.
Review PATCH /events/id/review, dashboard /dashboard/summary, WS /ws/v1/sessions/id; không dùng alias khác.

## File/ảnh mô phỏng → AI → preview
Đặt file được phép trong AEG_SOURCE_ROOT (.tools/sources mặc định), lấy identifier bằng GET /api/v1/sources.
Không gửi đường dẫn tuyệt đối, fileupload hoặc URL. Ví dụ body (không phải kết quả thực nghiệm):
```json
{"name":"Diễn tập CGI","videoSource":"demo.avi","sourceType":"video","consentConfirmed":true,"config":{"modelName":"combined","computeDevice":"cpu","detectionEnabled":true,"poseEnabled":true,"previewEnabled":true,"inputImageSize":320}}
```
POST /api/v1/sessions→201; trích response:
```json
{"sessionId":"<UUID>","status":"created","startedAt":null,"endedAt":null,"isMock":false}
```
Response đầy đủ có createdAt/config/modelVersions/totalFrames/notes/metrics nullable; xem SessionRead/OpenAPI.
POST /api/v1/sessions/UUID/start body{}→202, chờ frame.available hoặc metrics.tick;
POST /api/v1/sessions/UUID/stop→200 có thể stopping, chờ completed/failed trước mở nguồn khác.
State created/starting/running/stopping/completed/failed, không map trung gian thành active hoặc stopped.

## Camera laptop/USB/điện thoại
Người vận hành tự cấu hình .env AEG_WEBCAM_ENABLED=true nếu muốn, không ghi đè .env có sẵn.
GET /api/v1/cameras không mở nguồn, ví dụ cấu trúc:
```json
{"enabled":true,"enumerationSupported":true,"devices":[{"sourceId":"webcam:N","index":1,"name":"Tên thiết bị","deviceToken":"<token64hex từ server>","backend":"dshow","captureStatus":"not_tested"}],"errorCode":null}
```
N/index/token phải lấy từ cùng record thật, không dùng ví dụ làm cấu hình. Inventory không là capture PASS.
POST /api/v1/sources/check: SourceRequest với videoSource/sourceType=webcam/consentConfirmed=true/
activateWebcam=true/cameraToken. Trả readable,width,height,sourceFps,fpsIsEstimated,frameIndex,offsetMs;
409 SOURCE_UNREADABLE khi không đọc được, có thể bị ứng dụng khác chiếm hoặc mất nguồn.
Preview không AI: POST /api/v1/previews cùng body→202/previewId, GET /previews/id theo dõi,
GET /previews/id/frame.jpg hoặc /stream.mjpeg, POST /previews/id/stop rồi chờ terminal.
AI camera: createSession sourceType=webcam/videoSource=sourceId; POST /sessions/id/start
body{activateWebcam:true,cameraToken:"token thật"}. Không start khi preview còn giữ nguồn.
Không tự reconnect/đổi nguồn. DroidCam/Connected Camera chỉ khi driver Windows tương thích DSHOW;
Android/iPhone/Wi-Fi/USB setup và giới hạn [[Mobile_Camera]], bằng chứng vật lý [[MOBILE_CAMERA_TEST]].

## Video streaming và Bounding Box
previewEnabled=false mặc định. Chỉ khi bật cho session mới, GET /sessions/id/preview.jpg hoặc preview.mjpeg có ảnh.
GET trước frame404: retry có giới hạn, không tạo phiên/camera mới. Cache TTL5s, bị thay nguồn404;
JPEG?frame_index=K trả409 nếu không còn đúng K. No-store, không lưu ảnh/video vào DB.
JPEG headers X-Frame-Index, X-Offset-Ms, X-Frame-Width, X-Frame-Height, X-Overlay-Rendered được CORS expose.
MJPEG boundary=frame, mỗi part có Content-Type/Length và cùng headers frame.
AI overlay đã vẽ trực tiếp trên frame rồi resize cùng ảnh: **không vẽ VideoOverlay lần hai**.
Giữ aspect ratio/object-fit:contain, không ép thành16:9 gây méo. Box từ GET /frame là xywh normalized theo ảnh xử lý.
Các cờ overlays chốt trước start; tắt local overlay không xóa được hộp đã đốt vào JPEG.
Source preview không AI overlayRendered=false; không ghép metadata AI từ phiên khác lên nguồn này.
Không hứa WS và img MJPEG render đúng cùng index; chưa test đồng bộ browser E2E. [[Video_Synchronization]].
Cap4 stream; encoder≤10FPS/960px ngang/JPEG≤512KiB, latest một frame; stream kết thúc sau tối đa120s/kết nối
hoặc terminal/đổi nguồn. Reopen HTTP chỉ đọc cùng worker, không reopen camera. Preview nguồn không AI tự dừng120s cooperative.

## WebSocket schema
```json
{"schema_version":1,"type":"frame.available","sequence":3,"session_id":"<UUID>","timestamp":"2026-12-01T12:00:00.000Z","data":{"frame_index":0,"offset_ms":0,"width":640,"height":640,"overlay_rendered":true},"delivery":{"queue_wait_ms":0.1,"dropped_messages":0}}
```
Mẫu minh họa, không phải số đo. Types connection.status/session.status/event.created/metrics.tick/frame.available/error/heartbeat.
event.created đúng7field snake_case cũ, metrics.tick camelCase, frame.available snake_case.
Sequence reset mỗi kết nối; phát hiện dropped_messages/reconnect thì bù REST, dedup event_id.
Chỉ gửi text ping, thông điệp khác error INVALID_MESSAGE, quá1024byte close1009.
Close4404 phiên sai,4403 Origin sai,4429 vượt cap16. Đứt socket không dừng worker;
queue16/client/drop-oldest,500ms gửi/message, timeout2s/heartbeat10s. [[WEBSOCKET_PROTOCOL]].

## Các chức năng đã kiểm chứng và chưa kiểm chứng
Đã kiểm: REST/SQLite/transaction/lifecycle,6testmodel thật gồm previewCPU/GPU, JPEG/MJPEG/WS identity cùng frame,
source/probe ảnh thật, camera giả mất kết nối/token đổi/release, queue/cap/timeout, launcher thật và benchmark TCP.
Đa đối tượng CGI:1/3/5/10 detection, pose1/3/0/0; không là độ chính xác cảnh thật.
Chưa kiểm: laptop/USB/Android/iPhone capture thật, Connected Camera, WAN/auth, long soak, VFRPTS,
accuracy gán nhãn, browser Frontend tích hợp/đồng bộ. Không dùng các mục này để tuyên bố full-system PASS.

## Việc Antigravity cần làm
1. Cập nhật TS union status/model/nullability và schema WS phân loại; thêm camera/source/start/preview methods.
2. Chọn UUID/source từ server, bỏ sim-sess-001/synthetic frame khỏi Live Mode; giữ Mock Mode có nhãn.
3. Kết nối settings/models/sources/cameras, consent/start riêng và trạng thái mở/dừng nguồn rõ ràng.
4. Dùng JPEG/MJPEG đã vẽ overlay, giữ aspect ratio; retry404/409 có giới hạn, không bật camera khi route mount.
5. Hiển thị lỗi/rỗng/no-data, manualreview và báo cáo CSV/JSON; không dựng accuracy/nhãn quan sát chưa có thuật toán.
6. Chỉ chuyển Live có chủ động sau kiểm API; không giả browser đã nghiệm thu chỉ vì Backend PASS.

## Tiêu chí kiểm thử của Antigravity
Health/CORS→create→start→ảnh đúng nguồn + frame headers→WS/events→review→stop→reports;
một nguồn, retry/đổi nguồn sau stop, invalid/missing/busy source, disconnect/reconnect không dừng AI,
no-data/null, nhiều person, bbox không bị vẽ hai lần/không méo khi resize, Mock Mode vẫn có nhãn.
Đo riêng browserE2E nếu cần và bàn giao Claude nghiệm thu độc lập sau bước UI.
Lỗi/giới hạn mở [[PHASE_4_BUGS]], benchmark [[PHASE_4_BACKEND_BENCHMARK]], danh sách file tại PHASE_4_FILE_MANIFEST.json.

## Sửa cấu hình camera Phase 4 — 2026-12-01

Mốc sửa quyền camera: Backend live đã enabled=true sau restart nhờ .env cục bộ (không commit).
Không tự mở camera, token/activation/consent vẫn cần. Đọc [[PHASE_4_CAMERA_CONFIG_FIX]] trước cấu hình lại;
process environment có ưu tiên hơn file. Kiểm thử riêng [[PHASE_4_CAMERA_CONFIG_RESULTS]], physicalcapture vẫnNOTTESTED.
