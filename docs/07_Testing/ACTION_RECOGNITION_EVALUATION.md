---
title: "Đánh giá hành động Phase 5"
type: phase-report
status: blocked
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Đánh giá hành động Phase 5

**BLOCKED huấn luyện/accuracy thực tế**: người dùng xác nhận chưa có dataset gán nhãn.
Prototype geometry/offline nhận raising_hand/unknown, không phải classifier7lớp đã train.
Không có model LSTM/GRU được fit, epoch/loss/trainaccuracy/validationaccuracy/checkpoint/confusion thực nghiệm.
So sánh phương pháp chỉ ở thiết kế/protocol, không xếp hạng model chưa chạy.

Đã test feature normalize, missingpose→unknown; classification known-answer kiểm accuracy/per-classPRF/macroF1/weightedF1,
confusion orientation, unknownrate và N0→null. Không dùng test toy này làm “độ chính xác nhận dạng người”.
Research status API trả BLOCKED, datasetAvailable/trainedModelAvailablefalse, liveSessionActionClassificationfalse.
Không đưa prediction hành động cá nhân vào event/WS/DB. Chỉ aggregate offline khi có dữ liệu phù hợp sau này.
[[ACTION_RECOGNITION_RESEARCH]], [[EXPERIMENT_PROTOCOL]], [[DATASET_CARD]].
