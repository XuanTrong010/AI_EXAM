---
title: "Rò rỉ dữ liệu giữa các split"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Rò rỉ dữ liệu giữa các split

## Khái niệm
Thông tin test đi vào training/tuning làm kết quả ước lượng quá lạc quan.
## Nguyên lý
Ngăn group/hash giao nhau, fittransform chỉ train, tunevalidation, giữ testkhóa; tránh randomsplit frame từ cùng clip.
## Ví dụ minh họa
Một người/phiên được quay hai camera vẫn có thể liên quan, cần group theo đơn vị độc lập phù hợp.
```python
train_groups = {"session-a"}
test_groups = {"session-b"}
assert train_groups.isdisjoint(test_groups)
```
## Vai trò trong dự án
Validator từ chối duplicateID/group/hashcrosssplit; quyền người chuẩn bị vẫn quan trọng.
## Ưu điểm và hạn chế
Hash phát hiện bản trùng byte, không bắt crop/re-encode hoặc cùngngườikhácclip.
## Tham khảo
[Tài liệu chính thức](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[Dataset_Preparation]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
