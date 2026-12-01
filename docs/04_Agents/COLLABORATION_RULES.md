---
title: "Quy tắc phối hợp các AI"
type: agent
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - agent
---

# Quy tắc phối hợp các AI

## Nguồn sự thật và nhận việc
`docs/` là Vault chính thức. Mọi AI đọc các file bắt buộc trong AGENTS.md trước làm.
Một task có một owner; owner nhận trách nhiệm đồng bộ tài liệu và kiểm thử. Không có hệ thống
truyền bộ nhớ tự động giữa ChatGPT, Codex, Claude Code và Antigravity: bàn giao bằng file, Git và prompt.

## Quy trình
1. Đọc [[CURRENT_TASK]], [[HANDOFF]], [[DECISIONS]] và git status.
2. Tạo/nhận task note từ [[TASK_TEMPLATE]], khai báo phạm vi file và dependency.
3. Làm thay đổi nhỏ; tránh hai AI sửa cùng file; bất đồng thiết kế ghi DECISIONS trước khi đổi.
4. Chạy kiểm thử thích hợp và ghi kết quả thật tại [[TEST_RESULTS]].
5. Cập nhật task, [[COMPLETED_TASKS]], [[KANBAN]], [[PROGRESS]], [[BUGS]], [[CHANGELOG]], [[HANDOFF]].
6. Người nhận kiểm tra bằng chứng trước xác nhận; đề xuất ngoài phạm vi vào [[BACKLOG]].

## Git
`main` giữ mốc đã review. Nhánh: `feat/task-xxx-mo-ta`, `fix/task-xxx-mo-ta`, `docs/mo-ta`.
Commit nhỏ, thông điệp có task ID. Không tự push/công khai. Chưa tạo commit trong phiên khởi tạo này.
Trước commit: kiểm tra diff, test và file có dữ liệu/bí mật; .gitignore không bảo vệ file đã từng được track.

## Worktree khi nhiều AI làm song song
Chỉ tạo khi thật sự có nhiệm vụ song song, mỗi AI một nhánh và vùng file riêng.
Repo cần có ít nhất một commit trước khi tạo worktree từ main; người phụ trách review và commit mốc đầu tiên.
Ví dụ hướng dẫn, chưa thực thi:
```powershell
git worktree add ..\AI-EXAM-claude -b review/phase-0 main
git worktree list
```
Mỗi worktree có `.venv` và dependency riêng, không copy dữ liệu cá nhân. Owner bàn giao commit ID;
người tích hợp xem diff, giải quyết xung đột theo ý nghĩa rồi chạy lại test. Không dùng reset --hard để xử lý xung đột.
Khi dùng trong Codex desktop, ưu tiên công cụ quản lý worktree của ứng dụng theo hướng dẫn môi trường.
Sau khi tích hợp và bảo đảm không còn thay đổi chưa lưu, mới dọn worktree theo quy trình được giao.

## Hợp đồng và ngoại lệ
API_CONTRACT là thỏa thuận frontend/backend; thay đổi schema cần phối hợp owner hai bên.
Không tự đổi công nghệ hoặc kiến trúc. Các trường status dùng todo/in_progress/blocked/done;
task chưa có đủ bằng chứng không được done. Không suy luận đồng thuận của AI chưa thực sự review.
Liên quan: [[CHATGPT]], [[CODEX]], [[CLAUDE_CODE]], [[ANTIGRAVITY]], [[HANDOFF_TEMPLATE]].
