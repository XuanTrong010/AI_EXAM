---
title: "Nhiệm vụ hiện tại"
type: task-index
status: active
created: 2026-12-01
updated: 2026-12-02
tags:
  - ai-exam-guard
  - task-index
---

# Nhiệm vụ hiện tại

Mốc mới nhất: **READY_FOR_FRONTEND_INTEGRATION**, Phase 4 bước Codex đã bàn giao.
[[PHASE_4_TASKS]], [[PHASE_4_BACKEND_HANDOFF]]. Các mốc Phase 0/2 bên dưới là lịch sử.

## Phase 0 đã hoàn thành
Owner: Codex. Cả 7 task đã đóng theo bằng chứng: [[TASK-001]], [[TASK-002]], [[TASK-003]],
[[TASK-004]], [[TASK-005]], [[TASK-006]], [[TASK-007]]. Không có nhiệm vụ triển khai mới đang chạy.
Backend/test, Vault/Canvas tự động và Git đã kiểm tra; người dùng xác nhận HOME/Canvas hiển thị bình thường.
Nguồn xác nhận UI là người dùng vì công cụ điều khiển cửa sổ báo minimized.

## Bàn giao và giới hạn
Claude Code nhận hướng dẫn review tại [[HANDOFF]], chưa có xác nhận đã nhận việc.
Các vấn đề tương thích được theo dõi tại [[BUGS]]. Không tự chuyển Phase 1;
đề xuất tiếp theo ở [[BACKLOG]], [[ROADMAP]].

## Bằng chứng
[[PROGRESS]], [[TEST_RESULTS]], [[PHASE_0_REPORT]], [[COMPLETED_TASKS]].

## Bàn giao Phase 2 — 2026-12-01
Mốc mới nhất: Phase2 do người phụ trách giao, Codex đã hoàn tất triển khai/kiểm chứng, chờ review độc lập.
Nội dung Phase0 bên trên là mốc lịch sử, không phản ánh phạm vi mới.
[[PHASE_2_TASKS]], [[PHASE_2_PROGRESS]], [[PHASE_2_HANDOFF]]. Không tự triển khai Phase4.

## Bàn giao Phase 4 bước 1 — 2026-12-01
Nhiệm vụ mới Phase4 đã được người phụ trách giao; Codex hoàn tất bước1, READY_FOR_FRONTEND_INTEGRATION.
[[PHASE_4_TASKS]], [[PHASE_4_PROGRESS]], [[PHASE_4_BACKEND_HANDOFF]].
Các câu không tự triển khaiPhase4 trong phụ lụcPhase2 là lịch sử trước nhiệm vụ mới; chưa làm UI/Phase5.

## Sửa cấu hình camera Phase 4 — 2026-12-01
Đã hoàn tất [[PHASE_4_CAMERA_CONFIG_TASK]]: quyền servertrue sau restart, chưa kích hoạt thiết bị.
Bàn giao [[PHASE_4_CAMERA_CONFIG_FIX]], [[PHASE_4_CAMERA_CONFIG_RESULTS]]; trạng thái Phase4/UI trước đó giữ nguyên.

## Phase 5 — 2026-12-02

Nhiệm vụ mới nhấtPhase 5: phần đãtriển khai bàn giao tại [[PHASE_5_CODEX_HANDOFF]], toàn Phase 5PARTIAL/NOT_READY.
Camera DirectShowopenFAIL2lần, dataset nhãnchưa có; không tự thửlặp/huấn luyện/sangPhase 6. [[PHASE_5_TASKS]], [[PHASE_5_BUGS]].

## Bật web cục bộ — 2026-12-02

Yêu cầu bật web đã thực hiện; Backend8000 và Frontend5173 đang chạy. Nghiệm thu toàn Phase5 vẫn PARTIAL. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

Nhiệm vụ chuẩn bị Colab đã thực hiện; còn chưa xác minh runtime Colab thật. [[COLAB_SETUP_TASK]], [[COLAB_SETUP_HANDOFF]]. Không tự push/Phase6; toàn Phase5 vẫn PARTIAL.

## Đưa mã nguồn lên GitHub — 2026-12-02

Yêu cầu mới: commit/push mã nguồn vào repository do người dùng chỉ định. [[GITHUB_PUBLISH_TASK]], [[GITHUB_PUBLISH_HANDOFF]]. Phase5 vẫn PARTIAL.

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
