---
title: "Kế hoạch kiểm thử"
type: testing
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
---

# Kế hoạch kiểm thử

## Phạm vi Phase 0
Kiểm tra endpoint health ở mức HTTP contract qua TestClient; chạy Uvicorn và gọi HTTP local;
kiểm tra dependency; cấu trúc Vault, Wikilink, metadata task và Canvas; mở Dashboard/Canvas bằng Obsidian;
Git init/ignore. Không dùng video hay benchmark mô hình trong phase này.

## Môi trường và cách chạy
Python 3.11 Windows x64 trong `.venv`, dependency lock tại backend/requirements-lock.txt.
Chạy từ gốc: `.\.venv\Scripts\python.exe -X utf8 -m pytest -q`,
`python -m pip check`, `python scripts/validate_vault.py`, `python scripts/smoke_health.py`
bằng interpreter của `.venv`. Nếu TestClient treo tại socketpair trong sandbox, chạy ngoài sandbox với quyền thích hợp;
không thay mã sản phẩm để che giới hạn môi trường.

## Tiêu chí
HTTP đúng schema/trạng thái; POST bị từ chối; dependency không lỗi; toàn bộ note bắt buộc tồn tại,
không link hỏng, metadata task đúng; Canvas parse được và mở thật trong Obsidian.
Mọi kết quả ghi lệnh, ngày, môi trường và giới hạn trong [[TEST_RESULTS]].

## Phase sau, chưa thực thi
Kiểm tra video EOF, webcam lỗi, khung hình rỗng, che khuất, vật nhỏ, nhiều người,
detector/pose unknown, event trùng, REST/WS reconnect, transaction và quyền dữ liệu.
Chọn dữ liệu mô phỏng, giữ tập test độc lập và thực hiện [[EVALUATION]].
Liên quan: [[TEST_CASES]], [[REQUIREMENTS]], [[EXPERIMENTS]].
