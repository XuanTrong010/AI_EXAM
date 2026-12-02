---
title: "Độ tin cậy dự đoán"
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

# Độ tin cậy dự đoán

## Khái niệm
Giá trị model dùng xếp/lọc dự đoán, không được coi là xác suất gian lận.

## Nguyên lý
Lọc hộp dưới ngưỡng config; metadata và ngưỡng phải ghi khi đánh giá.

## Công thức và quy ước
Giữ hộp nếu confidence >= threshold; ngưỡng confidence khác ngưỡng IoU ghép nhãn.

## Ví dụ
Tăng ngưỡng có thể giảm FP nhưng tăng FN; cần chọn trên validation.

## Vai trò Phase 1
EngineConfig.confidence, DetectionResult.confidence, CLI --confidence.

## Hạn chế
Chưa hiệu chuẩn xác suất; ngưỡng không tổng quát cho mọi góc máy/dữ liệu.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/modes/predict/), truy cập2026-12-01.

## Liên kết
[[Model_Evaluation]], [[Object_Detection]], [[PHASE_1_PROGRESS]].
