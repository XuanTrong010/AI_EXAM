---
title: "Trang chủ AI Exam Guard"
type: reference
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - reference
---

# Trang chủ AI Exam Guard

## Mốc hiện tại — Phase 4 bước 1
Backend/AI/nguồn/preview đã hoàn tất bước Codex, **READY_FOR_FRONTEND_INTEGRATION**.
Xem [[PHASE_4_PROGRESS]] và [[PHASE_4_BACKEND_HANDOFF]]. Frontend và thiết bị vật lý chưa nghiệm thu.

## Mốc Phase 0 — lịch sử
Phase 0: khởi tạo dự án, bộ nhớ chung và Backend kiểm tra dịch vụ.
Trạng thái nghiệm thu chính thức và bằng chứng nằm tại [[PROGRESS]] và [[TEST_RESULTS]].
Chưa triển khai AI Engine, giao diện React, WebSocket hay SQLite.

## Điều hướng
| Mục đích | Ghi chú |
| --- | --- |
| Sản phẩm và giới hạn | [[PRD]], [[PROJECT_SCOPE]], [[REQUIREMENTS]] |
| Công nghệ và môi trường | [[TECH_STACK]], [[ENVIRONMENT]] |
| Thiết kế | [[ARCHITECTURE]], [[API_CONTRACT]], [[DATABASE]], [[DATA_FLOW]] |
| Sơ đồ | [[SYSTEM_ARCHITECTURE.canvas]] |
| Làm việc hôm nay | [[CURRENT_TASK]], [[KANBAN]], [[BACKLOG]] |
| Phối hợp và bàn giao | [[COLLABORATION_RULES]], [[HANDOFF]], [[DECISIONS]] |
| Chất lượng | [[TEST_PLAN]], [[TEST_CASES]], [[TEST_RESULTS]], [[BUGS]] |
| Nghiên cứu | [[RESEARCH_QUESTIONS]], [[RELATED_WORK]], [[METHODOLOGY]] |
| Báo cáo | [[00_Muc_Luc]] |
| Lộ trình | [[ROADMAP]], [[COMPLETED_TASKS]], [[CHANGELOG]], [[DAILY_LOG]] |

## Cách dùng Vault
Mở thư mục `docs` bằng Obsidian. Nhấn liên kết nội bộ để đi tới ghi chú; mở Graph view
để xem quan hệ kiến thức. Các bản ghi dự án dùng YAML frontmatter, tức khối metadata
ở đầu file. Mẫu có sẵn tại [[TASK_TEMPLATE]], [[BUG_TEMPLATE]], [[HANDOFF_TEMPLATE]],
[[RESEARCH_TEMPLATE]], [[DECISION_TEMPLATE]], [[DAILY_NOTE_TEMPLATE]].
Bật core plugin Templates và chọn `11_Templates` nếu cần chèn mẫu; thay trường mẫu bằng giá trị thật.

## Quy tắc cốt lõi
- [x] Chỉ dữ liệu mô phỏng hoặc có đồng ý; mặc định không lưu video.
- [x] Sự kiện là quan sát cần xem xét, không phải kết luận gian lận.
- [x] Không nhận dạng danh tính, suy luận cảm xúc hoặc chấm điểm cá nhân.
- [ ] Chỉ mở Phase 1 sau khi người phụ trách giao nhiệm vụ tiếp theo.

Dashboard và [[KANBAN]] đọc được khi chưa cài plugin cộng đồng.
Truy vấn Dataview tùy chọn nằm ở [[PROGRESS]]; bảng thủ công là thông tin dự phòng.

## Bàn giao Phase 2 — 2026-12-01
## Mốc hiện tại
Phase2 Backend đã triển khai/kiểm chứng, chờ review độc lập; các mục Phase0 bên trên là lịch sử.
[[PHASE_2_PROGRESS]], [[PHASE_2_REPORT]], [[PHASE_2_HANDOFF]], [[PHASE_2_INTEGRATION_MATRIX]].

## Bàn giao Phase 4 bước 1 — 2026-12-01
Mốc mới nhất: **READY_FOR_FRONTEND_INTEGRATION**, Phase4 chỉ bướcCodex.
[[PHASE_4_PROGRESS]], [[PHASE_4_BACKEND_HANDOFF]], [[PHASE_4_BACKEND_REPORT]], [[PHASE_4_TASKS]].
Nội dung Phase0/2 phía trên giữ lịch sử; bướcUI/Claude và camera vật lý chưa nghiệm thu.

## Sửa cấu hình camera Phase 4 — 2026-12-01
[[PHASE_4_CAMERA_CONFIG_FIX]]: đã sửa quyền server và restart xác minh enabled=true, chưa mở camera.
Hướng dẫn và kết quả [[PHASE_4_CAMERA_CONFIG_RESULTS]].

## Phase 5 — 2026-12-02

Mốc mới nhất **PARTIAL/NOT_READY toàn Phase 5**; cácREADYPhase 4 phía trên là lịch sử.157 pytestPASS,4 PlaywrightPASS,CGIA/B42run; cameraopenFAIL/dataset nhãnthiếu.
[[PHASE_5_PROGRESS]], [[PHASE_5_REPORT]], [[PHASE_5_TASKS]], [[PHASE_5_CODEX_HANDOFF]].

## Google Colab setup — 2026-12-02

Đã chuẩn bị notebook Colab tổng hợp, dependencies riêng và hướng dẫn GitHub. Chưa chạy Colab thật; toàn Phase5 vẫn PARTIAL. [[COLAB_SETUP_HANDOFF]], [[COLAB_SETUP_RESULTS]], [[COLAB_SETUP_TASK]].

## Đưa mã nguồn lên GitHub — 2026-12-02

Repository đích [AI_EXAM](https://github.com/XuanTrong010/AI_EXAM), chuẩn bị publish theo yêu cầu mới. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
