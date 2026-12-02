---
title: "Bảng Kanban"
type: dashboard
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - dashboard
---

# Bảng Kanban

Mốc mới nhất: Phase 4 bước Codex đã hoàn tất; Antigravity tiếp tục theo [[PHASE_4_TASKS]].
Các cột Phase 0 bên dưới giữ lịch sử; Kanban mới nhất nằm trong phụ lục Phase 4 cuối ghi chú.

## Chờ làm
- [ ] Claude Code review độc lập Phase 0 sau bàn giao; chưa xác nhận đã nhận việc.
- [ ] Phase 1: chỉ bắt đầu sau nhiệm vụ mới từ người phụ trách, xem [[BACKLOG]].

## Đang làm
Không có nhiệm vụ đang thực hiện; Phase 0 đã đóng.

## Hoàn thành
- [x] [[TASK-003]] — Vault/Canvas hợp lệ; người dùng xác nhận hiển thị.
- [x] [[TASK-007]] — nghiệm thu, đồng bộ nhật ký và bàn giao.
- [x] [[TASK-001]] — môi trường.
- [x] [[TASK-002]] — cấu trúc.
- [x] [[TASK-004]] — phối hợp AI.
- [x] [[TASK-005]] — Git.
- [x] [[TASK-006]] — health Backend và kiểm thử.

Đây là Kanban Markdown đọc được không cần plugin. Cột phải đồng bộ với note task và [[PROGRESS]].

## Bàn giao Phase 2 — 2026-12-01
Bảng Phase0 bên trên giữ lịch sử. Nhiệm vụ Phase1/2 đã được người phụ trách giao mới.
- [x] P2-001..P2-013 triển khai và kiểm chứng Backend, xem [[PHASE_2_TASKS]].
- [ ] Review độc lập Phase2 và chốt proposal (chưa xác nhận Claude nhận việc).
- [ ] Phase4 chỉ triển khai khi có nhiệm vụ mới.
Không có tác vụ triển khai Phase2 đang chạy sau bàn giao. [[PHASE_2_PROGRESS]], [[PHASE_2_HANDOFF]].

## Bàn giao Phase 4 bước 1 — 2026-12-01
Mốc hiện tại thay các cột Phase0 lịch sử bên trên:
- [x] P4-B01..B08 Backend/AI/source/stream/contracts/test/benchmark/docs.
- [ ] Antigravity tích hợp UI theo [[PHASE_4_BACKEND_HANDOFF]].
- [ ] Physicalcamera và Claude nghiệm thu độc lập sau bướcUI.
Không còn công việc triển khai bướcCodex đang chạy. [[PHASE_4_TASKS]], [[PHASE_4_PROGRESS]].

## Sửa cấu hình camera Phase 4 — 2026-12-01
- [x] [[PHASE_4_CAMERA_CONFIG_TASK]] — bật quyền cục bộ có chủ động, restart/guard/regression đã kiểm.
- [ ] Capture vật lý theo yêu cầu riêng; không thực hiện ngầm trong nhiệm vụ cấu hình.

## Phase 5 — 2026-12-02

- [x] Audit/profiling/tốiưu/toolingoffline/API/kiểm thử/tài liệuPhase 5.
- [ ] BLOCKED: dataset nhãn/training/eval/camera thật.
- [ ] PENDING: reviewClaude/ownerAntigravity/đo FPS browser.
[[PHASE_5_TASKS]], [[PHASE_5_PROGRESS]].

## Bật web cục bộ — 2026-12-02

- [x] Bật web theo yêu cầu và kiểm HTTP thành công.
- [ ] Các blocker Phase5 vẫn theo PHASE_5_TASKS. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

- [x] Chuẩn bị notebook/deps/helper/guide/ignore và tự kiểm cục bộ.
- [ ] Chạy Colab thật/GitHubclone/Drive sau khi người dùng commit-push.
- [ ] Dataset nhãn và evaluation thực vẫn BLOCKED. [[COLAB_SETUP_TASK]].

## Đưa mã nguồn lên GitHub — 2026-12-02

- [x] Kiểm nguồn trước publish GitHub.
- [x] Commit/push và xác minh SHA server. [[GITHUB_PUBLISH_TASK]].

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
