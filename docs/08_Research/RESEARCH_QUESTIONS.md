---
title: "Câu hỏi nghiên cứu"
type: research
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - research
---

# Câu hỏi nghiên cứu

## Câu hỏi
RQ1: YOLO huấn luyện sẵn phát hiện điện thoại trong video diễn tập tốt đến đâu theo kích thước và che khuất?
RQ2: Quy tắc gom thời gian giảm sự kiện lặp và báo sai thế nào so với từng frame?
RQ3: Điểm khớp từ MediaPipe còn hữu ích ở góc máy mô phỏng nào khi người bị che khuất?
RQ4: CPU/GPU trên máy hiện có tạo khác biệt gì về độ trễ, FPS và tài nguyên?

## Giả thuyết cần kiểm chứng
Gom theo thời gian có thể giảm báo lặp nhưng tăng độ trễ; vật nhỏ có thể làm giảm recall.
Đây là giả thuyết, chưa là kết luận. Không đặt câu hỏi dự đoán ý định hoặc gian lận cá nhân.

## Bằng chứng cần có
Tập dữ liệu có quyền dùng, nhãn độc lập, split theo phiên quay, baseline, protocol và log tái lập.
Xem [[METHODOLOGY]], [[EXPERIMENTS]], [[EVALUATION]].
