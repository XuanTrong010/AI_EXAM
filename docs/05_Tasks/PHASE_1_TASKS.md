---
title: "Danh sách nhiệm vụ Phase 1"
type: phase-plan
status: done
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Danh sách nhiệm vụ Phase 1

## Quyền thực hiện và phạm vi
Người dùng đã giao Phase1 toàn bộ AI Engine, đồng thời Antigravity làm Frontend bằng Mock API.
Owner: Codex. Nhánh feature/ai-engine; không sửa frontend hoặc nhật ký chung.
Đây là phase-plan riêng, không đưa các task Phase1 vào bộ đếm Phase0.

| ID | Nhiệm vụ | Tiêu chí |
| --- | --- | --- |
| PH1-001 | Môi trường và models | Bộ dependency không trùng cv2, model chính thức, ghi license/hash |
| PH1-002 | Video Capture | Ảnh/video, webcam chủ động, resize/index/time, EOF/lỗi/release |
| PH1-003 | Object Detection | Model một lần, CPU/GPU, metadata lớp, xyxy/JSON |
| PH1-004 | Pose | Tasks adapter, landmark/visibility, empty, đóng tài nguyên |
| PH1-005 | Temporal | Count/duration/window/gap/reset, không theo danh tính |
| PH1-006 | Visualization | Hộp/nhãn/skeleton/FPS/latency có cờ bật tắt |
| PH1-007 | Performance | Timing theo stage, FPS/latency, benchmark thật |
| PH1-008 | Pipeline và demo | CLI độc lập, JSON, ngoại lệ, lifecycle, không ghi video |
| PH1-009 | Testing | Logic/mock, integration/regression, smoke model thật, demo |
| PH1-010 | Đánh giá và tri thức | Protocol accuracy, giới hạn, 17 note kiến thức |
| PH1-011 | Bàn giao | File list, kết quả thật, đề xuất hợp đồng, nhật ký riêng |

Trạng thái nghiệm thu từng tiêu chí cập nhật ở [[PHASE_1_PROGRESS]], bằng chứng ở [[PHASE_1_RESULTS]].
Webcam/GUI thật và metric accuracy không được giả định đã kiểm tra.
Liên quan: [[PHASE_1_HANDOFF]], [[PHASE_1_CHANGELOG]], [[PHASE_1_BUGS]].

## Đóng nhiệm vụ
PH1-001 đến PH1-011: done theo bằng chứng ở PHASE_1_RESULTS và PHASE_1_BENCHMARK. Webcam/GUI thật, accuracy có nhãn và sửa môi trường Graphify là các giới hạn công bố, không ghi đã được thử. Không tự giao nhiệm vụ Phase2.
