---
title: "Nhận dạng hành động người"
type: knowledge
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Nhận dạng hành động người

## Khái niệm
Phân loại chuyển động từ chuỗi ảnh/pose theo thời gian; box vật thể hoặc một pose chưa đủ xác nhận hành động.
## Nguyên lý
Trích feature từng frame, ghép cửa sổ, xử lý thiếu dữ liệu rồi phân loại/abstain. Nhãn chỉ mô tả chuyển động trung lập.
## Ví dụ minh họa
Chuỗi cổ tay trên vai có thể là prototype raising_hand; chưa chứng minh ý định.
```python
from research.action_baseline import classify_sequence
result = classify_sequence([{}, {}, {}])  # unknown vì thiếu pose
```
## Vai trò trong dự án
Prototype offline và protocol7nhãn mục tiêu; không kết nối workerlive.
## Ưu điểm và hạn chế
Dễ xây demo pose nhưng che khuất/góc nhìn làm sai; cần nhãn/split/test độc lập.
## Tham khảo
[Tài liệu chính thức](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker), kiểm tra nguồn2026-12-02; tham số runtime theo phiên bản cài thực tế.
## Liên kết
[[ACTION_RECOGNITION_RESEARCH]], [[PHASE_5_PROGRESS]], [[EXPERIMENT_PROTOCOL]].
