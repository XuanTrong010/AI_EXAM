---
title: "Đánh giá mô hình"
type: knowledge
status: reference
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Đánh giá mô hình

## Khái niệm
Đánh giá chất lượng cần nhãn ground truth và protocol, khác smoke test và benchmark tốc độ.

## Nguyên lý
Chia tập theo phiên; chọn ngưỡng trên validation; ghép hộp một-một theo lớp/IoU; giữ test độc lập.

## Công thức và quy ước
P=TP/(TP+FP); R=TP/(TP+FN); F1=2PR/(P+R); AP=area under PR curve; mAP=mean(AP).

## Ví dụ
Ảnh CGI có một person detect được không đủ tính mAP hay độ chính xác phòng thi.

## Vai trò Phase 1
Kế hoạch Phase1; IoU helper có test, chưa tính accuracy khi không có nhãn.

## Hạn chế
Không dùng confidence như xác suất gian lận; công bố IoU thresholds, averaging, split và quy ước mẫu số0.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/guides/yolo-performance-metrics/), truy cập2026-12-01.

## Liên kết
[[IoU]], [[Confidence_Score]], [[EVALUATION]], [[PHASE_1_BENCHMARK]], [[PHASE_1_PROGRESS]].
