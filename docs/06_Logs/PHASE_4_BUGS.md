---
title: "Lỗi và giới hạn Phase4"
type: phase-4
status: verified
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Lỗi và giới hạn Phase4

## Đã sửa, có bằng chứng hồi quy
- P4-F01: Script multiobject dùng class_names thay vì names của adapter; sửa trước lượt7scenario thành công.
- P4-F02: WSsender có thể tiếp tục sau cancel làm gather cleanup chờ; thêm closingEvent, bỏ close lại khi disconnected và timeoutclose.
- P4-F03: stop và terminal ghi DB song song, stopping có thể ghi đè completed; cùng workerlock cho start/stop/consume/fail, test trì hoãn stop.
- P4-F04: Consumer chết nếu fail_session cũng gặp lỗi DB; giữ consumer rút queue, chuyển terminalfailed khi DB phục hồi.
- P4-F05: FPS/latency overlay trước đây chỉ chung một cờ; tách tùy chọn, giữ mặc định và test độc lập.
- P4-F06: OpenAPI422 mặc định không khớp errorbody; dùng ErrorRead chung, khai báo mediaJPEG/MJPEG đúng.

## Vấn đề còn mở và cách kiểm tra
| ID | Mức/phạm vi | Trạng thái và tái hiện |
| --- | --- | --- |
| P4-O01 | Hạn chế native | Camera/inference native không trả về: cooperative stop chưa chắc hoàn tất trong15s; không báo release hoặc nhận nguồn mới như đã dừng |
| P4-O02 | Thiết bị vật lý | Laptop/USB/mobile/ConnectedCamera capture NOTTESTED; inventory2thiết bị không thay được hình ảnh thật |
| P4-O03 | Bước Antigravity/Claude | FrontendLive/overlaybrowser/contractTS/E2E chưa tích hợp hoặc nghiệm thu độc lập |
| P4-O04 | Tooling | Graphify query/update lỗi uvtrampoline canonicalize script path; NOT_UPDATED, không sửa cài đặt Windows |
| P4-O05 | Runtime | WindowsPowerShell5.1 policy chặn ps1; PowerShell7 và lệnhPython đã thử, không tự bypass/đổi policy |
| P4-O06 | Cảnh báo | Starlette TestClient/HTTPXdeprecation, MediaPipe feedback/NORM_RECT; chưa đổi dependency để tắt cảnh báo |
| P4-O07 | Môi trường theo dõi | Một lần MediaPipeDLL bị ApplicationControl4551; không đổi policy, recheck/finalmodelpass; nếu lặp lại thì báo lỗi thật, không âm thầmfallbackmock |
| P4-O08 | Nghiên cứu | Chưa accuracygroundtruth/VFRPTS/soakdài/đa vật thể vật lý; Pose5/10CGI trả0, không hứa hỗ trợ đầy đủ |
| P4-O09 | Phạm vi vận hành | Chưaauth/RBAC, localhost mộtprocess; DirectShow có thể không thấy MF-onlycamera; driver/appkhác vẫn có thể chiếm nguồn |
| P4-O10 | Thiết kế preview | TTL5s/latestmộtframe/cap4, không replay/history/audio, WS khác kênh không chính xác browser sync; client phải xử lý404/409/reconnect |

Sau bản sửa và kiểm thử cuối không còn Critical/High được xác nhận cản trở giao diện Backend cho bướcUI.
Không tuyên bố các mục NOTTESTED đãPASS hoặc đã nghiệm thu toànPhase4. [[PHASE_4_BACKEND_RESULTS]], [[PHASE_4_BACKEND_HANDOFF]].
