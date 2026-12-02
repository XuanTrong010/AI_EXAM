---
title: "Hợp đồng API Backend 0.4.0"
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

# Hợp đồng API Backend 0.4.0

## Trạng thái và nguồn sự thật
Phase4 bước1 đã xác định bề mặt Backend để Antigravity tích hợp; chưa là nghiệm thu Frontend hoặc chấp thuận của owner UI.
OpenAPI runtime /openapi.json và bản xuất backend/openapi.json chứa đầy đủ request/response/constraints;
33 REST operation, WS riêng. Hợp đồng Phase0/2 dự thảo được thay bằng hiện thực, migration ở [[PHASE_4_API_COMPATIBILITY]].
Giữ nguyên GET /health và core path/event.created, không tạo alias API trùng.

## Quy ước
Base URL http://127.0.0.1:8000; WS ws://127.0.0.1:8000. Local-only, không auth/RBAC, một process Uvicorn.
JSON UTF8; response camelCase, nhận request camelCase/snake_case; query snake_case.
UTC ISO8601 cóZ cho giờ xử lý; offsetMs/offset_ms từ đầu nguồn, không phải UTC giờ quay.
Confidence detector trong[0,1], không là xác suất gian lận. FPS là FPS xử lý, latency/inference đơn vị ms.
Không dữ liệu trả null/hasData=false/mảng rỗng; không tạo accuracy, profile hay kết luận cá nhân.
Lỗi domain/validation: {"error":{"code":"...","message":"..."}}, không echo input/traceback;
OpenAPI ErrorRead khớp422 thực tế. Host sai có thể bị middleware trả400 text trước router.

| HTTP | Ý nghĩa |
| --- | --- |
| 201 | Bản ghi session/snapshot được tạo, không bắt đầu nguồn |
| 202 | Start AI/preview đã được nhận, cần chờ status/frame |
| 403 | Camera chưa được bật máy chủ hoặc thiếu activateWebcam |
| 404 | Resource/camera không có, frame/cache đã hết hạn |
| 409 | Nguồn bận/trạng thái xung đột/token đổi/frame bị thay hoặc không đọc được |
| 422 | Schema/nguồn/config/model/GPU không hợp lệ |
| 429 | Đạt giới hạn stream |
| 503 | Model/DB/enumerator/worker chưa sẵn sàng |

## Endpoint hiện thực
| Method | Path | Thành công |
| --- | --- | --- |
| GET | `/health` | 200 |
| GET | `/api/v1/sources` | 200 |
| GET | `/api/v1/cameras` | 200 |
| POST | `/api/v1/sources/check` | 200 |
| POST | `/api/v1/previews` | 202 |
| GET | `/api/v1/previews/{identifier}` | 200 |
| POST | `/api/v1/previews/{identifier}/stop` | 200 |
| GET | `/api/v1/previews/{identifier}/frame.jpg` | 200 |
| GET | `/api/v1/previews/{identifier}/stream.mjpeg` | 200 |
| GET | `/api/v1/sessions/{identifier}/preview.jpg` | 200 |
| GET | `/api/v1/sessions/{identifier}/preview.mjpeg` | 200 |
| GET | `/api/v1/models` | 200 |
| GET | `/api/v1/settings` | 200 |
| PATCH | `/api/v1/settings` | 200 |
| POST | `/api/v1/sessions` | 201 |
| GET | `/api/v1/sessions` | 200 |
| GET | `/api/v1/sessions/{identifier}` | 200 |
| PATCH | `/api/v1/sessions/{identifier}` | 200 |
| POST | `/api/v1/sessions/{identifier}/start` | 202 |
| POST | `/api/v1/sessions/{identifier}/stop` | 200 |
| GET | `/api/v1/events` | 200 |
| GET | `/api/v1/sessions/{identifier}/events` | 200 |
| GET | `/api/v1/events/{identifier}` | 200 |
| PATCH | `/api/v1/events/{identifier}/review` | 200 |
| GET | `/api/v1/sessions/{identifier}/frame` | 200 |
| GET | `/api/v1/metrics` | 200 |
| GET | `/api/v1/dashboard/summary` | 200 |
| GET | `/api/v1/analytics/performance` | 200 |
| GET | `/api/v1/reports` | 200 |
| GET | `/api/v1/reports/{identifier}` | 200 |
| POST | `/api/v1/reports/{identifier}/snapshots` | 201 |
| GET | `/api/v1/report-snapshots/{identifier}` | 200 |
| GET | `/api/v1/reports/{identifier}/export` | 200 |

## Session và cấu hình
State: created→starting→running→stopping→completed; EOF có thể running→completed; lỗi→failed.
Không start hai lần, không restart phiên terminal; stop terminal idempotent. Một active AI/preview/probe.
startedAt=null trước start. Session config/modelVersions là snapshot, không thay config khi đang chạy.
Defaults settings chỉ áp dụng phiên mới; previewEnabled=false. Models yolo26n/pose-lite/combined,
computeDevice cpu/gpu, pose chạyCPU; GPU chỉ khi runtime hỗ trợ, không URL weights tùy ý.

Request minh họa (không phải kết quả thí nghiệm):
```json
{"name":"Diễn tập CGI","videoSource":"demo.avi","sourceType":"video","consentConfirmed":true,"config":{"modelName":"combined","computeDevice":"cpu","detectionEnabled":true,"poseEnabled":true,"inputImageSize":320,"previewEnabled":true}}
```
POST /sessions trả201, SessionRead; sau đó POST /sessions/{UUID}/start body{} trả202.
Trích trường response, không phải response đầy đủ:
```json
{"sessionId":"<UUID>","status":"created","createdAt":"2026-12-01T12:00:00.000Z","startedAt":null,"endedAt":null,"isMock":false}
```

## Nguồn và camera
GET /sources trả list file tương đối, tối đa100; sourceType image/video. GET /cameras trả
enabled/enumerationSupported/devices[{sourceId,index,name,deviceToken,backend,captureStatus}]/errorCode.
Inventory không bật camera, captureStatus=not_tested. Chỉ DirectShow, không đoán index backend khác.
POST /sources/check và /previews nhận SourceRequest:
videoSource/sourceType/consentConfirmed=true/activateWebcam/cameraToken.
File phải trong allowlist≤500MiB, không upload/URL; camera cần env flag true + activateWebcam=true + token hiện tại.
Start camera session body{activateWebcam:true,cameraToken:"token lấy từ danh sách"}; session đã ghi sourceId webcam:N.
Probe đọc một frame rồi đóng, trả readable/width/height/sourceFps/fpsIsEstimated/frameIndex/offsetMs.
Probe409 khi nguồn bận; không đảm bảo mở được sau đó nếu ứng dụng khác chiếm thiết bị.
Preview không AI trả previewId/status/sourceType/errorCode/frameIndex/offsetMs/width/height/overlayRendered/expiresInSeconds.
Chỉ một preview tạm được nhớ, preview cũ404 khi thay nguồn; không lưu session hoặc ảnh DB cho preview này.

## Ảnh, MJPEG và đồng bộ
Ảnh/stream chỉ đọc worker đã khởi động chủ động. Frame chưa sẵn sàng hoặc TTL hết hạn404, previewEnabled=false409.
JPEG headers: X-Frame-Index/X-Offset-Ms/X-Frame-Width/X-Frame-Height/X-Overlay-Rendered, Cache-Control:no-store.
Query frame_index tùy chọn cho JPEG: khác bản mới nhất trả409 FRAME_REPLACED.
MJPEG multipart/x-mixed-replace; boundary=frame; mỗi part Content-Type/Content-Length và cùng headers frame.
AI preview đã vẽ overlay ngay trên frame AI, raw source preview overlayRendered=false; không overlay lần hai ở Frontend.
Metadata latest /frame có width/height theo ảnh xử lý gốc, detections xywh normalized; JPEG có thể resize≤960px.
Không bảo đảm WS và phần đang hiển thị của thẻ img MJPEG trùng frame. [[Video_Synchronization]].
Một JPEG RAM≤512KiB/TTL5s, queue8, tối đa4 stream; không lưu ảnh/video/pose mặc định. GET không tái mở camera.

## Phân trang và lọc
Sessions/events/metrics: page≥1/page_size1..100, response items/total/page/pageSize/totalPages.
Events nhận limit/cursor từ draft cũ; cursor gắn bộ lọc/size, là offset pagination, không snapshot.
Sessions search/status/sort/order/since/until; events session_id/event_type/review_status/search/sort/order/since/until.
since/until bắt buộc múi giờ nếu truyền, since≤until. Reports list limit1..100/offset≥0, tối đa2000 event chi tiết,
eventsTruncated=true nếu cắt; aggregate vẫn toàn bộ. Snapshot chỉ sau terminal, export JSON hoặcCSV; PDF chưa có.
Review unreviewed/confirmed_observation/dismissed/uncertain, ghi chú thủ công; event hiện có phone_visible/multiple_persons_in_frame.
[[WEBSOCKET_PROTOCOL]], [[PHASE_4_BACKEND_HANDOFF]], [[CAMERA_ARCHITECTURE]], [[DATABASE_ERD]].

## Phase 5 — 2026-12-02

Backend0.5.0 bổ sung theo nhiệm vụPhase 5, giữ đường dẫn/schemaPhase 4 cũ. Contract chi tiết request/response/query/default/error tại [[PHASE_5_API_COMPATIBILITY]], snapshot backend/openapi.json.
Không actionevent/perpersonAPI; ownerFrontend cần nhận bàn giao trước triển khai UI mới.
