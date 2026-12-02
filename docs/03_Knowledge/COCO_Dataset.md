---
title: "Bộ dữ liệu COCO"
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

# Bộ dữ liệu COCO

## Khái niệm
Bộ dữ liệu vật thể phổ biến; detector pretrained thường có80 lớp.

## Nguyên lý
Model được huấn luyện trên ảnh/nhãn COCO; engine đọc danh sách lớp từ weights thực tế.

## Công thức và quy ước
Không giả định COCO category_id bằng chỉ số liên tục của YOLO.

## Ví dụ
Sáu tên nghiên cứu: person, cell phone, book, laptop, backpack, bottle; chỉ dùng tên có trong metadata.

## Vai trò Phase 1
Nguồn lớp và trọng số baseline, không tải dataset COCO trong Phase1.

## Hạn chế
Khác phòng thi; quyền ảnh và annotation cần xem riêng; không dùng giấy phép annotation như đồng ý cho mọi người trong ảnh.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.ultralytics.com/datasets/detect/coco/), truy cập2026-12-01.

## Liên kết
[[YOLO]], [[Object_Detection]], [[Model_Evaluation]], [[PHASE_1_PROGRESS]].
