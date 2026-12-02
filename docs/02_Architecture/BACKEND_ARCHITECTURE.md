---
title: "Kiến trúc Backend Phase 2"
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

# Kiến trúc Backend Phase 2

## Phạm vi và trạng thái nguồn
Phase 2 được người dùng giao mới, ưu tiên hơn trạng thái Phase 0 còn lưu trong AGENTS/README chung.
Tái sử dụng worktree đã cách ly Frontend, nhánh `feature/backend`; giữ nguyên 60 file Phase 1 chưa commit.
Đầu vào Phase 1 có 50 PASS và review Claude CONDITIONAL PASS; Phase 3 ở worktree feature/frontend
có 20 test và review CONDITIONAL PASS. Các review đọc từ worktree Frontend, không sao chép/ghi đè nhật ký tác giả.

## Phân tầng thực tế
| File | Trách nhiệm |
| --- | --- |
| backend/app/main.py | App factory, lifespan, dependency wiring, CORS/Host, lỗi và timing HTTP |
| config.py / schemas.py | Cấu hình môi trường / request-response Pydantic |
| routers.py | REST/WS transport; không thực hiện inference |
| services.py | Nghiệp vụ phiên, event, cấu hình, analytics và báo cáo |
| repositories.py | Truy vấn ORM, filter/search/sort/page và aggregate |
| models.py / database.py | SQLAlchemy, FK/check/index, transaction, process lock/schema v1 |
| catalog.py | Allowlist nguồn, registry weights/checksum và GPU |
| ai_adapter.py | Gọi lại AIPipeline Phase 1, không viết lại mô hình |
| worker.py | Một producer thread, bounded queue, consumer metadata |
| websocket.py | Queue/sequence/rate limit/timeout/cleanup theo từng client |

## Luồng thực thi
REST sync handler chạy qua threadpool → Services → Repository → DB session riêng.
Start claim trạng thái trong lock/transaction, trả 202; worker thread mới nạp model và đọc nguồn.
FramePacket chỉ có counts, confidence, timing, bbox normalized và sampling; không mang ảnh/landmark qua queue.
Consumer async lấy queue qua to_thread, transaction lưu metadata cũng qua to_thread, sau đó publish WS trên event loop.
Không dùng Redis/Celery/Docker hay microservice; không giữ SQLAlchemy Session qua thread.

## Vòng đời phiên
```mermaid
stateDiagram-v2
    [*] --> created
    created --> starting: POST start
    starting --> running: model ready
    starting --> stopping: POST stop
    running --> stopping: POST stop
    running --> completed: EOF
    stopping --> completed: worker đóng nguồn/model
    starting --> failed: lỗi model
    running --> failed: lỗi xử lý
    stopping --> failed: lỗi xử lý
```
Phiên kết thúc không chạy lại; tạo phiên mới. Stop phiên đã kết thúc là idempotent; created không dừng được.
Một active session trong process và DB partial unique index. Process lock ngăn nhiều Backend dùng cùng DB;
startup phục hồi trạng thái active bị ngắt thành failed/interrupted, không xóa dữ liệu.
Chỉ dùng một Uvicorn worker. Stop là cooperative; native inference không thể cưỡng bức hủy bằng thread.
Nếu native call không kết thúc trong timeout, không báo đã giải phóng worker hoặc tiếp tục nhận phiên mới.

## Sự kiện và dữ liệu
Backend gom phone_visible và multiple_persons_in_frame, min-duration100ms/cooldown200ms/max-source-gap500ms mặc định.
Khoảng đóng ở lần thấy cuối; gap lớn tách khoảng; EOF/stop flush. Event.created chỉ phát sau commit,
không biến từng frame thành một event. Không suy ra head turn/hand occlusion/ý định từ pose.
SQLite chỉ counts/timing/config/review; không lưu frame, bbox hay pose landmark trong observations.
Cache RAM một frame metadata, TTL60giây; không có lịch sử ảnh/pose. UTC xử lý khác offset nguồn.

## Giới hạn tài nguyên
Worker queue8, tối đa một worker; backpressure thay vì tăng bộ nhớ vô hạn.
Mỗi WS client queue16, tối đa16client, send timeout2giây, nhịp gửi khoảng0.5giây/message, heartbeat10giây.
Client chậm drop-oldest; reconnect bù REST. Cache metadata chỉ một phiên mới nhất.
Không có auth/RBAC, chỉ nghiên cứu localhost, không triển khai Internet.

[[PHASE_2_INTEGRATION_MATRIX]], [[PHASE_2_CONTRACT_PROPOSALS]], [[DATABASE_ERD]], [[WEBSOCKET_PROTOCOL]],
[[03_Knowledge/Backend_Architecture]], [[Worker_Thread]], [[PHASE_2_RESULTS]].
