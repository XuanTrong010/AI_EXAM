---
title: "Phân tích thời gian"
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

# Phân tích thời gian

## Khái niệm
Tổng hợp chuỗi quan sát toàn cảnh theo thời gian nguồn.

## Nguyên lý
Giữ mẫu trước trên khoảng ngắn, tích phân presence, trung bình cửa sổ; gap lớn unknown; reset khi đổi nguồn.

## Công thức và quy ước
duration_c=sum(dt*I(count_c>0)); mean_count_c=sum(dt*count_c)/sum(dt_known).

## Ví dụ
Hai điện thoại hiện0.1giây tạo duration lớp0.1giây, không0.2 object-seconds.

## Vai trò Phase 1
TemporalAnalyzer, SceneStatistics; dropped_frames từ chênh index.

## Hạn chế
Giả định zero-order hold khoảng ngắn; không biết chuyển động giữa frame; không định danh hoặc suy luận gian lận.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.python.org/3/library/collections.html#collections.deque), truy cập2026-12-01.

## Liên kết
[[Video_Processing]], [[AI_Pipeline]], [[FPS]], [[PHASE_1_PROGRESS]].

## Phase 5 — 2026-12-02

TemporalAnalyzer live chỉ thống kê cảnh theo cửa sổ, không modelhành động. Prototype offlineclassify_sequence cần≥3 frame hợp lệ;
≥80% cổ tay cao hơn vai0.25đơnvịvai→raising_hand, còn lạiunknown, chưa kiểm chứng người thật.
Ví dụ `from research.action_baseline import classify_sequence; result = classify_sequence([{}, {}, {}])`→unknown.
Ưu điểm chuỗi giảm nhấp nháy từng frame; hạn chế phụ thuộc sampling/che khuất/ghépchuỗi, không suy luận ýđịnh.
[LSTM PyTorch2.7](https://docs.pytorch.org/docs/2.7/generated/torch.nn.LSTM.html).
[[Human_Action_Recognition]], [[LSTM]], [[GRU]], [[ACTION_RECOGNITION_EVALUATION]].
