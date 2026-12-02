---
title: "Baseline và kiểm tra Phase 4"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Baseline và kiểm tra Phase 4

Ngày đo 2026-12-02, nhánh phase-5/ai-performance-research, HEADdcb4f7e, baseline269filedirty được snapshot hash, không reset/merge.
Phase 4 Backend0.4 có mã/kiểm thử/handoff; Frontend thật tại checkout D:/AI-EXAM branchfeature/frontend,
HEAD4f55053 với sửa đổi chưa commit, tài liệu Antigravity READY_FOR_QA. Đọc types/services/live tests trực tiếp.
Thiếu review/final handoff/checklist; không coi các Phase đã nghiệm thu hoàn toàn.

Lệnh `$env:AI_ENGINE_REAL_MODELS='1'; $env:BACKEND_REAL_AI='1'; python -X utf8 -m pytest -q` trước sửa:
**135 PASS,0 FAIL,0 SKIP,36.95s**,1 cảnh báo StarletteHTTPX. Sau thay đổi đầu154PASS27.38s;
cuối157PASS21.36s. Không so thời gian toàn bộ pytest để kết luận tối ưu model.

Lệnh baseline `python -m ai_engine.benchmark --source .tools/fixtures/synthetic_person.avi --frames 20 --warmup 3 --sizes 320 640 --devices cpu 0 --output <moi.json>`.
10scenarios,20 frame/scenario,CGI 24 frame,không camera. So với lần after chạy khác tải máy:

| Chế độ/YOLO device/size | FPS trước | FPS đo sau | ms trước | ms đo sau |
| --- | ---: | ---: | ---: | ---: |
| yolo/cpu/320 | 40.62 | 17.88 | 24.19 | 55.83 |
| yolo/cpu/640 | 26.93 | 8.63 | 36.64 | 115.62 |
| yolo/0/320 | 67.57 | 44.18 | 14.40 | 22.53 |
| yolo/0/640 | 60.68 | 40.51 | 16.01 | 24.50 |
| pose/None/320 | 49.96 | 19.59 | 19.63 | 50.89 |
| pose/None/640 | 48.67 | 20.77 | 20.06 | 47.90 |
| combined/cpu/320 | 24.63 | 10.08 | 40.16 | 99.05 |
| combined/cpu/640 | 18.11 | 6.14 | 54.70 | 162.62 |
| combined/0/320 | 28.08 | 14.72 | 35.16 | 67.81 |
| combined/0/640 | 26.57 | 13.72 | 37.11 | 72.71 |


Lần after có phép thử khác chạy đồng thời và DroidCam Client đã mở; kết quả giảm mạnh nhiều cấu hình.
Đây là cặp không tương đương điều kiện; không quy chênh lệch này cho code, không loại bỏ bằng chứng bất lợi.
A/B đảo thứ tự trong cùng process tại [[PERFORMANCE_OPTIMIZATION_RESULTS]] dùng cho đánh giá thận trọng hơn.
JSON gốc: `07_Testing/evidence/phase5/phase5-before.json`, `phase5-after.json`.
Camera thử2lần mở thất bại, không có baseline camera; [[FPS_PROFILING_REPORT]].
