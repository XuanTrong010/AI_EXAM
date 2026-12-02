---
title: "Chương 4 — Xây dựng hệ thống"
type: report
status: outline
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - report
---

# Chương 4 — Xây dựng hệ thống

## Nền tảng Phase 0
Đã khởi tạo FastAPI /health, Vault và quy trình; bằng chứng ở [[TEST_RESULTS]], [[ENVIRONMENT]].

## AI Engine
Chưa triển khai. Dự kiến ghi pipeline, cấu hình và phiên bản đã kiểm tra.

## Backend mở rộng và dữ liệu
Chưa triển khai REST phiên/sự kiện, SQLite, WebSocket.

## Frontend
Chưa triển khai React/TypeScript/Tailwind. Chỉ bổ sung mô tả sau khi có mã thực tế.

[[00_Muc_Luc]]

## Bổ sung Phase 2 — 2026-12-01

### Backend thực tế
Các dòng “chưa triển khai” phía trên là khung Phase0 lưu để đối chiếu; Phase2 nay đã có FastAPI routers,
SQLAlchemy/SQLite schema version1, REST sessions/events/metrics/settings/models/reports, WebSocket metadata,
AI Adapter dùng lại pipeline thật trong worker thread và CSV/JSON/report snapshot.
Hướng dẫn chạy nằm ở backend/README.md; kiến trúc [[02_Architecture/BACKEND_ARCHITECTURE]], kết quả [[PHASE_2_RESULTS]].
Không ghi nhận Frontend đã nối thật; Phase4 còn các thay đổi đã nêu trong [[PHASE_2_INTEGRATION_MATRIX]].

## Phase 5 — 2026-12-02

Bổsung Backend0.5/fastmonitor/bulkYOLO/configprofile/researchartifactAPI táchlive. Research chưa có classifier hành độngđã train.
[[OPTIMIZED_AI_ARCHITECTURE]], [[EXPERIMENT_ARCHITECTURE]], [[PHASE_5_API_COMPATIBILITY]].
