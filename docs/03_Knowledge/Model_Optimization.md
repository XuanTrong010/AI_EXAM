---
title: "Tối ưu mô hình và pipeline"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Tối ưu mô hình và pipeline

## Khái niệm
Giảm chi phí xử lý dưới ràng buộc chất lượng/độ trễ/tài nguyên, cần phép đo cùng điều kiện.
## Nguyên lý
Tách load/warmup/steady-state, giữ input/model/precision/split, A/B và ghi cả regression.
## Ví dụ minh họa
Fastmonitor bỏ percentile mỗi frame; FP16 chỉ opt-in vì chưa đo ảnh hưởng accuracy.
```python
from ai_engine.config import EngineConfig
config = EngineConfig(device="cpu", precision="fp32", warmup_frames=1)
```
## Vai trò trong dự án
Rollingmonitor/bulk transfer/profile, không đổi model hoặc AIdependency.
## Ưu điểm và hạn chế
Input nhỏ/FP16 có thể mất chất lượng; latest tăng freshness bằng bỏ frame có đếm, không dùng cho offlineevaluation.
## Tham khảo
[Tài liệu chính thức](https://docs.ultralytics.com/modes/predict/), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[Performance_Profiling]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
