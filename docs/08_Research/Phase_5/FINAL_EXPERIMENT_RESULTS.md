---
title: "Kết quả thực nghiệm Phase 5"
type: phase-report
status: partial
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Kết quả thực nghiệm Phase 5

**PARTIAL / NOT_READY_FOR_FRONTEND_INTEGRATION cho toàn Phase 5.** Phần mã nguồn và kiểm thử đã bàn giao; camera thật và thực nghiệm có nhãn chưa nghiệm thu.

| Chế độ / thiết bị / precision | FPS reference ± SD | FPS tối ưu ± SD | Pipeline ms trước → sau |
| --- | ---: | ---: | ---: |
| capture / cpu / fp32 | 598.47 ± 31.96 | 693.67 ± 2.82 | 1.39 → 1.39 |
| yolo / cpu / fp32 | 12.16 ± 2.03 | 12.79 ± 3.96 | 83.12 → 82.58 |
| pose / cpu / fp32 | 20.03 ± 0.78 | 19.29 ± 0.60 | 49.30 → 51.74 |
| combined / cpu / fp32 | 18.13 ± 9.89 | 23.78 ± 0.48 | 76.64 → 41.97 |
| yolo / 0 / fp32 | 43.91 ± 3.06 | 44.66 ± 3.53 | 22.13 → 22.38 |
| combined / 0 / fp32 | 13.59 ± 0.12 | 13.74 ± 0.06 | 72.78 → 72.66 |
| yolo / 0 / fp16 | 39.20 ± 1.25 | 39.63 ± 3.04 | 24.73 → 25.20 |


Đây là benchmark tốc độ CGI, không phải kết quả huấn luyện hoặc độ chính xác.
Chưa có PR/F1/mAP/accuracy/per-class/confusion matrix thực tế. Toy known-answer tests chỉ kiểm công thức.
14record benchmark aggregate và2recordblocked có thể đọc/export qua API; không công bố checkpoint giả.
[[PERFORMANCE_OPTIMIZATION_RESULTS]], [[OBJECT_DETECTION_EVALUATION]], [[ACTION_RECOGNITION_EVALUATION]], [[PHASE_5_LIMITATIONS]].
