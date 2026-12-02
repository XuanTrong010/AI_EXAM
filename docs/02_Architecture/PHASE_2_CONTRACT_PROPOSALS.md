---
title: "Đề xuất hợp đồng dữ liệu Phase 2"
type: proposal
status: proposed
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Đề xuất hợp đồng dữ liệu Phase 2

## Trạng thái
Đề xuất và mô tả bản triển khai để review; **không chỉnh API_CONTRACT chung** hoặc tự chấp thuận hợp đồng Phase4.
Nguồn hành vi hiện tại là Pydantic/OpenAPI và test Backend. /health cùng payload event.created giữ nguyên.

## REST
Chọn camelCase theo RealApiService thực tế; nhận snake_case request bằng populate_by_name.
Review nhận review_status/reviewer_note; query snake_case. Pagination items/total/page/pageSize/totalPages,
event thêm nextCursor để vẫn nhận limit/cursor trong draft. Cursor không bảo đảm snapshot khi có bản ghi mới.
Tạo phiên201/created, start202/starting, stop200/stopping hoặc kết thúc; không tự mở webcam khi tạo.
Tên model thật yolo26n/pose-lite/combined; computeDevice cpu/gpu, gpu được dịch thành0 cho YOLO và từ chối khi không khả dụng.
Model name phải khớp detectionEnabled/poseEnabled; settings mới áp dụng cho phiên mới, snapshot đã chạy bất biến.

## Trường và semantics cần chốt
- SessionStatus: created/starting/running/stopping/completed/failed; endedAt/startedAt nullable, thêm createdAt/stopReason/config/modelVersions.
- Unknown metric: null + hasData=false. Không tạo accuracy; evaluationResults/realEvaluationResults rỗng.
- occurredAt: UTC **xử lý/chốt sự kiện**, offset tính từ đầu nguồn; không giả định đây là giờ quay của clip.
  Nếu cần timeline quy chiếu startedAt+offset, thêm sourceTimelineAt có nhãn virtual thay vì thay nghĩa UTC xử lý âm thầm.
- Event chỉ phone_visible/multiple_persons_in_frame hiện có bằng chứng thuật toán; các nhãn mock khác chưa phát.
- Frame: xywh normalized; endpoint chỉ latest cache60giây, offset tùy chọn, quá khứ404;
  poseKeypoints rỗng mặc định, detectionEnabled/poseEnabled rõ ràng. Không lưu video/ảnh/landmark.
- Event detectedObjects=[] vì không lưu bbox theo người; sceneStatistics chỉ max_class_counts; không điền tọa độ giả.
- Sampling tách frame_step/intentional_skipped_frames/unexpected_index_gaps, không gắn index gap thành mất frame thực tế.
- Reports có eventsTruncated khi hơn2000event; GET list limit/offset, JSON/CSV và snapshot; PDF chưa làm.

## WebSocket mở rộng tương thích phần lõi
Đường dẫn cũ /ws/v1/sessions/{id}, event.created.data giữ đúng7 trường snake_case.
Thêm connection.status/session.status/metrics.tick/error/heartbeat theo từng schema dữ liệu;
top-level thêm session_id/timestamp/delivery. Sequence theo kết nối. Khách chậm có thể mất message,
phải REST resync; không replay tự động và không hứa exactly-once.
Không thêm path /ws/sessions hoặc API trùng /dashboard khi client thật đã gọi /dashboard/summary.

## Migration Phase4 đề xuất
1. Người phụ trách/owner hai bên review bảng [[PHASE_2_INTEGRATION_MATRIX]] và chốt version hợp đồng.
2. Cập nhật TS models/status/nullability, startSession và nguồn danh sách model/sources/settings.
3. Chọn phiên UUID cho Monitoring, thay frame synthetic, phân loại WS message và bù REST sau reconnect.
4. Test backend+frontend+AI thật, các trạng thái rỗng/lỗi/dừng; sau đó mới chuyển Live Mode chủ động.
5. Chỉ khi thống nhất mới hợp nhất API_CONTRACT/nhật ký chung; không push/public tự động.

[[WEBSOCKET_PROTOCOL]], [[API_CONTRACT]], [[PHASE_1_CONTRACT_PROPOSALS]], [[PHASE_2_HANDOFF]].
