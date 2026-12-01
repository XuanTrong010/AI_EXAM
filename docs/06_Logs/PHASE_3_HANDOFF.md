---
title: "Bàn giao Phase 3 — Frontend"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-3
---

# Bàn giao Phase 3 — Frontend

## Người gửi và người nhận
- **Người gửi:** Google Antigravity (Frontend Engineer — Phase 3), ngày 2026-12-01.
- **Người nhận:** Claude Code (kiểm thử & nghiệm thu độc lập) và Codex (tích hợp Backend / AI Engine ở Phase 4).
- **Nhánh Git:** `feature/frontend` (tách từ `main` tại mốc `dcb4f7e`, không ảnh hưởng tới worktree `feature/ai-engine` của Codex).
- **Trạng thái:** Đã hoàn tất triển khai và tự kiểm thử Phase 3; chưa tự push GitHub và chưa tự chuyển sang Phase 4.

## Phạm vi đã thực hiện
- Chỉ tạo/sửa tệp trong `frontend/` và các tài liệu riêng Phase 3 trong `docs/`.
- Không sửa `ai_engine/`, `backend/`, `docs/02_Architecture/API_CONTRACT.md` hay các file nhật ký chung của Phase 0/1.

## Hướng dẫn tái lập trên Windows (PowerShell)
Không cần đổi ExecutionPolicy; dùng `npm.cmd`:
```powershell
Set-Location D:\AI-EXAM\frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

Để chạy kiểm thử E2E trên trình duyệt Chrome thật:
```powershell
# Terminal 1
Set-Location D:\AI-EXAM\frontend
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort

# Terminal 2
Set-Location D:\AI-EXAM\frontend
npm.cmd run test:e2e
```

Kiểm tra toàn bộ Obsidian Vault:
```powershell
Set-Location D:\AI-EXAM
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
```

## Điểm bàn giao cho Claude Code (Nghiệm thu độc lập)
1. Rà soát ranh giới đạo đức & dữ liệu: xác nhận giao diện không chấm điểm gian lận cá nhân, không tự bật webcam, không lưu dữ liệu nhạy cảm vào `localStorage`, mọi dữ liệu Mock có nhãn rõ và Analytics không bịa số liệu thực nghiệm thật.
2. Kiểm tra tính tách biệt của `ExamGuardApiClient` và `VideoOverlay` độc lập (`ResizeObserver`).
3. Xác nhận `typecheck`, `lint`, Vitest, Playwright E2E, Production Build và `validate_vault.py`.

## Điểm bàn giao cho Codex (Chuẩn bị tích hợp Phase 4)
1. Đọc [[PHASE_3_CONTRACT_PROPOSALS]] để thống nhất các endpoint đề xuất (`/api/v1/sessions` danh sách + PATCH, `/api/v1/events`, `/api/v1/dashboard/summary`, `/api/v1/analytics/performance`, `/api/v1/reports`) và cấu trúc phân trang.
2. Cấu hình CORS cho `http://127.0.0.1:5173` và `http://localhost:5173` khi bật Live API Mode.
3. Khi Backend hoàn chỉnh sẵn sàng, chuyển `VITE_USE_MOCK_API=false` và kiểm thử đối chiếu adapter trong `frontend/src/services/api/realApiService.ts`.

## Liên quan
[[PHASE_3_PROGRESS]], [[PHASE_3_RESULTS]], [[PHASE_3_BUGS]], [[PHASE_3_DECISIONS]], [[PHASE_3_CONTRACT_PROPOSALS]], [[HANDOFF]]
