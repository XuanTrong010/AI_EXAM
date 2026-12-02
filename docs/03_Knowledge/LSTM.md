---
title: "LSTM"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# LSTM

## Khái niệm
Mạng hồi tiếp lưu cell state và hidden state để học quan hệ theo chuỗi.
## Nguyên lý
Các gate điều tiết ghi/giữ/xuất thông tin ở mỗi bước. Input batch×time×feature nếu batch_first=True.
## Ví dụ minh họa
Chuỗi30frame×12posefeatures có thể là input; đây là cấu hình minh họa chưa huấn luyện.
```python
import torch
layer = torch.nn.LSTM(12, 32, batch_first=True)
output, (hidden, cell) = layer(torch.zeros(2, 30, 12))
```
## Vai trò trong dự án
Ứng viên so sánh offline, chưa fit do không dataset.
## Ưu điểm và hạn chế
Biểu diễn quan hệ dài nhưng nhiều tham số, dễ overfit khi ít chuỗi độc lập.
## Tham khảo
[Tài liệu chính thức](https://docs.pytorch.org/docs/2.7/generated/torch.nn.LSTM.html), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[GRU]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
