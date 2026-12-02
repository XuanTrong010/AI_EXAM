---
title: "Giao thức WebSocket metadata"
type: architecture
status: implemented
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Giao thức WebSocket metadata

## Kết nối
`/ws/v1/sessions/{session_id}`; phiên phải tồn tại. Không nhận video, frame hoặc lệnh start/stop qua WS.
Origin nếu có phải thuộc CORS allowlist; CLI không có Origin được phép. Đóng4404 khi phiên sai,4403 origin sai,
4429 vượt giới hạn16client. Không có auth, chỉ dùng localhost nghiên cứu.

## Envelope
```json
{"schema_version":1,"type":"event.created","sequence":2,"session_id":"UUID","timestamp":"2026-12-01T09:00:00.000Z","data":{"event_id":"UUID","session_id":"UUID","event_type":"phone_visible","start_offset_ms":100,"end_offset_ms":600,"confidence":0.8,"review_status":"unreviewed"}}
```
Mẫu schema, không phải số đo hoặc sự kiện thật. Confidence là detector score, không là xác suất gian lận.

| Type | data |
| --- | --- |
| connection.status | state=connected, metadata_only=true |
| session.status | session_id, status, stop_reason khi kết thúc |
| event.created | Đúng7field snake_case trong API_CONTRACT, phát sau khi transaction lưu khoảng đã chốt |
| metrics.tick | MetricRead camelCase: sessionId/offsetMs/fps/latencyMs/inferenceMs/processingTime/sampling/... |
| error | code/message chung, không traceback/đường dẫn/ghi chú nghiên cứu |
| heartbeat | state=alive; định kỳ10giây hoặc phản hồi text ping |

sequence tăng theo **kết nối**, bắt đầu1; reconnect bắt đầu lại. Timestamp là lúc gửi UTC,
offset_ms trong event là thời gian nguồn. Delivery thêm queue_wait_ms và dropped_messages nếu lấy từ queue.
Không dùng sequence để suy ra số frame của video hoặc số sự kiện lưu bền.

## Backpressure và lifecycle
Queue16/client, tối đa16client, drop-oldest khi đầy. Sender riêng, nhịp0.5giây/message và timeout2giây;
producer AI không đợi socket. Connection cleanup được shield ngắn khi ASGI cancellation, không để CancelledError
ngắt worker; test ngắt nhanh, reconnect, client chậm và timeout đã chạy.
Mất kết nối không dừng phiên; dừng bằng REST. Không đảm bảo exactly-once/replay qua socket.
Client phát hiện delivery.dropped_messages hoặc reconnect phải đọc REST lịch sử và khử trùng event_id.
Các message không phải event.created cần discriminated union khi Phase4 cập nhật Frontend.

Không gửi video, ảnh, landmark hoặc danh tính. Công cụ đọc CLI: `python scripts/watch_session.py UUID --seconds 15`.
[[WebSocket]], [[Async_Programming]], [[PHASE_2_INTEGRATION_MATRIX]], [[PHASE_2_RESULTS]].

## Phase 4 bước 1 — 2026-12-01

### Bổ sung tương thích Backend0.4.0
Giữ envelope/version1 và event.created7field. Thêm frame.available:
```json
{"schema_version":1,"type":"frame.available","sequence":3,"session_id":"<UUID>","timestamp":"2026-12-01T12:00:00.000Z","data":{"frame_index":0,"offset_ms":0,"width":640,"height":640,"overlay_rendered":true}}
```
Đây là mẫu schema. Thông báo cho biết có JPEG mới tại thời điểm publish, không bảo đảm chưa bị thay khi client fetch.
Không mang JPEG/base64/landmark. Metadata frame.available dùng snake_case, metrics.tick vẫn camelCase.
GET JPEG có headers frame để nhận diện đúng ảnh; WS khác kênh MJPEG, không hứa đồng bộ render browser.
Client chỉ gửi text ping; dữ liệu khác nhận error/INVALID_MESSAGE, binary/text>1024byte đóng1009.
Launcher đặt ws-max-size1024, handler cũng kiểm giới hạn; send/close handshake timeout2s, bỏ close lại khi client đã disconnect.
Producer hoặc DB lỗi phát error, không dừng consumer chỉ vì không ghi được fail status; queue vẫn được rút/worker đóng.
Mất WS không dừng nguồn. Không có replay/exactly-once, bù REST sau reconnect; cap/rate/drop-oldest như phần trước.
[[API_CONTRACT]], [[Video_Synchronization]], [[PHASE_4_BACKEND_RESULTS]].

## Phase 5 — 2026-12-02

Envelope/type/schema_version1 giữ nguyên. processingTime có thêm monitor_ms/jpeg_encode_ms/frame_age_ms, sampling thêm live_capture_dropped_frames chỉlatestcamera; không ảnh/pose/actionlabels mới.
WS rate 500 ms/queue16/cap16 không đổi; không coi cadenceWS hoặc frameage là displayFPS/sensorE2E. [[PHASE_5_API_COMPATIBILITY]], [[FPS_PROFILING_REPORT]].
