---
title: "Kiến trúc AI tối ưu Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Kiến trúc AI tối ưu Phase 5

**PARTIAL / NOT_READY_FOR_FRONTEND_INTEGRATION cho toàn Phase 5.** Phần mã nguồn và kiểm thử đã bàn giao; camera thật và thực nghiệm có nhãn chưa nghiệm thu.

Giữ Pipeline đồng bộ và một worker Backend; không thay mô hình YOLO/Pose. Không có microservice mới.
```mermaid
flowchart LR
  S[Nguồn đã chọn và đồng ý] --> C[VideoCapture]
  C --> L[Camera tùy chọn latest queue 1]
  C --> F[File tuần tự giữ frame]
  L --> P[AIPipeline YOLO và Pose]
  F --> P
  P --> T[Temporal thống kê cảnh]
  T --> W[Worker queue 8]
  P --> J[JPEG RAM có opt-in]
  W --> DB[(SQLite metadata)]
  W --> WS[WS queue 16 mỗi client]
  J --> HTTP[HTTP JPEG hoặc MJPEG]
```

Model nạp một lần mỗi phiên; warmup0..5 frame đen trong Backend, reset thống kê sau warmup.
Fast monitor chỉ giữ tổng rolling để tính FPS O(1); percentile/stage đầy đủ tính khi gọi summary.
YOLO chuyển cls/conf/xyxy theo tensor thay per-box GPU sync; reference variant giữ đường cũ cho A/B.
FP16 opt-in, chỉ GPU YOLO, bản Ultralytics8.4.223 dùng quantize=16; đã kiểm predictor CUDA/fp16 thật.
FP32 vẫn mặc định. Pose Lite CPU IMAGE num_poses4 không chuyển GPU hoặc VIDEO mode.

liveLatest chỉ dùng camera, max1 frame và drop-oldest, không reconnect; file vẫn tuần tự, frameStep là yêu cầu rõ ràng.
Các capture property là yêu cầu driver; VideoCapture.property_results ghi requested/accepted/actual nếu đã mở được.
Thread capture dừng theo event và join15s; nếu native read bị treo báo lỗi, chưa chứng minh release thiết bị.
Lỗi warmup đóng ExitStack và reset ownership để không giữ trạng thái model đã đóng.
Preview thay đổi JPEG quality50..95; width960, RAM TTL5s, max512KiB, client cap4 giữ nguyên.
Queue worker8/WS16/cap16, WS interval500ms, timeout2s giữ nguyên; không giảm bảo vệ hoặc bỏ DB/event.

- DroidCam Client có hình theo người dùng, nhưng hai lần mở thiết bị đã chọn qua OpenCV DirectShow đều OSError/C++ exception, không nhận frame. Đã đóng nguồn, không tự retry/reconnect.
- 480p/720p/1080p, MSMF, USB so với Wi-Fi và FPS camera thật: NOT TESTED. Không đoán index để mở camera khác.
- Chưa có dataset gán nhãn theo xác nhận người dùng: huấn luyện LSTM/GRU, Precision/Recall/F1/mAP thực tế và accuracy hành động BLOCKED; không có checkpoint huấn luyện.
- Đo ngắn trên CGI, tải máy không được kiểm soát hoàn toàn; chưa chứng minh cải thiện FPS ở cảnh thật, độ chính xác hoặc ổn định dài hạn.
- FPS hiển thị, render delay và sensor-to-display end-to-end: NOT MEASURED. Playwright chỉ xác minh chức năng.
- Chưa thấy PHASE_4_REVIEW, PHASE_4_FINAL_HANDOFF, PHASE_5_CHECKLIST hoặc review Claude độc lập. Graphify lỗi môi trường uv trampoline; graph NOT_UPDATED.
- liveLatest mặc định false; thread native không bảo đảm ngắt được nếu driver treo. Join timeout báo lỗi, không xác nhận release giả; chưa nghiệm thu trên DroidCam.

[[FPS_PROFILING_REPORT]], [[PERFORMANCE_OPTIMIZATION_RESULTS]], [[PHASE_5_API_COMPATIBILITY]], [[ACTION_RECOGNITION_RESEARCH]].
