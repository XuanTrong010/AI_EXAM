---
title: "Nhật ký quyết định kỹ thuật"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
---

# Nhật ký quyết định kỹ thuật

| ID / ngày | Quyết định | Lý do và ảnh hưởng |
| --- | --- | --- |
| DEC-001 / 2026-11-30 | Dùng D:/AI-EXAM làm gốc, docs làm Vault | Workspace trống; tránh tạo repo lồng không cần thiết |
| DEC-002 / 2026-11-30 | Giữ Python 3.11, tạo runtime/venv cục bộ | Python3.14 có sẵn không đúng mục tiêu; không sửa PATH/Windows |
| DEC-003 / 2026-11-30 | Phase 0 chỉ FastAPI GET /health | Đúng phạm vi; AI/UI/WS/DB chỉ là thiết kế |
| DEC-004 / 2026-12-01 | Pin dependency Backend và lưu lock thực tế | Tái lập bộ đã chạy trên Windows Python3.11 |
| DEC-005 / 2026-12-01 | Chưa chốt/cài bộ AI | Resolver kéo hai gói OpenCV trùng cv2; cần kiểm thử riêng ở Phase1 |
| DEC-006 / 2026-12-01 | Dashboard/Kanban Markdown; Dataview tùy chọn | Đọc được khi chưa cài plugin cộng đồng; Canvas là core plugin |
| DEC-007 / 2026-12-01 | Nhãn sự kiện trung lập; không video mặc định | Tuân thủ ranh giới dữ liệu, không suy luận gian lận cá nhân |
| DEC-008 / 2026-12-01 | Git main cục bộ, chưa commit/remote/push | Tạo nền tảng có thể review trước khi người phụ trách tạo mốc |
| DEC-009 / 2026-12-01 | Chạy test ngoài sandbox khi socketpair treo | Traceback tại asyncio loopback; cùng mã test chạy thành công ngoài sandbox |

Đây là quyết định triển khai trong phạm vi Phase 0 được giao, không là phê duyệt thay đổi kiến trúc phase sau.
HTTPX deprecation được giữ như issue mở để review, không bỏ qua cảnh báo trong báo cáo.
Xem [[TECH_STACK]], [[BUGS]], [[DECISION_TEMPLATE]], [[HANDOFF]].
