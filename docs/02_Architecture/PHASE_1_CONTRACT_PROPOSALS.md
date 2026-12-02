---
title: "Đề xuất dữ liệu tích hợp Phase 1"
type: proposal
status: proposed
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Đề xuất dữ liệu tích hợp Phase 1

## Trạng thái
Đề xuất, chưa thay đổi hợp đồng công khai [[API_CONTRACT]]. Antigravity tiếp tục dùng Mock API hiện có.
AI Engine không phụ thuộc frontend, session ID, UUID, SQLite hoặc WebSocket.

## Mapping đề xuất
| Nội bộ AI | Giao diện Backend tương lai | Lưu ý |
| --- | --- | --- |
| timestamp (giây từ đầu nguồn) | offset_ms = round(timestamp*1000) | Không chuyển thành giờ UTC |
| frame_index | Trường debug tùy chọn | Index nguồn, có thể nhảy khi frame-step >1 |
| DetectionResult.bbox | Quan sát/preview riêng nếu cần | xyxy pixel trên frame_size sau resize |
| confidence | Confidence detector | Không là xác suất gian lận |
| PoseResult.pose_index | Không đưa vào danh tính/track ID | Thứ tự chỉ trong một frame |
| scene_statistics | Thống kê theo phiên/toàn cảnh | Không theo sinh viên |
| processing_time / fps | Telemetry phiên | Đơn vị ms; FPS xử lý khác FPS nguồn |

PipelineResult bổ sung frame_size và cờ detection_enabled/pose_enabled để phân biệt module tắt với quan sát rỗng.
`to_json()` chỉ metadata; không ảnh, video, tensor hoặc tên cá nhân.

## Khoảng trống cần thống nhất trước tích hợp
Payload WS hiện yêu cầu event_id, session_id, start/end_offset_ms và review_status.
Thống kê Phase1 chưa phải event lifecycle; Backend cần bộ gom tạo khoảng sự kiện và gán ID,
khử trùng, lưu lịch sử rồi phát thông báo theo hợp đồng. Không phát thẳng mỗi PipelineResult như event.created.
Worker AI không chạy inference chặn event loop của FastAPI; kiến trúc queue hữu hạn đã được định hướng,
nhưng chưa triển khai trong Phase1. Không truyền video mặc định.

## Kiểm thử tích hợp tương lai
Đổi đơn vị, đổi tọa độ sau resize, module tắt/unknown, mất frame, reset nguồn,
event trùng, reconnect và tên nhãn trung lập. Chỉ thay API sau thống nhất owner Backend/Frontend.
Xem [[AI_ENGINE_ARCHITECTURE]], [[PHASE_1_HANDOFF]], [[DATA_FLOW]].
