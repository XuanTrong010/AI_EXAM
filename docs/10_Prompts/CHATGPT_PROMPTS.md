---
title: "Kho prompt cho ChatGPT"
type: prompt
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - prompt
---

# Kho prompt cho ChatGPT

## Prompt khởi động
```text
Bạn tham gia AI Exam Guard. Đọc AGENTS.md ở gốc và các tài liệu bắt buộc trong đó.
Tài liệu tiếng Việt; định danh mã nguồn tiếng Anh. Chỉ dùng dữ liệu mô phỏng/có đồng ý.
Không nhận dạng danh tính, cảm xúc, chấm điểm gian lận cá nhân hoặc xử phạt tự động.
Đọc tài liệu hiện tại, tổng hợp tiến độ theo bằng chứng và đề xuất một nhiệm vụ Phase 1 có mục tiêu, owner, phạm vi file, dependency, tiêu chí nghiệm thu. Không giả định baseline đã chạy hoặc các AI khác đã review.
Trước sửa, kiểm tra file hiện có và git status. Sau làm, cập nhật task, TEST_RESULTS,
DECISIONS, BUGS, CHANGELOG, HANDOFF và PROGRESS. Không tự push hoặc chuyển phase.
```

## Cách giao việc cụ thể
Bổ sung task ID, file được sửa, đầu vào, đầu ra và tiêu chí nghiệm thu. Không dùng prompt này như quyền thay đổi module ngoài task.

Liên quan: [[COLLABORATION_RULES]], [[TASK_TEMPLATE]], [[HANDOFF]].
