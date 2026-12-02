---
title: "Xử lý video"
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

# Xử lý video

## Khái niệm
Video là chuỗi ảnh kèm thời gian; index ảnh khác timestamp.

## Nguyên lý
Đọc từng frame, gắn metadata, resize, xử lý, đóng capture bằng context manager.

## Công thức và quy ước
CFR: timestamp_s = frame_index / source_fps; webcam dùng monotonic.

## Ví dụ
Frame index10 ở25FPS có offset0.4giây; frame-step2 không đổi timestamp nguồn.

## Vai trò Phase 1
VideoCapture tách khỏi AI; không tự lưu/truyền video.

## Hạn chế
Công thức CFR không đúng đầy đủ VFR; FPS thiếu dùng fallback có cờ; webcam thật chưa kiểm tra.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.opencv.org/4.x/d8/dfe/classcv_1_1VideoCapture.html), truy cập2026-12-01.

## Liên kết
[[FPS]], [[Latency]], [[Temporal_Analysis]], [[PHASE_1_PROGRESS]].
