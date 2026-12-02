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

## Bàn giao Phase 2 — 2026-12-01
Bàn giao mới nhất [[PHASE_2_HANDOFF]], báo cáo [[PHASE_2_REPORT]], tiến độ [[PHASE_2_PROGRESS]].
95testPASS có mô hình thật; Backend chờ review độc lập; chưa thực hiện Phase4.
Nội dung Phase0 phía trên là lịch sử, không dùng để giới hạn nhiệm vụ Phase2 đã được giao mới.

## Bàn giao Phase 4 bước 1 — 2026-12-01
Bàn giao mới nhất Codex→Antigravity tại [[PHASE_4_BACKEND_HANDOFF]], trạng thái [[PHASE_4_PROGRESS]].
123PASS với6modeltest thật, hợpđồng/streaminterface đãxácđịnh; chưa sửa UI/MockMode hoặc làmPhase5.
Claude nghiệmthu độc lập sau bướcAntigravity, không giả đã nhận/chấp thuận.

## Sửa cấu hình camera Phase 4 — 2026-12-01

Hướng dẫn sửa camera [[PHASE_4_CAMERA_CONFIG_FIX]], kết quả [[PHASE_4_CAMERA_CONFIG_RESULTS]].
Server đang enabled=true tại localhost8000, Frontend5173 chạy; tải lại UI nếu cache cũ.
Người dùng phải chủ động chọn camera và kiểm tra/preview/start với consent, không auto-open hoặc auto-reconnect.
PhysicalUSB/phone capture vẫnNOTTESTED; quá trình sửa không đổi quyềnWindows hoặc lưu hình ảnh.

## Phase 5 — 2026-12-02

BàngiaoCodex [[PHASE_5_CODEX_HANDOFF]], báo cáo [[PHASE_5_REPORT]], trạng tháiPARTIAL/NOT_READYtoàn Phase 5.
Bước tiếp: reviewworking tree/schema/profiling; xácminh driverDroidCam bằngyêu cầuchủ độngmới cóthay đổi kỹ thuật; chuẩn bịdataset nhãn/quyền/groups trước training/eval.
Điều kiệntái hiện,lệnh,raw results và UI cần làmtronghandoff; không tự sangPhase 6.

## Bật web cục bộ — 2026-12-02

Web đang chạy qua phiên launcher10032. Dừng bằng Ctrl+C trong launcher hoặc khi người dùng yêu cầu; không tự bật camera. Các blocker Phase5 giữ nguyên. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

Bàn giao [[COLAB_SETUP_HANDOFF]] và [COLAB_GUIDE](../../COLAB_GUIDE.md). Người dùng review/commit/push phần cần clone, chọn Python3.12/GPU trên Colab, chạy từng cell và ghi kết quả thật. Chưa có remote, không tự push. Toàn Phase5 vẫn PARTIAL.

## Đưa mã nguồn lên GitHub — 2026-12-02

Đang chuẩn bị commit/push được người dùng yêu cầu. [[GITHUB_PUBLISH_HANDOFF]] ghi repository/nhánh, phạm vi và bằng chứng; không đổi trạng thái nghiệm thu Phase5.

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
