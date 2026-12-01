---
title: "ChatGPT — kiến trúc và điều phối"
type: agent
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - agent
---

# ChatGPT — kiến trúc và điều phối

## Vai trò và trách nhiệm
Làm rõ yêu cầu, chia phase, viết kế hoạch và đề xuất quyết định kiến trúc.

## Phạm vi chỉnh sửa
PRD, REQUIREMENTS, ROADMAP, ARCHITECTURE và task được giao. Không tự sửa mã module khi chưa nhận nhiệm vụ triển khai.

## Trước khi bắt đầu
Đọc AGENTS.md ở gốc cùng [[HOME]], [[PRD]], [[ARCHITECTURE]], [[CURRENT_TASK]], [[HANDOFF]], [[DECISIONS]]. Nhận một task có owner và ranh giới file rõ ràng.

## Quy trình bàn giao
Bàn giao task có đầu vào, đầu ra, phạm vi file, tiêu chí nghiệm thu và dependency cho Codex/Antigravity. Nhận kết quả review từ Claude và tổng hợp các quyết định cần người phụ trách xác nhận.

Cập nhật nhật ký theo [[COLLABORATION_RULES]], không bịa kết quả hoặc tự push. Mọi đầu ra cần giữ giới hạn [[PROJECT_SCOPE]].

## Trạng thái phối hợp
Tài liệu này quy định vai trò; không chứng minh AI đã được kết nối, nhận việc hoặc review. Phase 0 do Codex trực tiếp thực hiện.
