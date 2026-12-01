---
title: "Hợp đồng API"
type: architecture
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
---

# Hợp đồng API

## Quy ước
HTTP JSON UTF-8. ID là chuỗi UUID khi triển khai; thời gian tuyệt đối ISO 8601 UTC có `Z`;
thời gian trong video là `offset_ms` tính từ đầu video, không thay bằng đồng hồ hệ thống.
Chỉ `/health` đã triển khai. Các đường dẫn còn lại là dự thảo cho phase sau.

## Hiện có: GET /health
Không cần request body hoặc xác thực trong bản local Phase 0.
HTTP 200, `Content-Type: application/json`:
```json
{"status": "ok", "service": "ai-exam-guard"}
```
POST trả 405; đường dẫn không tồn tại trả 404. Endpoint kiểm tra liveness
(tiến trình còn phản hồi), không cam kết AI/DB sẵn sàng. Lỗi mặc định FastAPI giữ nguyên trong Phase 0.

## Dự thảo REST cho tương lai
| Phương thức/đường dẫn | Mục đích | Thành công dự kiến |
| --- | --- | --- |
| POST /api/v1/sessions | Tạo phiên từ nguồn cục bộ được cho phép | 201, session_id |
| GET /api/v1/sessions/{id} | Trạng thái phiên | 200 |
| POST /api/v1/sessions/{id}/stop | Dừng và giải phóng nguồn | 200 |
| GET /api/v1/sessions/{id}/events | Lịch sử, limit 1..100, cursor | 200 |
| PATCH /api/v1/events/{id}/review | confirmed_observation / dismissed / uncertain | 200 |

Không nhận đường dẫn tùy ý từ client khi chưa có allowlist và kiểm tra path traversal.
Lỗi tương lai: 404 không có bản ghi; 409 trạng thái xung đột; 422 dữ liệu sai;
503 bộ xử lý chưa sẵn sàng. Cấu trúc lỗi dự kiến `{"error":{"code":"...","message":"..."}}`;
cần thống nhất lại khi thực hiện, chưa áp cho FastAPI hiện tại.

## Dự thảo WebSocket
`/ws/v1/sessions/{session_id}` chỉ truyền metadata, không truyền video mặc định.
```json
{"schema_version":1,"type":"event.created","sequence":1,"data":{"event_id":"example-event","session_id":"example-session","event_type":"phone_visible","start_offset_ms":1200,"end_offset_ms":1800,"confidence":0.8,"review_status":"unreviewed"}}
```
Đây là dữ liệu minh họa, không phải kết quả thực nghiệm. Confidence thuộc quan sát của detector,
không là xác suất gian lận. Mất kết nối: client kết nối lại với backoff có giới hạn,
đọc REST để bù lịch sử và khử trùng theo event_id; sequence chỉ có ý nghĩa trong một phiên kết nối.
Không bảo đảm giao đúng một lần qua WebSocket. Cần thêm kiểm thử timeout và queue khi triển khai.

Liên quan: [[FastAPI]], [[WebSocket]], [[DATABASE]], [[TEST_CASES]], [[DATA_FLOW]].
