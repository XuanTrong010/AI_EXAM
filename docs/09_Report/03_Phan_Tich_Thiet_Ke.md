---
title: "Chương 3 — Phân tích và thiết kế"
type: report
status: outline
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - report
---

# Chương 3 — Phân tích và thiết kế

## Yêu cầu và ràng buộc
Tham chiếu [[REQUIREMENTS]], [[PROJECT_SCOPE]].

## Kiến trúc và luồng dữ liệu
Tham chiếu [[ARCHITECTURE]], [[DATA_FLOW]], [[SYSTEM_ARCHITECTURE.canvas]].

## Hợp đồng API và dữ liệu
Phân biệt /health đã làm với thiết kế tương lai tại [[API_CONTRACT]], [[DATABASE]].

## Quyền riêng tư và con người xem xét
Cần bổ sung thiết kế vận hành khi triển khai; không tự suy luận gian lận.

[[00_Muc_Luc]]

## Bổ sung Phase 2 — 2026-12-01

### Thiết kế Backend đã hiện thực
Backend phân tầng Router/Service/Repository/ORM, một process và một worker AI.
Lifespan quản DB/worker/consumer; queue hữu hạn và SQLite constraints/process lock giới hạn phiên.
Schema v1 xem [[DATABASE_ERD]], giao thức WS tại [[WEBSOCKET_PROTOCOL]], khác biệt Frontend tại [[PHASE_2_INTEGRATION_MATRIX]].
Không thay hợp đồng chung âm thầm; các mở rộng và migration nằm ở [[PHASE_2_CONTRACT_PROPOSALS]].
