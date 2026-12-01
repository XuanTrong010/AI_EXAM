---
title: "Nhật ký quyết định kỹ thuật Phase 3 — Frontend"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-3
---

# Nhật ký quyết định kỹ thuật Phase 3 — Frontend

| ID / Ngày | Quyết định | Lý do và ảnh hưởng |
| --- | --- | --- |
| P3-DEC-001 / 2026-12-01 | Dùng nhánh `feature/frontend` trên workspace chính trong khi Codex làm trên worktree `feature/ai-engine` riêng | Cách ly hoàn toàn mã nguồn Phase 3 khỏi `main` và worktree Phase 1; triển khai trực tiếp `frontend/` trong workspace theo yêu cầu |
| P3-DEC-002 / 2026-12-01 | Dùng Vite 8 + React 19 + Tailwind CSS v4 (`@tailwindcss/vite`) + Recharts 3 + Lucide | Kiểm tra tương thích peerDependencies trực tiếp với Node v26.13.0 trước khi cài; cấu hình gọn, không cần PostCSS phức tạp, 0 lỗ hổng npm audit |
| P3-DEC-003 / 2026-12-01 | Dùng `npm.cmd` trên PowerShell Windows thay vì đổi ExecutionPolicy | Tuân thủ quy tắc không thay đổi cấu hình Windows |
| P3-DEC-004 / 2026-12-01 | Tách `ExamGuardApiClient` và `RealtimeClient` làm hợp đồng chung cho Mock và Real API | Component không phụ thuộc dữ liệu hardcode; chuyển sang Backend thật ở Phase 4 chỉ cần đổi cấu hình và điều chỉnh adapter |
| P3-DEC-005 / 2026-12-01 | Giữ `realEvaluationResults = []` mặc định trên trang Analytics, kèm tùy chọn bật mẫu bố cục `MOCK_TEMPLATE_ONLY` | Bảo đảm trung thực khoa học: không tạo số liệu thực nghiệm Precision/Recall/F1/mAP giả khi Phase 1 chưa có kết quả đánh giá thật |
| P3-DEC-006 / 2026-12-01 | Thiết kế `VideoOverlay` bằng SVG độc lập + `ResizeObserver` dùng tọa độ chuẩn hóa `[0..1]` | Tọa độ Bounding Box và Pose Skeleton tự co giãn chính xác trên mọi kích thước màn hình, không gắn chặt vào DOM video |
| P3-DEC-007 / 2026-12-01 | Dùng `@playwright/test` chạy trên Chrome hệ thống (`channel: 'chrome'`) thay cho `webview_browser` | Công cụ `webview_browser` nội bộ báo `BROWSER_HOST_UNSUPPORTED`; Playwright cho phép mở trực tiếp trình duyệt thật, kiểm tra tương tác, lỗi console, responsive và chụp ảnh màn hình |
| P3-DEC-008 / 2026-12-01 | Lưu tài liệu đề xuất endpoint vào [[PHASE_3_CONTRACT_PROPOSALS]], không sửa [[API_CONTRACT]] | Tuân thủ quy tắc không tự ý sửa hợp đồng API chung khi chưa có thống nhất với ChatGPT và Codex |

## Liên quan
[[DECISIONS]], [[FRONTEND_ARCHITECTURE]], [[PHASE_3_CONTRACT_PROPOSALS]], [[PHASE_3_HANDOFF]]
