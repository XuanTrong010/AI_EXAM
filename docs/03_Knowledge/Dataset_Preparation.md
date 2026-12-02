---
title: "Chuẩn bị dataset"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Chuẩn bị dataset

## Khái niệm
Tập dữ liệu cần provenance/quyền, nhãn, phiên bản và đơn vị độc lập cho split.
## Nguyên lý
Kiểm file/path/hash/group, nhãn đúng protocol; chia nhóm trước khi tách cửa sổ frame, giữ test độc lập.
## Ví dụ minh họa
Các clip cùng phiên phải cùng group, tránh clip train và test liên tiếp trong một video.
```python
from research.dataset import group_split
split = group_split(["session-a", "session-b", "session-c"], seed=42)
```
## Vai trò trong dự án
DatasetManifest/validate_files/group_split; chưa có dataset gán nhãn thật.
## Ưu điểm và hạn chế
Khai báo quyền/annotationscomplete cần con người xác minh; code không phát hiện hết near-duplicate hoặc nhãn sai.
## Tham khảo
[Tài liệu chính thức](https://scikit-learn.org/stable/common_pitfalls.html), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[Data_Leakage]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
