---
title: "Đo hiệu năng theo công đoạn"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Đo hiệu năng theo công đoạn

## Khái niệm
Đo thời gian/tài nguyên ở biên công đoạn để xác định chi phí trong đúng phạm vi.
## Nguyên lý
Dùng perf_counter monotonic, warmup tách khỏi steady-state; mean/p50/p95, repeat và rawsample; timestampUTC dành ghi nhận.
## Ví dụ minh họa
Pipeline total không gồm monitor/JPEG, WSRTT gồm queue/rate, frameage không là sensorE2E.
```python
from time import perf_counter
t0 = perf_counter()
# Công đoạn cần đo
elapsed_ms = (perf_counter()-t0)*1000
```
## Vai trò trong dự án
A/B42run/840frame, stage timings và ResourceSampler200ms, API/SQLite/WS benchmark.
## Ưu điểm và hạn chế
Short-run/loadngoài/processcache làm nhiễu; CPU%đa luồng>100%, GPU là toàn thiết bị.
## Tham khảo
[Tài liệu chính thức](https://docs.python.org/3.11/library/time.html#time.perf_counter), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[FPS_PROFILING_REPORT]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
