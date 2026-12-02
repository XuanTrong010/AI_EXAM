---
title: "Báo cáo cuối Phase 2 Backend"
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

# Báo cáo cuối Phase 2 Backend

## 1. Tổng quan công việc
Đã lập trình và kiểm chứng Backend Phase2 trong workspace, nhánh feature/backend. FastAPI/SQLite/REST/WS/AI Adapter thật
hoạt động trên dữ liệu CGI;95 test PASS. Trạng thái ready_for_review, chưa phải nghiệm thu E2E toàn hệ thống.
Không giả định Phase1/3 hoàn tất vô điều kiện: cả hai review độc lập CONDITIONAL PASS, còn gap rõ ràng.

## 2. Kiến trúc Backend thực tế
Router→Service→Repository→SQLAlchemy. Lifespan quản lý DB/process lock/single worker/WS;
AI chạy producer thread qua adapter Phase1, queue8, consumer offload DB, WS per-client queue16.
Một Uvicorn process/một phiên AI; không thêm Redis/Celery/Docker. [[02_Architecture/BACKEND_ARCHITECTURE]].

## 3. Cấu trúc thư mục
backend/app gồm config, errors, schemas, models, database, repositories, catalog, ai_adapter, worker,
services, websocket, routers, main. backend/init_db.py khởi tạo schema; backend/README.md runbook;
tests/backend gồm API/database/adapter/worker/WS/CLI/real integration; scripts có benchmark_backend và watch_session.
docs chứa kiến trúc,ERD,protocol,matrix,proposal,15note,logs/results/benchmark/progress và phụ lục chương03/04/05.

## 4. Công nghệ và phiên bản thực tế
Python3.11.9; Backend lock26 package giữ AI dependencies đang chạy. pip check đã PASS.

| Package | Phiên bản |
| --- | --- |
| fastapi | 0.165.0 |
| uvicorn | 0.34.2 |
| pydantic | 2.14.4 |
| starlette | 1.10.0 |
| SQLAlchemy | 2.0.58 |
| greenlet | 3.5.6 |
| websockets | 15.0.1 |
| python-dotenv | 1.2.1 |
| httpx | 0.28.1 |
| pytest | 8.3.5 |
| torch | 2.7.1+cu128 |
| torchvision | 0.22.1+cu128 |
| ultralytics | 8.4.223 |
| mediapipe | 0.10.31 |
| opencv-python | 4.11.0.86 |
| numpy | 2.2.6 |

## 5. Sơ đồ cơ sở dữ liệu
Sáu bảng schema_version, sessions, observations, performance_metrics, settings, reports;
sessions 1→N observations/metrics/reports. FK/check/index và unique active session, UTC TEXT normalized, JSON metadata.
Schema v1 chỉ khởi tạo DB mới, không tự drop/migrate DB không quản lý. [[DATABASE_ERD]], [[DATABASE]].

## 6. Danh sách API đã triển khai
24 REST operation: health; sources; models; settings GET/PATCH; sessions GET/POST/detail/PATCH/start/stop;
events global/by-session/detail/PATCH review; latest frame; metrics; dashboard/summary; analytics/performance;
reports list/detail/export/snapshot create; report-snapshot detail. OpenAPI/Swagger/ReDoc có sẵn, routes đúng matrix.
Lỗi thống nhất, request/response Pydantic, timestamps UTC, search/filter/sort/pagination theo endpoint.
Không tạo alias trùng khác hợp đồng chỉ vì danh sách tham khảo. [[PHASE_2_INTEGRATION_MATRIX]].

## 7. Giao thức WebSocket
/ws/v1/sessions/{id}; envelope type/session_id/timestamp/sequence/data/delivery.
connection.status,session.status,event.created,metrics.tick,error,heartbeat; per-connection sequence,
rate limit500ms mặc định, heartbeat10s, queue16/drop-oldest/send timeout2s, cap16client.
Ngắt client không dừng worker; khôi phục qua REST; không gửi video/pose/danh tính. [[WEBSOCKET_PROTOCOL]].

## 8. Kết nối AI Engine
RealAIAdapter dùng AIPipeline/config Phase1, registry checksum model có sẵn, nạp một lần mỗi phiên,
không mỗi frame. Khởi động có consent/sourceallowlist; nguồn/model đóng khi EOF/stop/error.
Backend gom event cảnh quay; min-duration/cooldown/gap thay vì event perframe.
Chứng cứ thật gồm combined CPU320, CGI, SQLite và WS, không chỉ mock.

## 9. File tạo mới hoặc chỉnh sửa
Danh sách đầy đủ và SHA256: `PHASE_2_FILE_MANIFEST.json` (tạo sau chốt tài liệu).
Giữ60 file Phase1 dirty có sẵn; không sửa ai_engine/, frontend/, API_CONTRACT.md hoặc cấu hình Windows.
tests/test_health.py chỉ chuyển fixture sang DB tạm để bảo vệ dữ liệu; các assertion health giữ nguyên.
Tài liệu chung chỉ bổ sung phụ lục có kiểm hash, giữ lịch sử Phase0/1.

## 10. Hướng dẫn chạy
Xem `backend/README.md`: Python3.11, pip install lock, pip check, python -m backend.init_db,
uvicorn backend.app.main:app --host127.0.0.1 --port8000 --workers1 --no-access-log.
Cú pháp đầy đủ tại [[PHASE_2_HANDOFF]], không dùng chuỗi rút gọn ở câu văn làm lệnh terminal.
.env.example không có bí mật; không ghi đè .env. Model/fixture mới cần setup Phase1 có chủ động.

## 11. Kết quả kiểm thử
95 PASS/0FAIL/0SKIP trong15.109s:48 AI Engine,2 health Phase0,45 Backend.
Bốn test dùng mô hình thật, bao gồm một Backend+AI+DB+WS. Chi tiết lệnh, nguồn, lỗi phát hiện/sửa,
test coverage và các kiểm tra chưa thực hiện tại [[PHASE_2_RESULTS]].

## 12. Benchmark thực tế
TCP HTTP mean1.135ms health,1.868ms sessions,3.304ms dashboard,1.832ms metrics (30 mẫu/API, profilemetadata_mock).
DB COUNT mean0.170ms. WS heartbeat RTT mean51.533ms bao gồm rate limit50ms, không phải một chiều.
Hai chu kỳ thật: AI pipeline3580.314/139.082ms (lượt đầu cold), Backend ingest2.041/2.050ms.
8mock và2thật kết thúc không còn worker/client; chỉ benchmark ngắn, RSS có tăng khi nạp runtime,
không tuyên bố chứng minh không leak hay FrontendE2E. [[PHASE_2_BENCHMARK]].

## 13. Kết quả đối chiếu Frontend
Đã đọc type/service/mock/callsite thật từ worktree Frontend. Các route cốt lõi phù hợp;
11gap còn cần Phase4: trạng thái, modelID, start riêng, nullability, synthetic Monitoring/UUID,
WSunion, framecache, unsupported event, cursor, telemetry, reportpaging.
Không sửa Frontend hoặc đổi API_CONTRACT. [[PHASE_2_INTEGRATION_MATRIX]], [[PHASE_2_CONTRACT_PROPOSALS]].

## 14. Các lỗi đã sửa
Namespace test, WS cancellation cleanup, analytics bucket count, model/mode consistency, CLI UTF8;
đều có kiểm thử sau sửa. [[PHASE_2_BUGS]].

## 15. Hạn chế còn tồn tại
Không auth/RBAC, localhost một process, không native hardcancel; frameRAM60s/không pose history;
chưa webcam/GPU Backend/VFR/longsoak/accuracy/browser E2E; cảnh báo TestClient dependency;
Graphify wrapper lỗi trong shell Codex; review Phase2 chưa thực hiện.
Không công khai hệ thống hoặc tạo chỉ số nghiên cứu chưa đo. [[PHASE_2_BUGS]].

## 16. Obsidian đã cập nhật
Kiến trúc/ERD/protocol/matrix/proposal,15 note kiến thức, task/progress, results/benchmark/rawJSON,
handoff/changelog/decisions/bugs/report; bổ sung DATABASE,3 chương tiểu luận và liên kết vào chỉ mục/log chung.
Không nhận review bên ngoài là nghiệm thu Backend; trạng thái ready_for_review rõ ràng.

## 17. Kiến thức để bảo vệ tiểu luận
Nắm FastAPI DI/lifespan, Pydantic validation/serialization, HTTPstatus, SQLAlchemy transaction,
SQLiteFK/index/uniqueactive/schema version, thread/eventloop/backpressure/cancellation,
WSsequence/drop/reconnect, UTCvs nguồn offset, eventdurationvs sampling, mockvs real benchmark,
data minimization và giới hạn không kết luận cá nhân. Các note có ví dụ code/ưu nhược/ref/wikilink.
[[FastAPI]], [[SQLAlchemy]], [[Worker_Thread]], [[Data_Privacy]], [[API_Testing]].

## 18. Bàn giao Claude Code
Review độc lập hiện trạng thực tế, chạy regression/model thật/validator và đối chiếu proposal;
tập trung DBtransaction/singleworker/cleanup/allowlist/errors/reports/privacy.
Chưa coi Claude đã nhận hoặc phê duyệt Phase2. [[PHASE_2_HANDOFF]].

## 19. Kế hoạch tích hợp Phase 4
Chốt contract→cập nhật TS/service/start/models/sources/WSunion→gắn Monitoring đúng UUID/metadata→
kiểm create/start/events/review/stop/report bằng browser thật→đo E2E mới→nghiệm thu riêng.
Chưa thực hiện Phase4, không tự đổi Mock Mode, merge hoặc push GitHub.
