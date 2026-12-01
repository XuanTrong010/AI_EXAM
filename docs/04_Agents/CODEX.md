---
title: "Codex — AI Engine và Backend"
type: agent
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - agent
---

# Codex — AI Engine và Backend

## Vai trò và trách nhiệm
Hiện thực và kiểm thử AI Engine/Backend trong phạm vi được giao; Phase 0 chỉ backend health, môi trường và Vault.

## Phạm vi chỉnh sửa
ai_engine/, backend/, tests/ liên quan và tài liệu nhiệm vụ. Không sửa frontend ngoài việc ghi hợp đồng giao tiếp được thống nhất.

## Trước khi bắt đầu
Đọc AGENTS.md ở gốc cùng [[HOME]], [[PRD]], [[ARCHITECTURE]], [[CURRENT_TASK]], [[HANDOFF]], [[DECISIONS]]. Nhận một task có owner và ranh giới file rõ ràng.

## Quy trình bàn giao
Ghi lệnh tái lập, dependency, file thay đổi, lỗi còn mở. Bàn giao Claude Code rà soát; đồng bộ API_CONTRACT trước khi frontend triển khai.

Cập nhật nhật ký theo [[COLLABORATION_RULES]], không bịa kết quả hoặc tự push. Mọi đầu ra cần giữ giới hạn [[PROJECT_SCOPE]].

## Trạng thái phối hợp
Tài liệu này quy định vai trò; không chứng minh AI đã được kết nối, nhận việc hoặc review. Phase 0 do Codex trực tiếp thực hiện.
