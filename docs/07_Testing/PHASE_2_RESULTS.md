---
title: "Kết quả kiểm thử Phase 2"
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

# Kết quả kiểm thử Phase 2

## Môi trường và lệnh đã chạy
Windows, Python3.11.9, venv chung đã có Phase1. Tất cả database kiểm thử ở tmp_path/TemporaryDirectory,
không reset database người dùng; nguồn ảnh/video CGI cục bộ. Không mở webcam.

```powershell
$env:AI_ENGINE_REAL_MODELS='1'
$env:BACKEND_REAL_AI='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -q --junitxml=.tools\phase2-final-tests.xml
```

Lần cuối: **95 PASS, 0 FAIL, 0 SKIP**, thời gian pytest15.109s, mốc2026-12-01T16:37:42+07:00.
48 test AI Engine +2 health Phase0 +45 test Backend; tổng hồi quy Phase0/1 vẫn50.
Ba test mô hình thật của Phase1 (YOLO/pose/combined) và một test Backend combined thật đều chạy,
không thay bằng mock. Test Backend thật kiểm tra metadata SQLite và metrics.tick WebSocket isMock=false.
Bằng chứng máy đọc được: `PHASE_2_TEST_SUMMARY.json`; JUnit đầy đủ lưu cục bộ `.tools/phase2-final-tests.xml`.

## Phạm vi xác minh
| Nhóm | Bằng chứng đã thực thi | Kết quả |
| --- | --- | --- |
| HTTP/OpenAPI | health/body cũ, docs/redoc/openapi, CRUD/search/filter/sort/page/cursor, 404/409/422 | PASS |
| DB | FK/check/unique active/index, rollback, restart giữ dữ liệu/recover interrupted, init lặp, process lock, từ chối schema lạ | PASS |
| Services/schema | config/model/GPU/privacy/consent, transitions, zero-data, review4 trạng thái, reports/snapshot/CSV | PASS |
| Adapter/worker | model init/inference lỗi, một worker, stop/EOF, tám chu kỳ, sampling, event duration/cooldown/gap | PASS |
| WebSocket | connect/reconnect/disconnect, event/metric/heartbeat, invalid UUID/Origin, queue slow client/send timeout/client cap/cleanup | PASS |
| Real integration | AI Phase1 combined CPU320 + CGI + FastAPI + tempSQLite + WS | PASS |
| Local privacy | traversal/absolute path/URL/modelURL, false privacy flags, input/lỗi không lộ nguồn/traceback, cache không pose | PASS |
| CLI | init schema2 lần giữ bản ghi; watch_session --help không kết nối, UTF8 tiếng Việt | PASS |
| Backend TCP | Uvicorn/HTTPX/websockets thật trong benchmark2 profile, DB tạm | PASS |

## Lỗi phát hiện trong quá trình phát triển và đã sửa
- Test namespace tests/backend ban đầu che backend package → thêm tests/__init__.py.
- Rapid WS disconnect có cancellation chồng lên cleanup → shield đoạn giải phóng kết nối.
- EventCount trên bucket analytics ban đầu chưa truy vấn → dùng aggregate từ DB.
- Mode/model và module flags có thể lệch → validate tổ hợp rõ ràng, trả422.
- CLI Windows stdout mặc định gây mojibake khi capture → reconfigure UTF8 trong CLI, test subprocess UTF8.
Các lần lỗi trước không bị ghi thành PASS; kết quả cuối ở trên là sau sửa.

## Giới hạn và SKIP theo điều kiện
Lần cuối không SKIP. Chạy mặc định thiếu hai biến opt-in thì bốn bài mô hình thật được SKIP có lý do,
không thể dùng kết quả mặc định để tuyên bố đã kiểm tra mô hình thật.
Chưa kiểm webcam thật, GPU Backend, dữ liệu người tham gia, video VFR chuyên biệt, trình duyệt Frontend E2E,
chưa đánh giá Precision/Recall/F1/mAP. Cảnh báo Deprecation Starlette TestClient/HTTPX tồn tại;
không tự đổi thư viện AI đang dùng chỉ để loại cảnh báo.
Không suy ra độ chính xác hoặc mức độ sẵn sàng triển khai Internet từ các test này.

## Kiểm tra cuối về tài liệu, dependency và phạm vi
`python -X utf8 scripts/validate_vault.py`:122 ghi chú,860 wikilink,7 task Phase0 đều done,
Canvas8 node/5 cạnh, errors=[]; không dùng số task Phase0 để thay việc nghiệm thu Phase2.
`python -m pip check`: No broken requirements found. `git diff --check`: exit0,
chỉ có cảnh báo LF→CRLF của ai_engine/README.md có từ trước, không sửa file này.
Đối chiếu SHA256 xác nhận cả60 file dirty Phase1 giữ nguyên; không xóa file,
không sửa ai_engine/, frontend/ hoặc API_CONTRACT.md. Bằng chứng `PHASE_2_FINAL_CHECKS.json`.
Graphify update đã thử và thất bại do uv trampoline canonicalize script path; không tính là PASS.

[[PHASE_2_BENCHMARK]], [[PHASE_2_BUGS]], [[PHASE_2_HANDOFF]].
