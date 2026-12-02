---
title: "Benchmark thực tế Phase 1"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Benchmark thực tế Phase 1

## Môi trường và protocol thực tế
Ngày2026-12-01 Asia/Bangkok. Windows-10-10.0.26200-SP0; Python3.11.9.
CPU Intel Core i7-14650HX, 24 luồng logic; RAM khoảng15.73GiB. GPU NVIDIA GeForce RTX 5060 Laptop GPU,
driver610.62, CUDA runtime12.8. Thư viện: torch 2.7.1+cu128, torchvision 0.22.1+cu128, ultralytics 8.4.223, mediapipe 0.10.31, opencv-python 4.11.0.86, numpy 2.2.6.

Clip **tổng hợp** MJPG24frame,640x640,12FPS từ một ảnh CGI người, dịch ngang nhỏ; không phải video phòng thi thật.
10 scenario; mỗi scenario nạp model riêng, **3 frame warm-up**, **20 frame đo**, confidence0.25,
num_poses4, pose IMAGE mode CPU, overlay tắt. Không chạy demo/test suy luận khác đồng thời ở lượt đo cuối.
Lượt thăm dò trước có demo đồng thời nên không dùng làm số liệu chính.
Đây là một lượt ngắn trên máy đang sử dụng, chưa kiểm soát power/thermal và ứng dụng hệ thống;
không tuyên bố khác biệt nhỏ giữa cấu hình là có ý nghĩa thống kê.

Latency gồm đọc/decode/resize và xử lý; không gồm nạp model, warm-up, GUI, ghi JSON hay chờ phím.
YOLO CUDA có synchronize. Processing FPS=1000*N/sum(total_ms), khác FPS nguồn12 và wall_fps.
Wall FPS bao gồm overhead vòng lặp/monitor; dữ liệu đầy đủ trong [JSON số đo](PHASE_1_BENCHMARK_RAW.json).

## Số đo tổng hợp
| Mode | YOLO device | Size | Frame đo | FPS xử lý | Mean ms | p50 ms | p95 ms | Wall FPS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| yolo | cpu | 320 | 20 | 10.53 | 94.96 | 95.52 | 110.27 | 10.45 |
| yolo | cpu | 640 | 20 | 5.72 | 174.78 | 177.10 | 206.37 | 5.70 |
| yolo | 0 | 320 | 20 | 47.90 | 20.88 | 20.89 | 21.92 | 46.33 |
| yolo | 0 | 640 | 20 | 48.94 | 20.43 | 19.60 | 26.54 | 46.83 |
| pose | — (pose CPU) | 320 | 20 | 20.82 | 48.03 | 44.79 | 63.63 | 20.55 |
| pose | — (pose CPU) | 640 | 20 | 21.15 | 47.29 | 45.01 | 59.55 | 20.83 |
| combined | cpu | 320 | 20 | 7.33 | 136.40 | 134.14 | 166.14 | 7.29 |
| combined | cpu | 640 | 20 | 5.66 | 176.82 | 165.84 | 264.09 | 5.63 |
| combined | 0 | 320 | 20 | 16.33 | 61.22 | 62.57 | 63.43 | 16.15 |
| combined | 0 | 640 | 20 | 14.85 | 67.34 | 63.94 | 77.10 | 14.68 |

## Thời gian trung bình từng bước (ms)
Các yolo_* là thời gian con trong detection_ms, không cộng lại vào tổng.

| Mode/device/size | Đọc | Preprocess | Detection wrapper | YOLO inference | Pose | Temporal | Overlay |
| --- | --- | --- | --- | --- | --- | --- | --- |
| yolo/cpu/320 | 1.91 | 0.001 | 93.00 | 90.04 | 0.00 | 0.037 | 0.001 |
| yolo/cpu/640 | 1.80 | 0.001 | 172.93 | 167.78 | 0.00 | 0.038 | 0.001 |
| yolo/0/320 | 1.99 | 0.001 | 18.85 | 15.66 | 0.00 | 0.032 | 0.000 |
| yolo/0/640 | 1.71 | 0.001 | 18.70 | 15.00 | 0.00 | 0.027 | 0.000 |
| pose/cpu/320 | 2.06 | 0.001 | 0.00 | 0.00 | 45.93 | 0.032 | 0.001 |
| pose/cpu/640 | 1.75 | 0.001 | 0.00 | 0.00 | 45.50 | 0.036 | 0.001 |
| combined/cpu/320 | 1.95 | 0.001 | 88.62 | 85.63 | 45.78 | 0.041 | 0.001 |
| combined/cpu/640 | 1.76 | 0.001 | 131.35 | 126.76 | 43.65 | 0.044 | 0.001 |
| combined/0/320 | 2.15 | 0.001 | 18.70 | 15.14 | 40.32 | 0.043 | 0.001 |
| combined/0/640 | 1.75 | 0.001 | 19.27 | 14.89 | 46.27 | 0.044 | 0.001 |

## Tài nguyên chụp cuối scenario
CPU là %process, có thể >100 khi dùng nhiều lõi; RAM là RSS process. VRAM là allocated/reserved của PyTorch, không phải tổng VRAM cả hệ thống. Các scenario cùng process có thể giữ cache; không so RAM như môi trường khởi động sạch.

| Mode/device/size | CPU process % | RAM MiB | Torch allocated VRAM MiB | Torch reserved VRAM MiB |
| --- | --- | --- | --- | --- |
| yolo/cpu/320 | 97.6 | 590.4 | 0.0 | 0.0 |
| yolo/cpu/640 | 120.1 | 645.5 | 0.0 | 0.0 |
| yolo/0/320 | 92.8 | 1456.1 | 41.2 | 68.0 |
| yolo/0/640 | 93.0 | 1456.9 | 41.3 | 88.0 |
| pose/cpu/320 | 96.7 | 1486.4 | 0.0 | 0.0 |
| pose/cpu/640 | 98.3 | 1489.0 | 0.0 | 0.0 |
| combined/cpu/320 | 97.2 | 1505.8 | 0.0 | 0.0 |
| combined/cpu/640 | 162.7 | 1760.6 | 0.0 | 0.0 |
| combined/0/320 | 100.0 | 1759.4 | 41.2 | 88.0 |
| combined/0/640 | 92.0 | 1703.2 | 50.4 | 96.0 |

Không đo GPU utilization theo thời gian hoặc GPU pose. Tất cả scenario detection có đầu ra dương;
tất cả scenario pose có landmark dương trên fixture. Điều này không là đánh giá chất lượng nhiều người.

## Accuracy chưa đo và kế hoạch
Không có dataset gán nhãn phù hợp nên **chưa tính precision, recall, F1, AP hoặc mAP**.
P=TP/(TP+FP), R=TP/(TP+FN), F1=2PR/(P+R); IoU=giao/hợp; AP theo đường PR,
mAP là trung bình AP theo protocol được công bố. Không dùng confidence thay metric hoặc xác suất gian lận.
Khi có nhãn: xác nhận quyền dùng, split theo phiên/người diễn, chọn ngưỡng trên validation,
ghép một-một theo lớp/IoU, công bố IoU thresholds, mẫu số0, macro/micro và tập test độc lập.
Thử thêm vật nhỏ, che khuất, góc máy, nhiều người, video VFR và lặp đo nhiều lần có kiểm soát.

Xem [[Model_Evaluation]], [[PHASE_1_RESULTS]], [[PHASE_1_DECISIONS]], [[EVALUATION]].
