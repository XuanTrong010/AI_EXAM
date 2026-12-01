# Quy tắc chung cho AI Exam Guard

## Đọc trước khi làm việc
Đọc theo thứ tự: `AGENTS.md`, `docs/00_Dashboard/HOME.md`,
`docs/01_Project/PRD.md`, `docs/02_Architecture/ARCHITECTURE.md`,
`docs/05_Tasks/CURRENT_TASK.md`, `docs/06_Logs/HANDOFF.md`,
`docs/06_Logs/DECISIONS.md`. `docs/` là Obsidian Vault và nguồn tài liệu chính thức.

## Phạm vi và cách thực hiện
- Hiện chỉ được thực hiện Phase 0. Phase 1 phải có nhiệm vụ mới từ người phụ trách.
- Kiểm tra file hiện có, trạng thái Git và phần việc đang được giao trước khi sửa.
- Không xóa, ghi đè hoặc khôi phục thay đổi của người khác. Tạo bản vá nhỏ, dễ xem xét.
- Chỉ sửa module thuộc nhiệm vụ; thay đổi kiến trúc phải có quyết định được người phụ trách chấp thuận trong DECISIONS.
- Python 3.11; định danh mã nguồn bằng tiếng Anh; tài liệu, docstring và báo cáo bằng tiếng Việt.
- Không tự push, công khai repository, cài plugin cộng đồng hoặc thay đổi cấu hình Windows.
- Chạy kiểm thử phù hợp, ghi lệnh và kết quả thực tế. Không bịa số liệu hoặc ghi pass khi chưa chạy.

## Dữ liệu và ranh giới sản phẩm
Chỉ dùng video mô phỏng hoặc được đồng ý. Không nhận dạng danh tính, suy luận cảm xúc,
chấm điểm gian lận cá nhân hay tự quyết định xử phạt. Tên sự kiện phải mô tả quan sát.
Mặc định không lưu video; không tải dữ liệu cá nhân lên dịch vụ bên ngoài.
Không đưa dữ liệu, bí mật, môi trường ảo hay trọng số lớn vào Git.

## Bàn giao bắt buộc sau mỗi nhiệm vụ
1. Ghi công việc đã thực hiện và danh sách file tạo/sửa.
2. Ghi quyết định kỹ thuật cùng lý do vào `docs/06_Logs/DECISIONS.md`.
3. Ghi lệnh, môi trường và kết quả kiểm thử thật vào `docs/07_Testing/TEST_RESULTS.md`.
4. Ghi lỗi hoặc vấn đề còn mở vào `docs/06_Logs/BUGS.md`.
5. Cập nhật note nhiệm vụ, CURRENT_TASK, COMPLETED_TASKS và KANBAN cho nhất quán.
6. Viết bước tiếp theo và điều kiện tái hiện trong `docs/06_Logs/HANDOFF.md`.
7. Cập nhật `docs/06_Logs/CHANGELOG.md` và `docs/00_Dashboard/PROGRESS.md`.
8. Chỉ đánh dấu hoàn thành khi có bằng chứng đáp ứng tiêu chí nghiệm thu.

## Phối hợp
Vai trò và quy trình chi tiết tại `docs/04_Agents/COLLABORATION_RULES.md`.
Mỗi nhiệm vụ có một chủ sở hữu; nhiều AI dùng nhánh/worktree riêng, không cùng sửa một file.
Chưa giao việc cho AI khác không có nghĩa AI đó đã kiểm tra hoặc chấp thuận kết quả.
