---
title: "Giới hạn nghiên cứu Phase 5"
type: phase-report
status: blocked
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Giới hạn nghiên cứu Phase 5

- DroidCam Client có hình theo người dùng, nhưng hai lần mở thiết bị đã chọn qua OpenCV DirectShow đều OSError/C++ exception, không nhận frame. Đã đóng nguồn, không tự retry/reconnect.
- 480p/720p/1080p, MSMF, USB so với Wi-Fi và FPS camera thật: NOT TESTED. Không đoán index để mở camera khác.
- Chưa có dataset gán nhãn theo xác nhận người dùng: huấn luyện LSTM/GRU, Precision/Recall/F1/mAP thực tế và accuracy hành động BLOCKED; không có checkpoint huấn luyện.
- Đo ngắn trên CGI, tải máy không được kiểm soát hoàn toàn; chưa chứng minh cải thiện FPS ở cảnh thật, độ chính xác hoặc ổn định dài hạn.
- FPS hiển thị, render delay và sensor-to-display end-to-end: NOT MEASURED. Playwright chỉ xác minh chức năng.
- Chưa thấy PHASE_4_REVIEW, PHASE_4_FINAL_HANDOFF, PHASE_5_CHECKLIST hoặc review Claude độc lập. Graphify lỗi môi trường uv trampoline; graph NOT_UPDATED.
- liveLatest mặc định false; thread native không bảo đảm ngắt được nếu driver treo. Join timeout báo lỗi, không xác nhận release giả; chưa nghiệm thu trên DroidCam.

[[DATASET_CARD]], [[PHASE_5_BUGS]], [[FINAL_EXPERIMENT_RESULTS]].
