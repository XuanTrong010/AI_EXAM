---
title: "Quyết định Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Quyết định Phase 5

| ID | Quyết định và lý do |
| --- | --- |
| P5-01 | Nhiệm vụ mới cho phép Phase 5, giữ worktree/branch riêng phase-5/ai-performance-research; snapshot269filedirty, không reset/commit hộ công việc cũ |
| P5-02 | Không sửa Frontend hoặc AI dependencies; giữ cameraopt-in/CORS/privacy/queuecaps |
| P5-03 | Tối ưu overhead rolling/bulk transfer; precision/warmup/latest/JPEG là config bổ sung có default legacy, FP32 vẫn default |
| P5-04 | liveLatest chỉ camera, không áp dụng fileoffline; dropcount rõ ràng, không lấy drop làm tốc độ xử lý thật |
| P5-05 | research độc lập với session; prototype geometry/toy test không gọi model hành động đã train |
| P5-06 | Không dataset nhãn→BLOCKED training/accuracy; không tự tải dữ liệu, checkpoint, giảground truth |
| P5-07 | API read-only aggregateJSONUUID, không per-person action;14benchmark và2blockedrecords từ số đo thực, máy mới trảrỗng |
| P5-08 | Giữ cả baseline/after bất lợi, A/B ngắn3repeat ghi SD; không chọnFP16chỉvìcóCUDA |
| P5-09 | Camera thất bại2lần, không fallbackcamera0/MSMFindexđoán, khôngautoconnect; không đổiWindows |
| P5-10 | Không READY toàn Phase 5 khi camera/đánh giá chưa xácminh; bàn giao phần đã triển khai cùng blocker |

Các mở rộng API là phần nhiệm vụ Phase 5 được giao; chưa suy ra Antigravity/Claude đã phê duyệt hoặc triển khai UI.
[[PHASE_5_API_COMPATIBILITY]], [[PHASE_5_BUGS]], [[PHASE_5_CODEX_HANDOFF]].
