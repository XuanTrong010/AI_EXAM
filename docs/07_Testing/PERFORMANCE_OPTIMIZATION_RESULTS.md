---
title: "Kết quả tối ưu hiệu năng"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Kết quả tối ưu hiệu năng

42 lượt, 7 cấu hình × 2 biến thể × 3 repeat, 840 frame đo,20 frame/run,3 warmup/run không tính kết quả.
Input/model/image size 320 và precision giữ cùng mỗi cặp; thứ tự A/B đảo theo repeat.
Reference full percentile mỗi frame/per-box transfer; optimized rolling O(1)/bulk tensor transfer.
Chưa kiểm soát tải ngoài process; số liệu mô tả 3 run, không confidence interval hoặc kết luận nhân quả mạnh.

| Chế độ / thiết bị / precision | FPS reference ± SD | FPS tối ưu ± SD | Pipeline ms trước → sau |
| --- | ---: | ---: | ---: |
| capture / cpu / fp32 | 598.47 ± 31.96 | 693.67 ± 2.82 | 1.39 → 1.39 |
| yolo / cpu / fp32 | 12.16 ± 2.03 | 12.79 ± 3.96 | 83.12 → 82.58 |
| pose / cpu / fp32 | 20.03 ± 0.78 | 19.29 ± 0.60 | 49.30 → 51.74 |
| combined / cpu / fp32 | 18.13 ± 9.89 | 23.78 ± 0.48 | 76.64 → 41.97 |
| yolo / 0 / fp32 | 43.91 ± 3.06 | 44.66 ± 3.53 | 22.13 → 22.38 |
| combined / 0 / fp32 | 13.59 ± 0.12 | 13.74 ± 0.06 | 72.78 → 72.66 |
| yolo / 0 / fp16 | 39.20 ± 1.25 | 39.63 ± 3.04 | 24.73 → 25.20 |


YOLO GPU tăng 44.66/43.91≈1.7% trung bình, trong độ dao động; không tuyên bố tăng ổn định.
Pose CPU giảm 20.03→19.29 FPS. Combined CPU reference SD 9.89 cao, không dùng mức tăng31% làm cam kết.
FP16 runtime CUDA thật nhưng 39.63 FPS thấp hơn FP32 44.66 trong điều kiện đo; giữ FP32 default.
Thay đổi precision có thể ảnh hưởng accuracy chưa đo, không tự bật FP16 trên tất cả phiên.
Count/frameindex được ghi để kiểm không bỏ frame; số count khớp không thay cho so sánh bbox/accuracy.

Warmup mới, latest capture và JPEG quality là tùy chọn; A/B trên file không đo lợi ích của chúng trên camera.
Profile quality/performance là tham số, không khẳng định accuracy tốt hơn.
CSV 14 dòng và JSON 42 lượt trong evidence/phase5; baseline/after tải khác vẫn giữ ở [[PHASE_5_BASELINE_RESULTS]].
[[OPTIMIZED_AI_ARCHITECTURE]], [[EXPERIMENT_PROTOCOL]].
