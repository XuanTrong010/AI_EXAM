---
title: "Ma trận Backend với Frontend và AI Engine"
type: architecture
status: ready_for_review
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Ma trận Backend với Frontend và AI Engine

## Nguồn đối chiếu đã đọc
API_CONTRACT trong checkout hiện tại giữ nguyên. Phase1: pipeline/config/proposal/results/handoff và review Claude.
Phase3: `src/types/domain.ts`, `types/api.ts`, `services/api/{realApiService,httpClient}.ts`,
`services/mock/{mockApiService,mockData}.ts`, `config/env.ts`, các callsite trang/contexts,
FRONTEND_ARCHITECTURE, proposal/handoff/results/review và INTEGRATION_GAP_ANALYSIS ở worktree feature/frontend.
Các review xuất hiện trong lúc Phase2 đang phát triển; phản ánh mốc chụp riêng, không là review Backend hiện tại.

## Các API Frontend thực sự gọi
| Frontend | Backend đã triển khai | Đối chiếu |
| --- | --- | --- |
| getHealth | GET /health | Body giữ đúng status/service; CORS localhost5173 đã có |
| getDashboardSummary | GET /api/v1/dashboard/summary | camelCase; metric chưa có là null/hasData=false, TS cần cho phép null |
| listSessions | GET /api/v1/sessions | search/status/page/page_size; pageSize/totalPages trong response |
| getSession/createSession/updateSession | GET/POST/PATCH /api/v1/sessions[/id] | Trùng đường dẫn; model mock bị422, created chưa tự start |
| stopSession | POST /api/v1/sessions/id/stop | 200 có thể stopping, cần chờ completed; không tự map thành stopped |
| listEvents | GET /api/v1/events hoặc sessions/id/events | event_type/review_status/search/page/limit; hỗ trợ page_size và cursor |
| updateEventReview | PATCH /api/v1/events/id/review | Nhận snake_case như RealApiService; response camelCase |
| getFrameAnalysis | GET /api/v1/sessions/id/frame | Chỉ cache mới nhất; offset cũ404, bỏ offset để lấy mới nhất; poseKeypoints=[] mặc định |
| getAnalytics | GET /api/v1/analytics/performance | Chỉ DB thật; đánh giá rỗng, telemetry chưa đo là null |
| listReports/getReport | GET /api/v1/reports[/sessionId] | JSON tương ứng; thêm config/versions/limitations; list limit/offset |
| RealtimeClient | /ws/v1/sessions/id | event.created giữ snake_case; phải phân loại các loại message khác theo schema |
| SettingsPage | Hiện lưu localStorage | Backend đã có GET/PATCH settings, models, sources; Phase4 mới nối |

## Khác biệt còn phải xử lý ở Phase 4
| Mã | Khác biệt thực tế | Cách chuyển đổi cần thống nhất |
| --- | --- | --- |
| P2-INT-01 | TS status active/completed/stopped/error; Backend created/starting/running/stopping/completed/failed | Mở rộng union và badge; dùng stopReason, không che trạng thái trung gian |
| P2-INT-02 | Mock createSession lập tức active; chưa có startSession trong ExamGuardApiClient | Thêm thao tác start có xác nhận; không bật nguồn chỉ vì tạo bản ghi |
| P2-INT-03 | AiModelOption chứa yolov8*-sim-demo | Lấy modelId thật từ /models; không dịch ngầm tên model demo sang weights khác |
| P2-INT-04 | startedAt TS bắt buộc string | Cho phép null trước start; có createdAt riêng |
| P2-INT-05 | Monitoring hard-code sim-sess-001 và buildSyntheticFrameAnalysis | Chọn UUID phiên thật, đọc metadata thật/cache; giữ Mock Mode có nhãn khi chưa tích hợp |
| P2-INT-06 | WebSocketEventEnvelope dùng cùng event-data cho mọi type | Dùng discriminated union cho session.status/metrics.tick/error/heartbeat/connection.status |
| P2-INT-07 | Frame polling theo offset của trình phát synthetic | Dùng latest metadata + worker clock; quá khứ không lưu nên404 là đúng, không bịa skeleton |
| P2-INT-08 | Mock có head_turn_sustained/hand_occlusion_region | Backend không phát các nhãn chưa có thuật toán đã kiểm chứng |
| P2-INT-09 | Cursor trong draft, page trong UI | Cả hai được hỗ trợ; cursor là offset tiếp trang buộc giữ bộ lọc, không snapshot isolation |
| P2-INT-10 | Avg metric TS number và CPU/GPU telemetry | Cho phép null khi chưa có số đo; không đổi null thành kết quả nghiên cứu0 |
| P2-INT-11 | List reports toàn bộ trong mock | Backend list có giới hạn100, mặc định20; Phase4 thêm paging nếu cần |

## Xử lý nhận xét Claude tại Backend
- INT-001/P3R-002: CORS allowlist và Path.resolve/allowlist server đã triển khai, có test gọi API trực tiếp.
- INT-002/P1R-002: Bộ gom sự kiện tại Services, cấp UUID/review/lưu DB rồi publish; không phát per-frame thành event.created.
- INT-003: xyxy pixel → xywh normalized; test ảnh không vuông/resize và hộp sát biên.
- P1R-001: Không đưa SceneStatistics.dropped_frames lên API. Adapter tính intentional_skipped_frames và unexpected_index_gaps riêng;
  không sửa hoặc âm thầm đổi nghĩa AI Engine. Chỉ là index gap quan sát được, không chứng minh lỗi camera/decoder.
- INT-004: offset giây→ms; UTC đều cóZ. Chọn occurredAt là lúc chốt theo đồng hồ xử lý;
  đề xuất startedAt+offset trong review là virtual timeline, chưa phải giờ quay gốc, cần chốt trong proposal nếu muốn thêm trường riêng.
- INT-006: Không lưu hoặc gửi pose landmark cá nhân mặc định; bật skeleton thật cần quyết định minimization riêng.
- INT-009: inference trong thread, queue hữu hạn; event loop chỉ điều phối.

Các điểm Phase4 chưa xác minh không được ghi thành E2E PASS. Không sửa Frontend/Mock Mode hoặc API Contract chung.
[[PHASE_2_CONTRACT_PROPOSALS]], [[02_Architecture/BACKEND_ARCHITECTURE]], [[PHASE_2_RESULTS]], [[PHASE_2_HANDOFF]].
