---
title: "Precision, Recall và F1"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Precision, Recall và F1

## Khái niệm
Precision đo đúng trong số dự đoán dương; Recall đo tìm được trong số dương thật; F1 cân bằng hai tỷ lệ.
## Nguyên lý
P=TP/(TP+FP),R=TP/(TP+FN),F1=2PR/(P+R). Classification tính theo lớp, macro trung bình lớp, weighted theo support.
## Ví dụ minh họa
TP2,FP1,FN2 cho P2/3,R1/2,F1=4/7; đây là ví dụ số học không là accuracy model.
```python
tp, fp, fn = 2, 1, 2
p = tp/(tp+fp); r = tp/(tp+fn)
f1 = 2*p*r/(p+r)
```
## Vai trò trong dự án
research.metrics và test known-answer, chưa dataset để tính kết quả thực.
## Ưu điểm và hạn chế
Mất cân bằng lớp làm accuracy/micro gây hiểu sai; luôn kèm support và protocolzero_division.
## Tham khảo
[Tài liệu chính thức](https://scikit-learn.org/stable/modules/model_evaluation.html#precision-recall-f-measure-metrics), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[Confusion_Matrix]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
