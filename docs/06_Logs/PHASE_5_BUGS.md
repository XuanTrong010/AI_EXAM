---
title: "Vấn đề Phase 5"
type: phase-report
status: partial
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Vấn đề Phase 5

| ID | Mức / trạng thái | Bằng chứng / bước tiếp |
| --- | --- | --- |
| P5-CAM-01 | High / OPEN, chặn nghiệm thu camera | DirectShowOSError2lần, không nhận frame; xácminh driver/backendđúngthiết bị trước lần thử có chủ động tiếp |
| P5-DATA-01 | Blocker nghiên cứu / OPEN | Chưa dataset nhãn; chuẩn bị quyền/nhãn/groups/splits trước training/eval |
| P5-REVIEW-01 | OPEN | Thiếu reviewPhase 4/finalhandoff/checklist và reviewClaude; cần người nhận kiểm bằng chứng |
| P5-GRAPH-01 | Tooling / OPEN | graphifyquery/update lỗi uvtrampoline; graph NOT_UPDATED |
| P5-NATIVE-01 | Limitation / NOT_TESTED | Capture driverreadblocking có thể vượtjoin15s; defaultlatestfalse, chưa chứng minh giải phóng camera thật |
| P5-PERF-01 | OPEN | A/Bdaođộng, PoseCPUregression~3.7%; không cam kết cải thiện tổng quát |
| P5-WARM-01 | FIXED/TESTED | Warmupfail đóngmodel và reset_resources, test mới157PASSfullsuite |
| P5-WARN-01 | Low / OPEN | StarletteHTTPXdeprecation; không đổi dependency đang hoạt động |

- DroidCam Client có hình theo người dùng, nhưng hai lần mở thiết bị đã chọn qua OpenCV DirectShow đều OSError/C++ exception, không nhận frame. Đã đóng nguồn, không tự retry/reconnect.
- 480p/720p/1080p, MSMF, USB so với Wi-Fi và FPS camera thật: NOT TESTED. Không đoán index để mở camera khác.
- Chưa có dataset gán nhãn theo xác nhận người dùng: huấn luyện LSTM/GRU, Precision/Recall/F1/mAP thực tế và accuracy hành động BLOCKED; không có checkpoint huấn luyện.
- Đo ngắn trên CGI, tải máy không được kiểm soát hoàn toàn; chưa chứng minh cải thiện FPS ở cảnh thật, độ chính xác hoặc ổn định dài hạn.
- FPS hiển thị, render delay và sensor-to-display end-to-end: NOT MEASURED. Playwright chỉ xác minh chức năng.
- Chưa thấy PHASE_4_REVIEW, PHASE_4_FINAL_HANDOFF, PHASE_5_CHECKLIST hoặc review Claude độc lập. Graphify lỗi môi trường uv trampoline; graph NOT_UPDATED.
- liveLatest mặc định false; thread native không bảo đảm ngắt được nếu driver treo. Join timeout báo lỗi, không xác nhận release giả; chưa nghiệm thu trên DroidCam.

[[STABILITY_TEST_REPORT]], [[FPS_PROFILING_REPORT]].
