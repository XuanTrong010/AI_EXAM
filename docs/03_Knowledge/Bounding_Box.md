---
title: "Hộp bao vật thể"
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

# Hộp bao vật thể

## Khái niệm
Hộp xyxy mô tả góc trái-trên và phải-dưới theo pixel.

## Nguyên lý
Adapter lấy hộp mô hình trên frame đầu vào, clip theo kích thước frame; giữ frame_size để đổi hệ tọa độ.

## Công thức và quy ước
width=x2-x1; height=y2-y1; x_original=x_resized*original_width/resized_width.

## Ví dụ
Resize width128→64 làm tọa độ x giảm một nửa; không trộn bbox pixel với landmark normalized.

## Vai trò Phase 1
DetectionResult.bbox và Visualization.

## Hạn chế
Hộp không là mask; che khuất có thể làm hộp sai; không xác định sở hữu vật thể.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/modes/predict/), truy cập2026-12-01.

## Liên kết
[[IoU]], [[Object_Detection]], [[Pose_Estimation]], [[PHASE_1_PROGRESS]].
