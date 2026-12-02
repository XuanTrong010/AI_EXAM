---
title: "Intersection over Union"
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

# Intersection over Union

## Khái niệm
Tỉ lệ phần giao so với phần hợp của hai hộp.

## Nguyên lý
Tính diện tích giao từ min/max góc; union bằng tổng diện tích trừ giao.

## Công thức và quy ước
IoU=intersection/(areaA+areaB-intersection); union0 thì quy ước0.

## Ví dụ
Hai hộp (0,0,2,2) và(1,1,3,3) có IoU1/7.

## Vai trò Phase 1
utils.intersection_over_union có test; hỗ trợ protocol đánh giá khi có nhãn.

## Hạn chế
IoU không đo đúng lớp hoặc thời gian; quy ước continuous xyxy không cộng1 pixel.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/reference/utils/metrics/), truy cập2026-12-01.

## Liên kết
[[Bounding_Box]], [[Model_Evaluation]], [[NMS]], [[PHASE_1_PROGRESS]].
