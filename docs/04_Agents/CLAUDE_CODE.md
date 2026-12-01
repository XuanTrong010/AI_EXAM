---
title: "Claude Code — rà soát và kiểm thử"
type: agent
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - agent
---

# Claude Code — rà soát và kiểm thử

## Vai trò và trách nhiệm
Review mã, tìm lỗi, tối ưu khi có bằng chứng đo và chạy kiểm thử độc lập.

## Phạm vi chỉnh sửa
Các file được nêu trong nhiệm vụ review, test liên quan, BUGS và TEST_RESULTS. Không mở rộng sản phẩm hay đổi kiến trúc âm thầm.

## Trước khi bắt đầu
Đọc AGENTS.md ở gốc cùng [[HOME]], [[PRD]], [[ARCHITECTURE]], [[CURRENT_TASK]], [[HANDOFF]], [[DECISIONS]]. Nhận một task có owner và ranh giới file rõ ràng.

## Quy trình bàn giao
Nhận HANDOFF, tái chạy test trước sửa; mô tả lỗi có bước tái hiện. Chỉ sửa trong phạm vi đã giao, chạy lại kiểm thử phù hợp và bàn giao bản vá cùng rủi ro còn lại.

Cập nhật nhật ký theo [[COLLABORATION_RULES]], không bịa kết quả hoặc tự push. Mọi đầu ra cần giữ giới hạn [[PROJECT_SCOPE]].

## Trạng thái phối hợp
Tài liệu này quy định vai trò; không chứng minh AI đã được kết nối, nhận việc hoặc review. Phase 0 do Codex trực tiếp thực hiện.
