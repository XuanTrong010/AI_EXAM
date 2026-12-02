---
title: "GRU"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# GRU

## Khái niệm
Mạng hồi tiếp dùng gate điều tiết hidden state, không cell state tách như LSTM.
## Nguyên lý
Reset/update gate điều chỉnh thông tin quá khứ và tín hiệu mới cho từng bước chuỗi.
## Ví dụ minh họa
So sánh cùng feature/split với LSTM trước khi quyết định; không chọn model thắng bằng lý thuyết.
```python
import torch
layer = torch.nn.GRU(12, 32, batch_first=True)
output, hidden = layer(torch.zeros(2, 30, 12))
```
## Vai trò trong dự án
Ứng viên nghiên cứu chưa train, không endpoint phân loại live.
## Ưu điểm và hạn chế
Thường ít tham số hơn LSTM cùng hidden size, nhưng tốc độ/accuracy cần đo thực.
## Tham khảo
[Tài liệu chính thức](https://docs.pytorch.org/docs/2.7/_modules/torch/nn/modules/rnn.html#GRU), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[LSTM]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].

## Google Colab setup — 2026-12-02

Đã có baseline GRU trong research.colab_workflow, chỉ chạy khi dữ liệu không cá nhân/manifest/splits/features hợp lệ. Unit test numeric1epoch/checkpoint không là accuracy thực. [[Google_Colab]], [[COLAB_SETUP_RESULTS]].
