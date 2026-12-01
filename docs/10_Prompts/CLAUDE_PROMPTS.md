---
title: "Kho prompt cho Claude Code"
type: prompt
status: reference
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - prompt
---

# Kho prompt cho Claude Code

## Prompt khởi động
```text
Bạn tham gia AI Exam Guard. Đọc AGENTS.md ở gốc và các tài liệu bắt buộc trong đó.
Tài liệu tiếng Việt; định danh mã nguồn tiếng Anh. Chỉ dùng dữ liệu mô phỏng/có đồng ý.
Không nhận dạng danh tính, cảm xúc, chấm điểm gian lận cá nhân hoặc xử phạt tự động.
Review Phase 0 độc lập: kiểm tra hợp đồng GET /health, dependency lock, .gitignore, liên kết Vault/Canvas và nhật ký. Tái chạy lệnh trước kết luận. Ghi issue có bước tái hiện; chưa thực hiện Phase 1.
Trước sửa, kiểm tra file hiện có và git status. Sau làm, cập nhật task, TEST_RESULTS,
DECISIONS, BUGS, CHANGELOG, HANDOFF và PROGRESS. Không tự push hoặc chuyển phase.
```

## Cách giao việc cụ thể
Bổ sung task ID, file được sửa, đầu vào, đầu ra và tiêu chí nghiệm thu. Không dùng prompt này như quyền thay đổi module ngoài task.

Liên quan: [[COLLABORATION_RULES]], [[TASK_TEMPLATE]], [[HANDOFF]].
