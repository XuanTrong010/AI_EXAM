---
title: "AI Pipeline"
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

# AI Pipeline

## Khái niệm
Chuỗi xử lý module cùng hợp đồng dữ liệu và vòng đời tài nguyên.

## Nguyên lý
Capture→detection/pose→temporal→PipelineResult→overlay; ExitStack/context manager đóng khi lỗi.

## Công thức và quy ước
total_ms=read_ms+wall time xử lý một frame; yolo_* là các thời gian con.

## Ví dụ
Tắt pose thì pose_results rỗng và pose_enabled=false, khác model không tìm thấy người.

## Vai trò Phase 1
AIPipeline độc lập FastAPI/React; JSON không chứa ảnh/tensor.

## Hạn chế
Đồng bộ, chưa queue hoặc backend session; không phát trực tiếp thành event.created.

## Nguồn kiểm chứng
[Tài liệu gốc](https://docs.python.org/3.11/library/contextlib.html#contextlib.ExitStack), truy cập2026-12-01.

## Liên kết
[[AI_ENGINE_ARCHITECTURE]], [[PHASE_1_CONTRACT_PROPOSALS]], [[Latency]], [[PHASE_1_PROGRESS]].
