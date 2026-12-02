---
title: "Bàn giao Backend Phase 2"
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

# Bàn giao Backend Phase 2

## Mốc bàn giao
2026-12-01, Codex, feature/backend trong worktree ai-engine. Đã triển khai Backend thật,95 test PASS,
bao gồm Phase1 thật và Backend+combined+SQLite+WS. Không sửa AI Engine hoặc Frontend, không chuyển Mock Mode.
Phase1/3 review CONDITIONAL PASS được đọc ở worktree Frontend, chưa phải review Backend hiện tại.

## Chạy lại
Từ gốc repo dùng Python3.11; chi tiết `backend/README.md`.

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-lock.txt
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 -m backend.init_db
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log
```

Mở /docs, /redoc, /health; DB mặc định .tools/backend, nguồn .tools/sources. Cài riêng AI theo Phase1
nếu môi trường mới; không có model thì /models báo không sẵn sàng, start thất bại rõ ràng, không tự tải.
Không chạy init bằng schema lạ; không xóa database để “sửa lỗi”. Chỉ một process giữ DB.

Test đầy đủ dùng AI_ENGINE_REAL_MODELS=1 và BACKEND_REAL_AI=1; lệnh [[PHASE_2_RESULTS]].
CGI fixture và model cần chuẩn bị như Phase1. Không webcam, không dữ liệu người tham gia.

## Gửi Claude Code review
1. Xem diff Phase2 qua PHASE_2_FILE_MANIFEST.json, không coi60 dirtyfile Phase1 là thay đổi Backend.
2. Kiểm one-worker claim/index/process lock, cleanup stop/init fail/disconnect, bounded queue/thread boundary.
3. Kiểm privacy/source allowlist/schema/errors/CSV, transaction và báo cáo không tạo số đánh giá.
4. Chạy95 test với opt-in thật, validator Vault, pip check; benchmark mới ghi output tên mới.
5. Review contract proposal và matrix; không tự sửa Frontend/API_CONTRACT hoặc công khai server.
6. Ghi review riêng PHASE_2_REVIEW.md; không ghi đã phê duyệt nếu chưa thực thi.

## Chuẩn bị Phase 4, chưa thực hiện
Điều phối chốt status/model/start/nullability/WS union/source-clock ở [[PHASE_2_CONTRACT_PROPOSALS]].
Antigravity cập nhật TS, startSession, lựa chọn UUID thật và models/sources thật sau nhiệm vụ Phase4;
loại hardcode sim-sess-001/synthetic frame khỏi Live Mode. Mock Mode phải tiếp tục có nhãn.
Sau đó kiểm CORS, create→start→WS→events review→stop→reports, không tự mở camera.
Thử một client chậm/đứt mạng không dừng AI; ghi timestamp/units đúng và đo E2E riêng khi đã có browser thật.

## Điều kiện tái hiện vấn đề
Native call treo → cooperative stop có thể chưa hoàn tất; xem P2-O01, không cấp phiên mới như đã cleanup.
Frame offset cũ hoặc cache quá60s →404; Frontend cần poll newest, poseKeypoints=[] là policy.
Chưa có data → metric null/hasData=false; không diễn giải thành số đo0.
Graphify wrapper trong shell Codex lỗi trampoline; thử lại môi trường Claude đã chạy được,
không đánh dấu graph đã rebuild dựa trên review cũ.
[[PHASE_2_REPORT]], [[PHASE_2_BUGS]], [[PHASE_2_BENCHMARK]], [[WEBSOCKET_PROTOCOL]].
