---
title: "Báo cáo hoàn thành Phase 1"
type: report
status: done
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Báo cáo hoàn thành Phase 1

## 1. Công việc đã hoàn thành
Xây AI Engine độc lập gồm capture, YOLO, pose, temporal, visualization, performance, pipeline, CLI,
test và benchmark. Đã kiểm chứng mô hình thật trên CGI; không tải video cá nhân hoặc mở webcam.
Nhánh feature/ai-engine trong worktree riêng; chỉ Phase1.

## 2. Kiến trúc thực tế
Pipeline đồng bộ trong một process: Capture→YOLO/MediaPipe→SceneStatistics→PipelineResult→overlay.
Mô hình nạp một lần theo vòng đời context; đóng khi lỗi hoặc dừng; reset thống kê khi chuyển nguồn.
Timestamp giây theo nguồn, bbox pixel frame sau resize, landmark normalized; JSON không có media.
Chi tiết [[AI_ENGINE_ARCHITECTURE]].

## 3. Cấu trúc
```text
ai_engine/
  __init__.py, config.py, utils.py
  video_capture.py, detector.py, detection_result.py
  pose_estimator.py, pose_result.py
  temporal_analyzer.py, event_result.py
  visualization.py, performance.py, pipeline.py
  demo.py, benchmark.py, download_models.py
  requirements.txt, requirements-lock.txt, README.md
  models/README.md, models/manifest.json (weights được ignore)
tests/ai_engine/
  conftest.py và 8 module test
docs/
  tài liệu Phase1 riêng và 17 note kiến thức được bổ sung/tạo mới
```

## 4. Models và phiên bản
Python3.11.9; torch2.7.1+cu128, torchvision0.22.1+cu128, ultralytics8.4.223,
mediapipe0.10.31, opencv-python4.11.0.86, numpy2.2.6, pytest8.3.5.
YOLO26n official; Pose Landmarker Lite official. Nguồn/hash/license tại [[PHASE_1_DECISIONS]]
và ai_engine/models/manifest.json. Có một distribution cv2, không cài contrib.

## 5. Danh sách file
Danh sách đầy đủ tại [[PHASE_1_HANDOFF]]. Không sửa frontend, backend, API_CONTRACT,
HANDOFF/CHANGELOG/PROGRESS chung. Cấu hình/model/venv/CGI/video tổng hợp trong .tools hoặc patterns ignore,
không đưa binary/data vào Git. Chưa commit hoặc push.

## 6. Chạy demo
Từ gốc worktree:
```powershell
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --image .tools/fixtures/synthetic_person.png --mode combined --device 0 --imgsz 320
.\.venv\Scripts\python.exe -X utf8 -m ai_engine.demo --video .tools/fixtures/synthetic_person.avi --mode combined --max-frames 20 --show
```
Fixture là dữ liệu tổng hợp cục bộ của phiên này; máy mới thay bằng nguồn mô phỏng/có đồng ý.
`--webcam 0` mới mở webcam; headless mặc định, không có chức năng ghi video.
`--help` liệt kê toàn bộ tham số. Hướng dẫn cài/chạy chi tiết tại ai_engine/README.md.

## 7. Kiểm thử
**50 PASS,0FAIL,0SKIP**,7.37s;45 test AI logic/integration,3 smoke thật CPU và2 regression /health.
Một warning Starlette/HTTPX được giữ. Video demo index[0,2,4,6], dropped3 và JSONL được đọc lại;
ảnh overlay đã xem. Lịch sử3FAIL do fixture path được ghi, đã sửa và chạy lại.
Webcam/GUI tương tác thật chưa kiểm thử. [[PHASE_1_RESULTS]].

## 8. Benchmark
10scenario: detection/pose/combined,320/640, YOLO CPU/CUDA, pose CPU.
Mỗi scenario20frame sau3warmup, clip CGI lặp biến đổi nhẹ; không dùng để suy ra chất lượng phòng thi.
Ở640px: YOLO CPU5.72FPS/GPU48.94FPS; combined CPU5.66FPS/YOLO-GPU+pose-CPU14.85FPS.
Chi tiết từng stage/latency/tài nguyên và raw JSON tại [[PHASE_1_BENCHMARK]].

## 9. Lỗi đã sửa
Đường dẫn fixture sai, caller có thể mutate counts temporal, thiếu kiểm integrity weights khi dùng lại,
nhãn model mặc định không phản ánh custom weights và chữ metrics khó đọc trên nền sáng.
Mỗi sửa có kiểm tra phù hợp, không sửa Backend để bỏ cảnh báo ngoài phạm vi.

## 10. Hạn chế
Chưa có dataset gán nhãn để tính precision/recall/F1/mAP; chưa webcam/GUI thật, VFR hoặc chất lượng nhiều người.
Pose Lite IMAGE mode CPU; z không là độ sâu đã hiệu chuẩn. Timestamp video giả định CFR;
read=False không phân biệt chắc chắn EOF/decoder lỗi. Graphify CLI lỗi uv trampoline nên graph chưa đồng bộ.
Benchmark một lượt ngắn không kiểm soát toàn bộ power/thermal/background load.

## 11. Kiến thức sinh viên cần hiểu
Frame/index/timestamp; BGR/RGB; pixel xyxy và normalized landmark; confidence khác accuracy;
IoU/NMS và YOLO26 end-to-end; CPU/CUDA sync; warmup/FPS/latency; temporal hold/unknown gap;
context manager/cleanup; train-validation-test và protocol metric. Các note liên kết trong [[AI_Pipeline]].

## 12. Obsidian
Đã bổ sung17 note kiến thức, kiến trúc AI, proposal contract, tasks và nhật ký/results/benchmark/dashboard riêng.
Vault tự động kiểm tra không lỗi; không yêu cầu plugin cộng đồng. Mở docs trong worktree để đọc Phase1;
Vault ở main chưa có các file này cho tới khi tích hợp nhánh.

## 13. Tích hợp Backend đề xuất
Chuyển timestamp_s→offset_ms, giữ frame_size, phân biệt module tắt với empty.
Backend gán session/event IDs và lifecycle khoảng sự kiện; không phát thẳng mỗi PipelineResult thành event.created.
Worker/queue hữu hạn sẽ triển khai khi được giao; không chặn event loop FastAPI bằng inference.
[[PHASE_1_CONTRACT_PROPOSALS]] là đề xuất chưa thay hợp đồng chung.

## 14. Bàn giao Claude Code
Review độc lập code và tái lập lệnh trong [[PHASE_1_HANDOFF]], đặc biệt timing, timestamps,
metadata, nguồn dữ liệu, lỗi/resource và tính độc lập Frontend. Chưa có review thực tế của Claude.
Không tự chuyển Phase2, không push hoặc hợp nhất tài liệu chung khi chưa điều phối với Antigravity.
