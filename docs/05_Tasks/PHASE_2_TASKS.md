---
title: "Nhiệm vụ và nghiệm thu Phase 2"
type: phase-plan
status: ready_for_review
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Nhiệm vụ và nghiệm thu Phase 2

## Quyền thực hiện và ranh giới
Người dùng giao toàn bộ Phase2; owner Codex, nhánh feature/backend trong worktree hiện tại.
Không sửa AI Engine/Frontend/API_CONTRACT; các file Phase1 chưa commit được snapshot hash trước triển khai.
Phase3 ở worktree khác; tài liệu phase riêng để tránh ghi đè nhật ký đang review.

| ID | Công việc | Bằng chứng |
| --- | --- | --- |
| P2-001 | Đọc bộ nhớ/review/API/type/mock thật | PHASE_2_INTEGRATION_MATRIX |
| P2-002 | FastAPI router/config/DI/CORS/errors/lifespan/docs | Test HTTP/Swagger và app factory |
| P2-003 | SQLite/SQLAlchemy/schema/transaction/constraints | Test FK/rollback/restart/process-lock/DB không quản lý |
| P2-004 | Sessions/one-worker/state transitions | Test duplicate start/stop/immutable config và nhiều chu kỳ |
| P2-005 | AI Adapter thật + bounded queue | Test Backend+combined thật CGI và benchmark real_ai |
| P2-006 | WebSocket metadata/backpressure/cleanup | Test disconnect/reconnect/timeout/slow client/cap |
| P2-007 | Event lifecycle/review/filter/pagination | Test min-duration/cooldown/source gap/cursor |
| P2-008 | Dashboard/metrics/model/settings/report/CSV/JSON | API/service test và zero-data |
| P2-009 | Validation/privacy/local-only | Test traversal/GPU/modelURL/consent/CORS/error redaction |
| P2-010 | Regression Phase0/1 và test Phase2 | PHASE_2_RESULTS |
| P2-011 | Benchmark thực tế riêng mock/real | PHASE_2_BENCHMARK |
| P2-012 | 15 note kiến thức và chương báo cáo | Kho kiến thức + chương03/04/05 bổ sung |
| P2-013 | Hướng dẫn chạy và bàn giao Phase4 | backend/README.md, PHASE_2_HANDOFF |

Đây là phase-plan, không đổi các TASK Phase0/Phase1 đã đóng. Trạng thái chi tiết [[PHASE_2_PROGRESS]].
Review cuối của Claude cho Backend và E2E Frontend thuộc việc sau bàn giao, chưa được giả định đã thực hiện.
[[PHASE_2_RESULTS]], [[PHASE_2_CHANGELOG]], [[PHASE_2_HANDOFF]].
