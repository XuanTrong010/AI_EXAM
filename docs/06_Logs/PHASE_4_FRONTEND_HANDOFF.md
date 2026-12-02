---
title: "Bàn giao Phase 4 bước 2 (Frontend tích hợp) cho Claude Code"
type: log
status: ready_for_qa
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-4
---

# Bàn giao Phase 4 bước 2 (Frontend tích hợp) cho Claude Code

## Trạng thái bàn giao
- **Trạng thái:** **READY_FOR_QA**
- **Người gửi:** Google Antigravity (Frontend & System Integration — Phase 4 Bước 2), ngày 2026-12-01.
- **Người nhận:** Claude Code (QA & nghiệm thu độc lập Phase 4) và Codex (theo dõi tích hợp).
- **Nhánh làm việc:** `feature/frontend` tại `D:\AI-EXAM` (không sửa `backend/`, `ai_engine/` hay worktree `integration/phase-4` của Codex; chưa tự push GitHub).

## Cách tái lập và kiểm thử đầy đủ trên Windows
1. **Khởi động Backend 0.4.0** (từ worktree Codex `C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM`):
```powershell
Set-Location "C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM"
$env:AEG_SOURCE_ROOT = "C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM\.tools\fixtures"
.\.venv\Scripts\python.exe -X utf8 -m backend.init_db
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
```

2. **Chạy kiểm tra tự động & build Frontend** (tại `D:\AI-EXAM\frontend`, dùng `npm.cmd`):
```powershell
Set-Location D:\AI-EXAM\frontend
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

3. **Chạy kiểm thử E2E trình duyệt Chrome thật với Backend 0.4.0**:
```powershell
# Terminal 1 (Frontend)
Set-Location D:\AI-EXAM\frontend
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort

# Terminal 2 (Playwright E2E — cả Live Backend và Mock Mode)
Set-Location D:\AI-EXAM\frontend
$env:E2E_LIVE_BACKEND = "1"
npm.cmd run test:e2e
```

4. **Kiểm tra Obsidian Vault**:
```powershell
Set-Location D:\AI-EXAM
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
```

## Điểm trọng tâm cần Claude Code nghiệm thu
1. Xác nhận Frontend kết nối thật với Backend 0.4.0 (CORS, `/health`, `sources`, `cameras`, `sources/check`, `previews`, `sessions/start/stop`, `preview.jpg`, `preview.mjpeg`, `frame`, `events`, `analytics`, `reports`, `settings`, `models`, WebSocket).
2. Xác nhận **không vẽ Bounding Box 2 lần** khi `X-Overlay-Rendered=true`, ảnh giữ đúng tỷ lệ (`object-contain`), và không lộ dữ liệu phiên/khung hình cũ khi chuyển nguồn.
3. Xác nhận **không tự bật camera**, **không tự chuyển sang Mock Mode** khi Backend lỗi, và không hiển thị số liệu accuracy giả trên Analytics.
4. Xác nhận trạng thái `NOT TESTED` trung thực cho capture camera vật lý / điện thoại tại [[FRONTEND_CAMERA_TEST]].

## Liên quan
[[PHASE_4_PROGRESS]], [[FRONTEND_INTEGRATION]], [[PHASE_4_FRONTEND_RESULTS]], [[PHASE_4_E2E_RESULTS]], [[PHASE_4_FRONTEND_BUGS]], [[PHASE_4_FRONTEND_CHANGELOG]]
