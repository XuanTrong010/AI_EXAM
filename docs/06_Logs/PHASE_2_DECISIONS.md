---
title: "Quyết định kỹ thuật Phase 2"
type: phase-2
status: ready_for_review
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Quyết định kỹ thuật Phase 2

Các quyết định dưới đây trong phạm vi Backend mới được người dùng giao; không sửa API_CONTRACT chung.
Mọi thay đổi hợp đồng được tách đề xuất chờ điều phối, không coi là đã được bên Frontend chấp thuận.

| ID | Quyết định đã triển khai | Lý do / ảnh hưởng |
| --- | --- | --- |
| P2-D01 | Tái dùng worktree cách ly, nhánh feature/backend | Không chạm worktree Frontend; giữ60 file Phase1 chưa commit |
| P2-D02 | FastAPI sync route + Services/Repository/SQLAlchemy riêng | Không chia sẻ DB Session giữa thread; nghiệp vụ không ở router |
| P2-D03 | SQLite schema v1 create_all, process lock, FK/WAL/index | DB mới tái lập, schema lạ từ chối, không drop hoặc migration ngầm; chưa cần Alembic |
| P2-D04 | Một AI producer thread + queue8 + consumer async/to_thread | Không inference trong event loop, backpressure hữu hạn; native call dừng cooperative |
| P2-D05 | Model registry cố định/checksum; nguồn allowlist | Không URL trọng số hoặc file hệ thống tùy ý; webcam mặc định tắt |
| P2-D06 | Event scene-level gom min-duration/cooldown/max-gap | Không biến từng frame thành sự kiện spam; không đánh giá cá nhân |
| P2-D07 | UTC occurredAt lúc chốt; source offsets ms riêng | Không giả UTC giờ quay từ file offline; proposal giải thích ảnh hưởng |
| P2-D08 | Mỗi WS client queue16/drop-oldest, timeout, cap16 | Client chậm/đứt kết nối không ngắt worker; reconnect qua REST |
| P2-D09 | Không persist ảnh/video/pose/face; frame metadata RAM TTL60s | Data minimization, offset cũ404 thay vì tạo dữ liệu giả |
| P2-D10 | Canonical session states và modelID thật | Chính xác vòng đời/model; mismatch TS đưa vào matrix/proposal Phase4 |
| P2-D11 | Metric thiếu=null; accuracy=[]/null | Không dùng synthetic placeholder làm số nghiên cứu |
| P2-D12 | Snapshot báo cáo chỉ sau phiên kết thúc, CSV formula escape | Snapshot ổn định và export không thực thi công thức; không tự tạo PDF |
| P2-D13 | Backend dependency lock26 riêng, giữ nguyên AI | Không cài lại toàn bộ CUDA/AI từ pip freeze cho Backend |
| P2-D14 | Sampling counters tự tính, không dùng dropped_frames Phase1 | Phân biệt intentional skip/index gap; không sửa AI trong Phase2 |
| P2-D15 | Nhật ký riêng + phụ lục tài liệu chung có kiểm hash | Bảo toàn lịch sử Phase0/1, không ghi đè review bên worktree khác |

[[PHASE_2_CONTRACT_PROPOSALS]], [[PHASE_2_INTEGRATION_MATRIX]], [[DATABASE_ERD]], [[WEBSOCKET_PROTOCOL]].
