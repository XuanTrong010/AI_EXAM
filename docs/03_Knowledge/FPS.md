---
title: "Số khung hình mỗi giây"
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

# Số khung hình mỗi giây

## Khái niệm
Tốc độ nguồn và tốc độ xử lý là hai đại lượng khác nhau.

## Nguyên lý
FPS nguồn lấy từ metadata; FPS xử lý tính từ tổng thời gian các frame thực sự xử lý.

## Công thức và quy ước
processing_fps=1000*N/sum(total_ms); wall_fps=N/elapsed_s.

## Ví dụ
Video30FPS nhưng pipeline10FPS có thể cần drop/buffer policy, không sửa timestamp thành10FPS.

## Vai trò Phase 1
PerformanceMonitor và benchmark; báo warmup/shape/device.

## Hạn chế
FPS phụ thuộc điều kiện; ảnh CGI lặp không đại diện mọi video; throughput không thay độ trễ p95.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.opencv.org/4.x/d4/d15/group__videoio__flags__base.html), truy cập2026-12-01.

## Liên kết
[[Latency]], [[Video_Processing]], [[PHASE_1_BENCHMARK]], [[PHASE_1_PROGRESS]].
