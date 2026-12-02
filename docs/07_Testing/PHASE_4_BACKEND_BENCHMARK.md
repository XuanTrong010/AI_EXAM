---
title: "Benchmark tích hợp Backend Phase4"
type: phase-4
status: verified
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Benchmark tích hợp Backend Phase4

## Điều kiện và tái lập
IntelCorei7-14650HX16nhân/24luồng, RAM16890322944byte (~15.73GiB), RTX5060LaptopGPU,
VRAM8546484224byte (~7.96GiB), Windowsbuild26200; platform Python báo Windows-10-10.0.26200-SP0,
không dùng chuỗi này để suy ra phiên bản marketing Windows. Python3.11.9/torch2.7.1+cu128/OpenCV4.11.0.
Nguồn AVI CGI640×640,12FPS,24frame; mỗi chu kỳ dừng sau3frame đã lưu; không xử lý toàn video để đo throughput.
Combined YOLO26n+PoseLite, input320, preview bật/JPEG75/max960px/10FPS, WS500ms/message.
Uvicorn/HTTPX/websockets TCPloopback thật; SQLite TemporaryDirectory; không Frontend hoặc camera.

```powershell
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_phase4.py --source .tools/fixtures/synthetic_person.avi --cycles 3 --output .tools/phase4-cpu-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_phase4.py --source .tools/fixtures/synthetic_person.avi --cycles 2 --device gpu --output .tools/phase4-gpu-new.json
```
Raw chốt trong `PHASE_4_BENCHMARK_RAW.json` gồm CPU3/GPU2 và một TCPsmokeCPU sau sửa race cuối.
Không dùng profile metadata_mock Phase2 làm số đo model thật ở Phase4.

## API round trip TCP, profile CPU
Mỗi API3warmup+30lượt đo tuần tự, đơn vịms.
| Endpoint | n | Mean | P95 |
| --- | --- | --- | --- |
| `/health` | 30 | 1.155 | 1.377 |
| `/api/v1/sessions` | 30 | 1.854 | 2.060 |
| `/api/v1/dashboard/summary` | 30 | 3.315 | 3.564 |
| `/api/v1/cameras` | 30 | 3.731 | 4.081 |

DB COUNT gồm Session mean0.207ms.
JPEG RTT mean4.492ms,3mẫu, JPEG khoảng32KiB/640×640.
WS heartbeat RTT CPU mean1561.770ms và GPU mean1216.379ms;
đã có thông điệp trạng thái/metrics chờ trước ping và rate500ms, **không phải one-way network latency**.

## Từng chu kỳ model thật
| Profile/lượt | Frames | Pipeline ms | Inference ms | Worker ms | Backend ingest ms | FPS xử lý TB | Start→ready ms | Stop→completed ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CPU/1 | 3 | 580.113 | 79.996 | 583.115 | 1.208 | 1.183 | 1934.381 | 62.921 |
| CPU/2 | 3 | 77.583 | 45.729 | 78.747 | 1.919 | 10.379 | 189.114 | 61.623 |
| CPU/3 | 3 | 76.171 | 47.267 | 77.596 | 1.280 | 10.580 | 186.152 | 47.996 |
| GPU/1 | 3 | 1367.818 | 77.473 | 1371.410 | 3.314 | 0.494 | 516.643 | 95.068 |
| GPU/2 | 3 | 239.344 | 79.883 | 241.980 | 1.803 | 3.076 | 374.613 | 129.317 |

Pipeline gồm capture/stages/overlay; worker gồm next(generator) và JPEG encode; inference là YOLO+Pose theo adapter.
Backend ingest gồm chuẩn hóa/flush, chưa gồm commit cuối. API/WS/queuewait là số đo riêng, không cộng các khoảng chồng nhau.
Lượt đầu có lazy warmup/import/driver; ready chưa có nghĩa firstframe đãwarm. MediaPipe luônCPU kể cả profileGPU.
Đây là lượt ngắn và có chờ/control/monitoring; GPU profile quan sát chậm hơn không chứng minh GPU luôn chậm hơn CPU.
Không thay đổi thư viện hay tối ưu Phase5 để làm số đẹp. Không có latency camera/browserE2E/accuracy.

## Tài nguyên và cleanup
Sampler200ms toàn profile gồm khởi tạo/API/chờWS/dừng; CPU process có thể>100% vì nhiều core;
GPU là tải toàn thiết bị (có thể có ứng dụng khác), không riêngYOLO. Giá trị mean/max:

| Profile | Số mẫu | CPU process% | RSS MiB | GPU device% |
| --- | --- | --- | --- | --- |
| CPU | 50 | 60.10/254.00 | 641.99/822.90 | 10.40/14.00 |
| GPU | 51 | 77.12/153.20 | 1034.57/1556.59 | 6.65/14.00 |

RSS trước/sau CPU111.01→750.00MiB,
GPU111.28→1479.50MiB; runtime/cache native chiếm thêm bộ nhớ, chưa có soak test chứng minh không leak.
Tất cả profile kết thúc worker_alive=false, active_session=null, metadata_clients=preview_clients=0, server_stopped=true.
TCPsmoke cuối sau sửa race cũng xác minh cleanup như vậy. Không dùng database người dùng hoặc mở camera.
[[PHASE_4_BACKEND_RESULTS]], [[Worker_Thread]], [[Video_Synchronization]], [[PHASE_4_BUGS]].
