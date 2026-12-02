---
title: "Cấu hình thực nghiệm Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Cấu hình thực nghiệm Phase 5

Python3.11.9; YOLO26n weights hiện có; MediaPipe Pose Lite IMAGE CPU num_poses4.
7cấu hình A/B size320: captureCPUFP32, YOLOCPUFP32, PoseCPUFP32, combinedCPUFP32,
YOLOGPUFP32, combinedGPUFP32, YOLOGPUFP16. resize_width320,3 warmup tách khỏi20frame đo,3 repeat.
Không overlay/JPEG trong A/B. Không live capture; frameindex0..19 từng run.
Benchmark Backend riêng: combinedGPUFP32/input320/previewenabled/JPEG75/source640x640,
3 chu kỳ chỉ3frame/chu kỳ trước stop, có cold start, không đại diện FPS steady state.
WS500ms, queue8/16, JPEGmax960, TTL5s. Stability30chu kỳ metadatafake, hold1s, reconnectWS2lần/chu kỳ.
[[PHASE_5_API_COMPATIBILITY]], [[BASELINE_RESULTS]], [[PERFORMANCE_OPTIMIZATION_RESULTS]].
