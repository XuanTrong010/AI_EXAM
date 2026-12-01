---
title: "Bàn giao cho Claude Code"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
---

# Bàn giao cho Claude Code

## Người gửi và người nhận
Codex → Claude Code, ngày 2026-12-01. Đây là tài liệu bàn giao, chưa có xác nhận Claude đã nhận hoặc review.
Phạm vi: chỉ rà soát và sửa lỗi Phase0 được giao; không tự chuyển Phase1.

## Đã làm
Cấu trúc dự án, Vault, AGENTS/CLAUDE, Git main, FastAPI health và dependency/test.
Mã chạy ở `backend/app/main.py`; test ở `tests/test_health.py`; file đầy đủ tại [[FILE_MANIFEST]].
Đọc [[DECISIONS]], [[PROGRESS]], [[TEST_RESULTS]], [[ENVIRONMENT]] trước nhận việc.

## Cách tái lập
```powershell
Set-Location D:\AI-EXAM
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
.\.venv\Scripts\python.exe -X utf8 scripts/smoke_health.py
```
TestClient/asyncio có thể treo do socketpair trong sandbox; cần môi trường cho phép loopback.
Backend: `.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000`.
Máy mới: cài Python3.11 x64, tạo venv rồi cài `backend/requirements-lock.txt`.

## Điểm cần review
- Đúng hợp đồng /health, endpoint không gây side effect và không khởi tạo AI/DB.
- Cảnh báo Starlette/HTTPX; đề xuất cập nhật theo API chính thức, chưa tự kết luận cần đổi stack.
- Frontmatter/Wikilink, Canvas, task trạng thái và bằng chứng mở UI.
- .gitignore không lọt bí mật, video, model, dữ liệu hoặc thiết lập Obsidian cá nhân.
- Backend lock là bộ đã kiểm tra; bộ AI chưa được chốt vì xung đột gói cv2.
- Không có số liệu AI, không nhận dạng danh tính/cảm xúc/điểm gian lận.

## Git và công việc sau
Chưa có commit, remote hoặc push. Người phụ trách review thay đổi trước tạo initial commit;
sau đó có thể dùng nhánh/worktree theo [[COLLABORATION_RULES]].
Phase1 đề xuất chốt môi trường AI và chạy baseline CPU trên dữ liệu mô phỏng, chỉ khi có nhiệm vụ mới.
Sau review, cập nhật BUGS/TEST_RESULTS/DECISIONS/CHANGELOG/HANDOFF/PROGRESS và task tương ứng.
Xem [[CLAUDE_PROMPTS]], [[PHASE_0_REPORT]], [[BACKLOG]].

## Nghiệm thu cuối
Phase 0 đã hoàn thành. Backend và Git đã xác minh; Vault/Canvas qua kiểm tra tự động; người dùng xác nhận HOME và Canvas hiển thị bình thường. Công cụ UI không thu được ảnh xác minh, không mô tả đây là quan sát trực quan của Codex. Bằng chứng ở [[TEST_RESULTS]], [[PROGRESS]].
