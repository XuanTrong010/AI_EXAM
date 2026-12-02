---
title: "CUDA"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# CUDA

## Khái niệm
Runtime tính toán GPU NVIDIA; CPU tensors không tự trở thành GPU chỉ vì máy có card.
## Nguyên lý
Kiểm driver/runtime và torch.cuda.is_available, đặt thiết bị model, xác minh device thực trong predictor.
## Ví dụ minh họa
YOLOGPU có runtimecuda:0 đã kiểm; Pose vẫn CPU, nên combined không có tốc độ giống YOLO-only.
```python
import torch
available = torch.cuda.is_available()
name = torch.cuda.get_device_name(0) if available else None
```
## Vai trò trong dự án
API/system báo capability; catalog chặn chọn GPU không khả dụng.
## Ưu điểm và hạn chế
Có chi phí copy/sync; util thấp không chứng minh CUDA lỗi; FP16 không bảo đảm nhanh hơn.
## Tham khảo
[Tài liệu chính thức](https://docs.pytorch.org/docs/2.7/notes/cuda.html), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[Model_Optimization]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
