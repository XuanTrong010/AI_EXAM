---
title: "Danh sách ca kiểm thử"
type: testing
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
---

# Danh sách ca kiểm thử

| ID | Đầu vào / thao tác | Kết quả mong đợi | Mức hiện thực |
| --- | --- | --- | --- |
| TC-001 | TestClient GET /health | 200, application/json, đúng status/service | tests/test_health.py |
| TC-002 | TestClient POST /health | 405, không biến đổi dữ liệu | tests/test_health.py |
| TC-003 | Uvicorn + HTTP GET /health qua loopback | Đúng hợp đồng và server dừng được | scripts/smoke_health.py |
| TC-004 | python -m pip check | No broken requirements found | Lệnh kiểm tra |
| TC-005 | Quét các tài liệu bắt buộc, link, metadata | Đủ file, link giải được, task có owner/status/dependencies | scripts/validate_vault.py |
| TC-006 | Parse Canvas, đối chiếu node/edge/file | JSON hợp lệ, ID duy nhất, tham chiếu tồn tại | scripts/validate_vault.py |
| TC-007 | Mở docs bằng Obsidian, mở HOME và Canvas | Nội dung tiếng Việt và đồ thị hiển thị | Thủ công qua UI |
| TC-008 | git status, symbolic-ref, check-ignore | Repo main; bỏ qua venv/node_modules/dữ liệu/secret/cấu hình cá nhân | Lệnh kiểm tra |

## Ca dự kiến cho phase sau
Video hỏng/EOF; không cấp camera; điện thoại bị che; vật giống điện thoại; timestamp không tăng;
không đủ điểm khớp; queue đầy; WS reconnect; DB FK sai; review sai schema; không ghi video mặc định.
Chưa có kết quả cho các ca này, không đưa vào số test Phase 0 đã pass.
Liên quan: [[TEST_PLAN]], [[TEST_RESULTS]], [[API_CONTRACT]].
