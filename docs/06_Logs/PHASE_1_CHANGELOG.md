---
title: "Lịch sử thay đổi Phase 1"
type: log
status: done
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Lịch sử thay đổi Phase 1

## 0.1.0 — 2026-12-01
- Thêm các module AI Engine, cấu hình/result dataclass/JSON và capture ảnh/video/webcam chủ động.
- Thêm YOLO26n adapter, MediaPipe Tasks Pose, temporal toàn cảnh và overlay trung lập.
- Thêm pipeline đồng bộ, lifecycle, đo stage/FPS/latency, CLI demo/download/benchmark.
- Thêm test logic, integration, regression, smoke mô hình thật và dữ liệu tổng hợp.
- Chuẩn bị dependency/lock, hướng dẫn sử dụng và note kiến thức Phase1.
- Ghi đề xuất mapping Backend vào tài liệu riêng; không sửa API Contract hoặc Frontend.

Các kết quả kiểm tra thật nằm ở [[PHASE_1_RESULTS]]; số liệu ở [[PHASE_1_BENCHMARK]].
Danh sách file và bàn giao cuối tại [[PHASE_1_HANDOFF]], trạng thái [[PHASE_1_PROGRESS]].
Không ghi đè nhật ký chung của Antigravity. Không push GitHub hoặc chuyển Phase2.

## Nghiệm thu cuối
50 PASS,0FAIL/0SKIP; benchmark10scenario,20frame và3warmup mỗi scenario; video demo/frame-step/JSONL và ảnh overlay xác minh. Sửa fixture path, alias counts temporal, integrity weights và chữ overlay. Graphify chưa cập nhật do CLI lỗi; webcam/GUI thật và accuracy chưa đo.
