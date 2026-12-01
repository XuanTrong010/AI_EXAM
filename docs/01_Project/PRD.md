---
title: "Yêu cầu sản phẩm"
type: project
status: approved
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - project
---

# Yêu cầu sản phẩm

## Vấn đề và người dùng
Người hướng dẫn và nhóm sinh viên cần công cụ thực nghiệm phân tích video diễn tập phòng thi,
giúp tìm đoạn có sự kiện quan sát được để con người xem lại. Ứng dụng không xác định ý định
hoặc quyết định ai gian lận. Người dùng chính là người vận hành thực nghiệm và người xem xét kết quả.

## Mục tiêu
Nhận video/webcam cục bộ, tìm điện thoại, mô tả tư thế và gom quan sát thành sự kiện có mốc thời gian.
Cung cấp giao diện, lịch sử và báo cáo thực nghiệm có thể truy ngược cấu hình và phiên bản.
Mỗi sự kiện phải thể hiện giới hạn mô hình và trạng thái con người đã xem xét hay chưa.

## Kịch bản mục tiêu, chưa triển khai
1. Người vận hành xác nhận dữ liệu được phép sử dụng và chọn video mô phỏng.
2. Hệ thống xử lý cục bộ; hiển thị sự kiện như `phone_visible` tại mốc thời gian.
3. Người xem xét mở chi tiết, đánh dấu quan sát đúng/sai/không đủ thông tin.
4. Xuất báo cáo về chất lượng detector và độ trễ theo phiên, không xếp hạng sinh viên.

## Tiêu chí thành công
Phase 0 được nghiệm thu theo [[PROGRESS]]: Vault đầy đủ, Canvas mở được, Git cục bộ,
Backend và test `/health` chạy thật, bàn giao đầy đủ. Các phase sau cần protocol và tập test
được duyệt trước khi chốt ngưỡng precision/recall hoặc FPS; hiện chưa có mục tiêu định lượng được xác nhận.

## Ràng buộc
Phù hợp tiểu luận, chạy trên Windows với Python 3.11 và một máy cục bộ.
Chỉ dữ liệu mô phỏng/có đồng ý; mặc định không lưu video. Không danh tính, cảm xúc,
điểm gian lận cá nhân hoặc xử phạt tự động. Không truyền video cá nhân ra ngoài.

## Ưu tiên và thay đổi
Phase 0 chỉ nền tảng; Phase 1 dự kiến baseline AI. Mỗi thay đổi phạm vi cần nhiệm vụ và quyết định
có lý do. Đọc [[REQUIREMENTS]], [[PROJECT_SCOPE]], [[ROADMAP]], [[ARCHITECTURE]].
