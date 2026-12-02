---
title: "Báo cáo profiling FPS Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Báo cáo profiling FPS Phase 5

Phạm vi xác minh: CGI local trên CPU/CUDA, BackendTCP/SQLite thật và tương thích Frontend.
Không xác minh nguyên nhân FPS thấp của DroidCam vì capture thất bại. Client có hình không chứng minh OpenCV mở được.

| Thành phần | Định nghĩa / bằng chứng |
| --- | --- |
| read_ms | OpenCV decode/read và resize; không biết sensor/phone latency |
| preprocess_ms | numpy contiguous trước engine; YOLOpreprocess tách trong yolo_* |
| detection_ms | Toàn detector, chứa yolo_preprocess/inference/postprocess; không cộng lặp |
| pose_ms | MediaPipe Pose CPU đồng bộ |
| postprocess_ms | TemporalAnalyzer thống kê cảnh |
| visualization_ms | Vẽ overlay nếu bật |
| monitor_ms | Tính rolling FPS/summary overhead, ngoài total_ms |
| jpeg_encode_ms | Encode JPEG ở adapter, ngoài engine total_ms |
| frame_age_ms | Từ read/resize hoàn tất đến lúc bắt đầu process, không từ sensor đến render |
| workerProcessingMs | Worker đọc/pipeline/encode gói |
| queueWaitMs/backendProcessingMs | Queue producer→consumer / ingest không gồm commit cuối |
| WS heartbeat RTT | Ping→heartbeat, gồm backlog/rate limit, không latency một chiều |
| Display FPS / render / E2E | Chưa có instrument browser/sensor; NOT MEASURED |


Chứng cứ bottleneck trong phạm vi CGI: combinedGPUFP32 A/B tối ưu trung bình13.74wallFPS,
pipeline72.66ms, YOLO-only44.66FPS/22.38ms; Pose CPU thêm chi phí và không chuyển sang CUDA.
Không suy ra Pose là nguyên nhân duy nhất: khác tải/cấu hình tương tác, per-stage raw mới là nguồn kiểm tra.
Backend ingest3chu kỳ~0.94..1.99ms trung bình, query count~0.204ms; chưa thấy bằng chứng DB là nút thắt chính ở tải thử này.
Chu kỳ đầu cold pipeline691.21ms, chu kỳ sau109.69 và81.04ms; startup/initialization ảnh hưởng mạnh các run rất ngắn.
GPU util thấp là mẫu toàn thiết bị, không chứng minh lỗi CUDA (runtime đã kiểm cuda:0).

WS interval500ms là rate cap2message/s/client, không cam kết2frame/s. Frontend MonitoringPage xử lý frame.available
để fetch JPEG; timer1500ms cập nhật thông tin phiên, không phải vòng JPEG cố định. Vì vậy chưa quy FPS hiển thị thấp cho timer đó.
MJPEG riêng cappreview10FPS, image metadata channels khác nhau; không tăng cap hoặc queue vô hạn.

DroidCam DirectShow: 2 lần OSError, mỗi lần ~0.125 s, records=[], không ảnh lưu, capture_released=true.
Không thử lặp khi không có thay đổi kỹ thuật. 480/720/1080, USB/WiFi/MSMF đều NOT TESTED.
Khắc phục cấu hình cũ .env=true vẫn giữ, nhưng lỗi nativeopen hiện tại không phải thông báo server flag=false.
Người vận hành cần xác minh driver/backend và quyền truy cập của tiến trình; không đổi Windows policy, không đoán camera0.

CPU percent có thể>100% do đa luồng; GPU/VRAM toàn thiết bị. Trong 42 lượt, RSS max 1796.27MiB,
CPU mean 101.03%, GPU mean 6.97%/max26%,VRAM max 542.91MiB. Không gọi RSS sau > trước là leak nếu chưa thử lâu.
Chi tiết raw trong evidence/phase5/phase5-ab-profile.json và phase5-full-backend.json.
[[Performance_Profiling]], [[PERFORMANCE_OPTIMIZATION_RESULTS]], [[STABILITY_TEST_REPORT]].
