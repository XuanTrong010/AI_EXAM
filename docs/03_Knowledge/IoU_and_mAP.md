---
title: "IoU và mAP"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# IoU và mAP

## Khái niệm
IoU đo phần giao trên hợp của box; AP tóm tắt đường precision-recall theo xếp hạng score; mAP trung bình lớp.
## Nguyên lý
Matching1:1 theo lớp/image/IoU, tính AP101 mỗi threshold. Duplicate prediction là FP; modelconfidence không là AP.
## Ví dụ minh họa
Hai box trùng hoàn toàn có IoU1; không có GT thì không thể công bố modelmAP.
```python
from research.metrics import iou
value = iou((0,0,1,1), (0,0,1,1))  # 1.0
```
## Vai trò trong dự án
AP101_box_no_crowd_v1 hỗ trợ.50:.05:.95; kiểm oracle, chưa evaluate data thật.
## Ưu điểm và hạn chế
Protocol nội bộ bỏcrowd/area, max100/image/class; không gọi là COCOeval đầy đủ.
## Tham khảo
[Tài liệu chính thức](https://cocodataset.org/#detection-eval), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[OBJECT_DETECTION_EVALUATION]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
