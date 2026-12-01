---
title: "Lộ trình phát triển"
type: project
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - project
---

# Lộ trình phát triển

| Phase | Đầu ra dự kiến | Điều kiện kết thúc |
| --- | --- | --- |
| 0 — hiện tại | Vault, quy trình, Git và Backend health | Checklist [[PROGRESS]] đủ bằng chứng |
| 1 — đề xuất | Chốt môi trường AI, baseline điện thoại trên video mô phỏng | Import/inference CPU, protocol dữ liệu và benchmark thật |
| 2 — đề xuất | Pose và gom sự kiện theo thời gian | Kiểm thử che khuất, nhiều người, clip biên và chống lặp |
| 3 — đề xuất | API phiên/sự kiện, SQLite, WebSocket, React | Luồng xem xét thủ công chạy xuyên suốt |
| 4 — đề xuất | Thực nghiệm, báo cáo và hoàn thiện | Kết quả tái lập, phân tích lỗi, trích dẫn kiểm chứng |

Không ấn định thời hạn khi chưa biết lịch học, dữ liệu và nguồn lực.
Không tự chuyển sang Phase 1. Nhiệm vụ đầu tiên đề xuất: xử lý xung đột gói `cv2`,
chọn bộ phiên bản AI có kiểm thử import và CPU; sau đó mới xem xét GPU.
Xem [[BACKLOG]], [[EXPERIMENTS]], [[TECH_STACK]], [[HANDOFF]].
