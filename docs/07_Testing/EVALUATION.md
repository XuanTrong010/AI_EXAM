---
title: "Phương pháp đánh giá"
type: testing
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
---

# Phương pháp đánh giá

## Nguyên tắc
Đánh giá phát hiện vật thể/sự kiện quan sát được, không đo khả năng phán xét gian lận của cá nhân.
Tách người diễn, phiên quay hoặc góc máy giữa train/validation/test để giảm rò rỉ dữ liệu;
không chia ngẫu nhiên các frame gần nhau rồi coi là độc lập.

## Chỉ số dự kiến
- Precision = TP/(TP+FP): trong số quan sát phát hiện, bao nhiêu được gán nhãn đúng.
- Recall = TP/(TP+FN): trong số quan sát thật, bao nhiêu được tìm thấy.
- F1 = 2PR/(P+R); mẫu số bằng 0 phải công bố quy ước thay vì chia ngầm.
- Detection: báo IoU và ngưỡng confidence, AP/mAP theo protocol lựa chọn.
- Event: ghép một-một theo loại sự kiện và temporal IoU hoặc sai lệch mốc thời gian đã định trước;
  dự đoán trùng không được tính nhiều TP cho một nhãn thật.
- Hiệu năng: FPS xử lý, độ trễ p50/p95, frame bị bỏ, CPU/GPU/RAM; nêu rõ có/không bao gồm đọc video và vẽ UI.

## Quy trình
Chốt protocol trước test; nhãn trung lập có hướng dẫn; nếu hai người gán nhãn thì thống kê mức đồng thuận.
Chọn ngưỡng trên validation, giữ test không dùng điều chỉnh. Báo kích thước tập, điều kiện ánh sáng,
góc máy, che khuất, phiên bản và cấu hình. Lặp đo hiệu năng cùng điều kiện và nêu biến thiên.

## Trạng thái
Chưa thu thập dataset, chưa có TP/FP/FN, FPS hoặc kết quả thực nghiệm.
Các công thức và quy trình ở đây là kế hoạch. Xem [[METHODOLOGY]], [[EXPERIMENTS]], [[LIMITATIONS]].
