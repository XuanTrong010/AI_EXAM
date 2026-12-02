---
title: "Đối chiếu API Phase 4 với Frontend"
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

# Đối chiếu API Phase 4 với Frontend

## Nguồn đối chiếu
backend/openapi.json0.4.0, Pydantic/router/WS; feature/frontend4f55053:
frontend/src/types/{domain,api}.ts, services/api/realApiService.ts, services/mock/mockApiService.ts,
config/env.ts, FRONTEND_ARCHITECTURE, PHASE_3_HANDOFF/RESULTS/REVIEW, INTEGRATION_GAP_ANALYSIS.
Chưa có PHASE_2_REVIEW, không thay bằng một review do Codex tự tạo.
Không merge Frontend vì bước1 cấm sửa UI; AI/Backend đang cùng workspace được mở rộng từ mã hiện có.

| Nhu cầu Frontend | API Backend thực tế | Bên Frontend cần thực hiện |
| --- | --- | --- |
| Health/dashboard | /health, /api/v1/dashboard/summary | Health không là model-ready; metric thiếu=null/hasData=false |
| Sessions CRUD/filter/page | /api/v1/sessions và /id | Union created/starting/running/stopping/completed/failed; startedAt nullable, config snapshot |
| Tạo/bắt đầu | POST sessions rồi POST /id/start | Thêm startSession; tạo bản ghi không mở camera hoặc tự active |
| Chọn mô hình | GET /models, GET/PATCH /settings | yolo26n/pose-lite/combined thật; cpu/gpu; không dùng tên sim-demo |
| Nguồn file | GET /sources, POST /sources/check | Chọn từ allowlist máy chủ; không nhập file hệ thống/URL tùy ý |
| Camera | GET /cameras, POST /sources/check | Chọn sourceId + token; không hardcode0 hoặc coi discovery là capture PASS |
| Preview không AI | POST /previews, GET /id, POST /id/stop | State riêng tạm RAM, phải dừng trước khi start AI |
| Monitoring AI | /sessions/id/preview.jpg hoặc preview.mjpeg | Chọn UUID thật, config previewEnabled=true trước start; bỏ synthetic frame khỏi Live Mode |
| Overlay | JPEG đã vẽ hộp trên cùng frame | Không vẽ VideoOverlay lần hai; giữ đúng aspect ratio, không dùng hộp WS mới lên ảnh cũ |
| Latest metadata | GET /sessions/id/frame, offset_ms tùy chọn | Cache mới nhất, offset cũ404; không có pose landmark/history |
| Events/review | GET /events,/sessions/id/events; PATCH /events/id/review | 4 trạng thái trung lập, snake request review_status/reviewer_note |
| Analytics/report | /analytics/performance, /reports, /reports/id/export | JSON/CSV; thiếu accuracy=[]; PDF server chưa có; list reports limit/offset |
| Realtime | /ws/v1/sessions/id | Discriminated union: connection.status/session.status/event.created/metrics.tick/frame.available/error/heartbeat |
| Reconnect | REST bù lịch sử, event UUID | sequence chỉ theo kết nối; dropped_messages không là số frame camera mất |

## Thay đổi hợp đồng để bàn giao
Giữ health, đường dẫn core REST/WS,7field event.created, query snake_case, response camelCase, lỗi thống nhất.
Mở rộng có chủ đích: nguồn/camera/preview; previewEnabled và cameraToken; size/frameIndex/offset JPEG headers;
frame.available thêm vào WS; status/model/nullability như [[PHASE_2_CONTRACT_PROPOSALS]].
Đây là hợp đồng Backend đã triển khai cho bước Antigravity, chưa tuyên bố owner Frontend phê duyệt hoặc E2E PASS.
API_CONTRACT được người dùng yêu cầu cập nhật ở Phase4; các đề xuất/ảnh hưởng đã ghi tại đây trước bàn giao.
Config/overlay sau start bất biến: toggle overlay cần phiên mới; không thể xóa pixel hộp đã vẽ ở client.
Giữ Mock Mode có nhãn; chỉ chuyển Live sau các kiểm tra trong [[PHASE_4_BACKEND_HANDOFF]].
[[API_CONTRACT]], [[WEBSOCKET_PROTOCOL]], [[Video_Synchronization]], [[PHASE_2_INTEGRATION_MATRIX]].
