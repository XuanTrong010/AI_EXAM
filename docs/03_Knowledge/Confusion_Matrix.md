---
title: "Ma trận nhầm lẫn"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Ma trận nhầm lẫn

## Khái niệm
Bảng đếm nhãn thật so với nhãn dự đoán của classifier theo cùng thứ tự labels.
## Nguyên lý
Trong dự án rows=true,columns=prediction; đường chéo đúng, tổng hàng support, tổng cột số dự đoán lớp.
## Ví dụ minh họa
Nhãn unknown vẫn được thống kê trung lập để thấy abstain; không biến nó thành mức đáng ngờ.
```python
from research.metrics import classification_metrics
r = classification_metrics(["raising_hand"], ["unknown"], ["raising_hand","unknown"])
```
## Vai trò trong dự án
Metrics offline và schemaaggregate; chưa confusion thực khi không nhãn.
## Ưu điểm và hạn chế
Tỷ lệ tổng che khuất lỗi lớp hiếm; cần rawcounts/perclass và tậptest độc lập.
## Tham khảo
[Tài liệu chính thức](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[Precision_Recall_F1]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
