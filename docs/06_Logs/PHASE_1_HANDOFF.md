---
title: "Bàn giao Phase 1 cho Claude Code"
type: log
status: ready_for_review
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Bàn giao Phase 1 cho Claude Code

## Phạm vi
Codex → Claude Code; ngày2026-12-01. Nhánh feature/ai-engine, worktree riêng từ dcb4f7e.
Đây là tài liệu bàn giao, không chứng minh Claude đã review. Không sửa frontend, Backend,
API_CONTRACT hoặc HANDOFF/CHANGELOG/PROGRESS chung. Phase1 được giao qua yêu cầu mới của người dùng.

## Kiến trúc và cách chạy
Đọc [[AI_ENGINE_ARCHITECTURE]], ai_engine/README.md, [[PHASE_1_DECISIONS]], [[PHASE_1_RESULTS]], [[PHASE_1_BENCHMARK]].
Tại gốc worktree, dùng `.venv/Scripts/python.exe -X utf8 -m ai_engine.demo --help`.
Mô hình cục bộ được ignore; clone mới cần lệnh download_models chủ động.
Test mặc định skip smoke thật; bật AI_ENGINE_REAL_MODELS=1 sau khi có weights và fixture.

## Review cần tập trung
Timestamp và reset nguồn; duration lớp khác object-seconds; unknown gap không thành quan sát giả.
Metadata class/bbox resize; landmark normalized/visibility và pose_index không là danh tính.
Đóng nguồn/mô hình khi lỗi hoặc break; test invalid input, empty và JSON allow_nan=False.
Đo GPU cần synchronize; kiểm tra tổng latency không cộng YOLO substage hai lần.
Không nhận dạng mặt/cảm xúc/risk score, không video/upload/webcam mặc định.
API adapter chỉ là [[PHASE_1_CONTRACT_PROPOSALS]], chưa phải hợp đồng được chấp thuận.

## Lỗi và giới hạn
Theo [[PHASE_1_BUGS]]. Webcam/GUI thật chưa có bằng chứng; accuracy chưa có nhãn.
Graphify hiện lỗi uv trampoline; không giả vờ graph đã cập nhật.
Kết quả cuối50 PASS/0FAIL/0SKIP; benchmark10scenario,20frame+3warmup mỗi scenario; pip check không lỗi. Metadata demo và overlay đã xác minh. Bản báo cáo14mục tại [[PHASE_1_REPORT]].

## Bước tiếp theo
Claude review độc lập Phase1 theo bằng chứng, không tự chuyển Phase2 hoặc thay Contract.
Sau nghiệm thu mới phối hợp Backend/Frontend để tạo adapter và hợp nhất tài liệu chung.

## Lệnh tái lập tại worktree
```powershell
Set-Location C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM
.\.venv\Scripts\python.exe -m pip check
$env:AI_ENGINE_REAL_MODELS='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --image .tools/fixtures/synthetic_person.png --mode combined --device 0 --imgsz 320
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.benchmark --source .tools/fixtures/synthetic_person.avi --frames 20 --warmup 3 --sizes 320 640 --devices cpu 0 --output .tools/review-benchmark-new.json
```
Không có fixture/model sau clone là điều kiện setup, không phải test cần âm thầm tải.
Mặc định unset cờ real-model thì3test bị SKIP rõ ràng. Không báo50PASS khi chỉ chạy mặc định.
Worktree giữ nguyên để review; main/Phase3 chưa được merge. Chưa commit/push.

## File tạo hoặc chỉnh sửa Phase1
Tổng cộng 60 file dự án thuộc Phase1.

- `ai_engine/README.md`
- `ai_engine/__init__.py`
- `ai_engine/benchmark.py`
- `ai_engine/config.py`
- `ai_engine/demo.py`
- `ai_engine/detection_result.py`
- `ai_engine/detector.py`
- `ai_engine/download_models.py`
- `ai_engine/event_result.py`
- `ai_engine/models/README.md`
- `ai_engine/models/manifest.json`
- `ai_engine/performance.py`
- `ai_engine/pipeline.py`
- `ai_engine/pose_estimator.py`
- `ai_engine/pose_result.py`
- `ai_engine/requirements-lock.txt`
- `ai_engine/requirements.txt`
- `ai_engine/temporal_analyzer.py`
- `ai_engine/utils.py`
- `ai_engine/video_capture.py`
- `ai_engine/visualization.py`
- `docs/00_Dashboard/PHASE_1_PROGRESS.md`
- `docs/02_Architecture/AI_ENGINE_ARCHITECTURE.md`
- `docs/02_Architecture/PHASE_1_CONTRACT_PROPOSALS.md`
- `docs/03_Knowledge/AI_Pipeline.md`
- `docs/03_Knowledge/Bounding_Box.md`
- `docs/03_Knowledge/COCO_Dataset.md`
- `docs/03_Knowledge/Computer_Vision.md`
- `docs/03_Knowledge/Confidence_Score.md`
- `docs/03_Knowledge/FPS.md`
- `docs/03_Knowledge/IoU.md`
- `docs/03_Knowledge/Latency.md`
- `docs/03_Knowledge/MediaPipe.md`
- `docs/03_Knowledge/Model_Evaluation.md`
- `docs/03_Knowledge/NMS.md`
- `docs/03_Knowledge/Object_Detection.md`
- `docs/03_Knowledge/OpenCV.md`
- `docs/03_Knowledge/Pose_Estimation.md`
- `docs/03_Knowledge/Temporal_Analysis.md`
- `docs/03_Knowledge/Video_Processing.md`
- `docs/03_Knowledge/YOLO.md`
- `docs/05_Tasks/PHASE_1_TASKS.md`
- `docs/06_Logs/PHASE_1_BUGS.md`
- `docs/06_Logs/PHASE_1_CHANGELOG.md`
- `docs/06_Logs/PHASE_1_DECISIONS.md`
- `docs/06_Logs/PHASE_1_HANDOFF.md`
- `docs/06_Logs/PHASE_1_REPORT.md`
- `docs/07_Testing/PHASE_1_BENCHMARK.md`
- `docs/07_Testing/PHASE_1_BENCHMARK_RAW.json`
- `docs/07_Testing/PHASE_1_RESULTS.md`
- `docs/07_Testing/PHASE_1_TEST_SUMMARY.json`
- `tests/ai_engine/conftest.py`
- `tests/ai_engine/test_detector.py`
- `tests/ai_engine/test_performance.py`
- `tests/ai_engine/test_pipeline.py`
- `tests/ai_engine/test_pose_estimator.py`
- `tests/ai_engine/test_real_models.py`
- `tests/ai_engine/test_temporal_analyzer.py`
- `tests/ai_engine/test_video_capture.py`
- `tests/ai_engine/test_visualization.py`
