---
title: "Độ trễ xử lý"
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

# Độ trễ xử lý

## Khái niệm
Thời gian một frame đi qua các bước được đo; đơn vịms.

## Nguyên lý
Dùng perf_counter; CUDA synchronize trước/sau predict để tránh chỉ đo thời gian enqueue.

## Công thức và quy ước
latency_ms=1000*(end-start); p50/p95 là phân vị mẫu, không là confidence.

## Ví dụ
detection_ms chứa preprocess/inference/postprocess YOLO; không cộng ba thời gian con lần nữa.

## Vai trò Phase 1
PipelineResult.processing_time và PerformanceMonitor.

## Hạn chế
Không gồm model load, GUI, ghi JSON hoặc đợi phím; lần cold-start khác warmup. GPU pose chưa đo.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.pytorch.org/docs/stable/generated/torch.cuda.synchronize.html), truy cập2026-12-01.

## Liên kết
[[FPS]], [[AI_Pipeline]], [[PHASE_1_BENCHMARK]], [[PHASE_1_PROGRESS]].
