---
title: "Benchmark Backend Phase 2"
type: phase-2
status: ready_for_review
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Benchmark Backend Phase 2

## Phương pháp có thể tái hiện
Đo ngày2026-12-01 bằng scripts/benchmark_backend.py, Python3.11.9/Windows, CPU xử lý mô hình.
Uvicorn thật trên TCP127.0.0.1 cổng ngẫu nhiên; HTTPX và websockets.sync; SQLite tạm.
Mỗi API3 lượt warmup +30 lượt đo tuần tự; DB30 COUNT gồm mở/đóng Session; WS8 ping/heartbeat RTT.
Profile metadata_mock dùng adapter giả được ghi is_mock=true, không có số latency mô hình thật.
Profile real_ai gọi nguyên AIPipeline YOLO26n + MediaPipe, imgsz320, nguồn CGI AVI cục bộ.
Đây là đo ngắn một máy; không phải stress test hoặc E2E Frontend.

```powershell
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_backend.py --help
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_backend.py --cycles 8 --output .tools/benchmark-mock-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_backend.py --cycles 2 --real-ai --source .tools/fixtures/synthetic_person.avi --output .tools/benchmark-real-new.json
```

Script từ chối ghi đè output. Máy mới cần model/fixture Phase1 cho --real-ai; không tự bật webcam/tải dữ liệu.
Raw kết quả chốt: `PHASE_2_BENCHMARK_RAW.json`, tách hai profile; không lấy số từ lần thử trước.

## HTTP và DB: profile metadata_mock
Đơn vị ms, response time là round trip TCP.

| Endpoint | n | Mean | P95 |
| --- | --- | --- | --- |
| `/health` | 30 | 1.135 | 1.229 |
| `/api/v1/sessions` | 30 | 1.868 | 2.001 |
| `/api/v1/dashboard/summary` | 30 | 3.304 | 3.604 |
| `/api/v1/metrics` | 30 | 1.832 | 1.961 |

DB COUNT gồm vòng đời Session: mean0.170ms/P950.210ms.
WS heartbeat RTT mean51.533ms/P9564.023ms, bao gồm sender interval50ms của profile đo.
Không gọi đây là latency một chiều hoặc latency truyền suy luận; cấu hình mặc định ứng dụng là500ms.

## Hai chu kỳ AI thật
Đơn vị ms; mỗi chu kỳ xử lý một frame trước yêu cầu dừng, không phải chạy toàn video đo throughput.

| Chu kỳ | POST start | Start→ready | POST stop | Stop→completed | Worker/packet | Pipeline AI | Backend ingest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 58.148 | 1937.831 | 3.899 | 62.478 | 3583.800 | 3580.314 | 2.041 |
| 2 | 59.918 | 285.176 | 3.820 | 49.294 | 140.439 | 139.082 | 2.050 |

Queue wait lần lượt0.167 và0.391ms. Lượt1 gồm import/lazy warmup native model; không so với warm inference Phase1.
Ready chỉ nói model đã mở, chưa bảo đảm lượt inference đầu đã warmup.
Pipeline AI là tổng stage AI trả về; worker/packet đo quanh next(generator), có đọc nguồn/xử lý;
Backend ingest đo chuẩn hóa và SQL flush, chưa gồm commit cuối transaction. Không cộng nhầm các số chồng nhau.
Không có số Frontend end-to-end, one-way WS hay độ chính xác mô hình.

## Giải phóng tài nguyên
Mock8 chu kỳ: adapter tạo8/đóng8, worker_alive=false, active_session=null, WSclients0, server_stopped=true.
Thật2 chu kỳ: worker_alive=false, active_session=null, WSclients0, server_stopped=true.
Queue capacity8; max quan sát1 ở cả hai profile, chưa phải kiểm tải nặng.
RSS mock69.625→83.352MiB; thật69.871→711.203MiB sau nạp Torch/MediaPipe.
RSS tăng bao gồm cache/runtime; hai chu kỳ không đủ kết luận không rò bộ nhớ. Cần soak test dài nếu mở rộng.
Native call treo vẫn là giới hạn cooperative stop; không giả lập số về khả năng cưỡng bức hủy.
[[PHASE_2_RESULTS]], [[Worker_Thread]], [[Latency]], [[FPS]].
