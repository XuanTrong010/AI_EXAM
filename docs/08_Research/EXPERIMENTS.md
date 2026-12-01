---
title: "Kế hoạch thực nghiệm"
type: research
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - research
---

# Kế hoạch thực nghiệm

| ID | Mục tiêu | Đầu vào cần có | Đầu ra cần ghi | Trạng thái |
| --- | --- | --- | --- | --- |
| EXP-01 | Import và inference baseline trên CPU | Bộ AI giải xung đột cv2; mẫu mô phỏng | Phiên bản, lệnh, lỗi/đầu ra | Chưa chạy |
| EXP-02 | Detector điện thoại | Tập gán nhãn và split cố định | TP/FP/FN, precision/recall theo điều kiện | Chưa chạy |
| EXP-03 | So sánh gom thời gian với từng frame | Nhãn khoảng sự kiện, protocol ghép | F1 sự kiện, số trùng, độ trễ | Chưa chạy |
| EXP-04 | Pose và che khuất | Clip được đồng ý, cấu hình pose | Tỉ lệ thiếu khớp, lỗi quan sát | Chưa chạy |
| EXP-05 | So sánh CPU/GPU | Cùng video/model/config; GPU runtime đã xác minh | FPS, p50/p95, RAM/VRAM, frame drop | Chưa chạy |

Chỉ thực hiện sau khi được giao phase tương ứng. Không điền số minh họa vào cột kết quả thật.
Mỗi lần chạy dùng [[RESEARCH_TEMPLATE]], ghi config/log và giữ test độc lập.
Xem [[METHODOLOGY]], [[EVALUATION]], [[TEST_RESULTS]].
