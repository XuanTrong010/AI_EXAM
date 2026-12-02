---
title: "Non-Maximum Suppression"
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

# Non-Maximum Suppression

## Khái niệm
Hậu xử lý loại bớt hộp dự đoán trùng nhau trong detector có dùng NMS.

## Nguyên lý
Xếp confidence, giữ hộp tốt, loại hộp chồng cao theo ngưỡng và quy tắc class-aware.

## Công thức và quy ước
Ví dụ loại hộp thấp hơn nếu IoU với hộp đã giữ > threshold; chi tiết tùy implementation.

## Ví dụ
Hai hộp cùng vật có thể được gộp; không áp thêm NMS mù quáng lên mọi model.

## Vai trò Phase 1
YOLO26 dùng head end-to-end; adapter không tự chồng thêm NMS.

## Hạn chế
Có thể loại nhầm vật gần nhau; YOLO26 NMS-free khác detector truyền thống.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/models/yolo26/), truy cập2026-12-01.

## Liên kết
[[YOLO]], [[IoU]], [[Confidence_Score]], [[PHASE_1_PROGRESS]].
