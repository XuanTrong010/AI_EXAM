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

## Trạng thái hiện tại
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
