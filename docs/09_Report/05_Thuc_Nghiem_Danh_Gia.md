---
title: "Chương 5 — Thực nghiệm và đánh giá"
type: report
status: outline
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - report
---

# Chương 5 — Thực nghiệm và đánh giá

## Thiết lập và dữ liệu
Chưa thu thập, xem kế hoạch [[METHODOLOGY]].

## Protocol và chỉ số
Dự kiến theo [[EVALUATION]], [[EXPERIMENTS]].

## Kết quả
Chưa thực nghiệm; không có bảng số liệu, biểu đồ hoặc khẳng định chất lượng mô hình. Test /health thuộc kiểm thử phần mềm, không là kết quả AI.

## Phân tích lỗi và hạn chế
Chỉ viết sau khi có log; tham chiếu [[LIMITATIONS]].

[[00_Muc_Luc]]

## Bổ sung Phase 2 — 2026-12-01

### Kiểm thử và đo Backend Phase2
Đã có kiểm thử phần mềm và benchmark HTTP/SQLite/WebSocket/worker thực tế, tách adapter metadata giả
với Backend+YOLO/MediaPipe thật trên CGI. Chi tiết [[PHASE_2_RESULTS]], [[PHASE_2_BENCHMARK]].
Đây không phải đánh giá accuracy trên phòng thi; chưa có nhãn phù hợp để tính precision/recall/F1/mAP,
và chưa đo end-to-end latency Frontend+Backend+AI. Không thay số liệu chưa đo bằng confidence hoặc dữ liệu mock.

## Phase 5 — 2026-12-02

Số liệuPhase 5chỉCGI/benchmarkbackend/thử ngắn; không có mAP/accuracythực.
[[PERFORMANCE_OPTIMIZATION_RESULTS]], [[PHASE_5_BASELINE_RESULTS]], [[STABILITY_TEST_REPORT]], [[DATASET_CARD]], [[ACTION_RECOGNITION_EVALUATION]].
