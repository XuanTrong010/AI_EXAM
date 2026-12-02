---
title: "Báo cáo tổng hợp Phase 5"
type: phase-report
status: partial
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Báo cáo tổng hợp Phase 5

## 1. Tổng quan công việc

Đã triển khai profiling, tối ưu chi phí xử lý, cấu hình hiệu năng và module nghiên cứu offline trên nhánh `phase-5/ai-performance-research`.
Trạng thái toàn Phase 5: **PARTIAL / NOT_READY_FOR_FRONTEND_INTEGRATION**. Phần mã nguồn đã được kiểm thử;
camera thật và thực nghiệm mô hình trên dữ liệu gán nhãn còn thiếu bằng chứng nghiệm thu.

## 2. Trạng thái Phase 4

Backend, AI Engine và preview có mã nguồn và tài liệu bàn giao. Bộ hồi quy trước sửa đạt 135 PASS.
Frontend thực tại checkout `D:/AI-EXAM` có sửa đổi chưa commit; đã đọc types/services và chạy lại bốn bài E2E đạt PASS với Backend 0.5.0.
Chưa thấy review độc lập, final handoff Phase 4 hoặc checklist Phase 5; không suy ra các phần này đã được nghiệm thu.

## 3. Cấu hình phần cứng và thư viện

Windows build 26200 x64; Python 3.11.9; CPU Intel Core i7-14650HX (CIM), 24 luồng logic; RAM 15.73 GiB.
GPU NVIDIA GeForce RTX 5060 Laptop GPU, CUDA runtime 12.8. Đã xác minh predictor chạy `cuda:0` và precision thực tế.
Torch 2.7.1+cu128, torchvision 0.22.1+cu128, Ultralytics 8.4.223, MediaPipe 0.10.31, OpenCV 4.11.0.86,
NumPy 2.2.6, FastAPI 0.165.0, SQLAlchemy 2.0.58. Giữ nguyên các dependency AI đang hoạt động.
Nguồn số liệu: `07_Testing/evidence/phase5/phase5-system.json`.

## 4. Nguyên nhân FPS thấp trong phạm vi kiểm chứng

Trong phép đo CGI, pipeline kết hợp chịu thêm chi phí Pose chạy CPU; cold initialization làm các chu kỳ đầu chậm rõ rệt.
Monitor tính percentile mỗi frame và chuyển từng box từ GPU có chi phí có thể giảm.
Query database và ingest chỉ tốn vài ms ở tải thử, chưa có bằng chứng chúng là nút thắt chính.
Chưa xác định được nguyên nhân FPS DroidCam thấp: hai lần OpenCV DirectShow mở nguồn đều thất bại trước khi có frame.
Timer 1500 ms của Frontend cập nhật metadata phiên; không đủ căn cứ gọi nó là giới hạn FPS ảnh.
[[FPS_PROFILING_REPORT]].

## 5. Các phương pháp tối ưu

Giảm monitor xuống phép tính rolling O(1), chuyển tensor kết quả YOLO theo lô, thêm tùy chọn warmup và FP16.
Thêm latest capture queue tối đa một frame cho camera, có đếm frame bị bỏ; file offline vẫn đọc tuần tự.
Thêm cấu hình kích thước/FPS/buffer camera được yêu cầu và chất lượng JPEG; giữ giới hạn nguồn, queue và quyền riêng tư.
FP32, sequential capture và preview tắt vẫn là mặc định. [[OPTIMIZED_AI_ARCHITECTURE]].

## 6. FPS trước và sau

A/B cùng process, đảo thứ tự theo repeat, 20 frame đo và 3 frame warmup mỗi lượt; ba repeat cho mỗi cấu hình.
Tổng 42 lượt, 840 frame đo. Reference bật lại đường full monitor/per-box transfer, không phải checkout nguyên byte của Phase 4.

| Cấu hình, input320 | Reference FPS ± SD | Tối ưu FPS ± SD | Pipeline ms trước → sau |
| --- | ---: | ---: | ---: |
| Capture CPU | 598.47 ± 31.96 | 693.67 ± 2.82 | 1.39 → 1.39 |
| YOLO CPU FP32 | 12.16 ± 2.03 | 12.79 ± 3.96 | 83.12 → 82.58 |
| Pose CPU | 20.03 ± 0.78 | 19.29 ± 0.60 | 49.30 → 51.74 |
| Combined CPU FP32 | 18.13 ± 9.89 | 23.78 ± 0.48 | 76.64 → 41.97 |
| YOLO GPU FP32 | 43.91 ± 3.06 | 44.66 ± 3.53 | 22.13 → 22.38 |
| Combined GPU FP32 | 13.59 ± 0.12 | 13.74 ± 0.06 | 72.78 → 72.66 |
| YOLO GPU FP16 | 39.20 ± 1.25 | 39.63 ± 3.04 | 24.73 → 25.20 |

Kết quả không cải thiện đồng đều; Pose CPU giảm nhẹ và Combined CPU có độ dao động lớn ở reference.
FP16 không nhanh hơn FP32 trong lần đo này. Chưa kiểm soát toàn bộ tải máy, không cam kết mức tăng tổng quát.
Cặp baseline/after chạy khác tải, có kết quả giảm mạnh, vẫn được giữ trong [[PHASE_5_BASELINE_RESULTS]].

## 7. Latency trước và sau

Cột pipeline là trung bình thời gian trong ba lượt, không phải nghịch đảo của trung bình wall FPS.
`total_ms` không gồm monitor, JPEG hoặc Backend; các thời gian con YOLO nằm trong detection, tránh cộng trùng.
Benchmark TCP riêng: query count trung bình 0.204 ms; JPEG RTT 3.055 ms; heartbeat WS RTT 1570.751 ms gồm backlog và rate limit.
`frame_age_ms` tính từ lúc read/resize hoàn tất tới lúc bắt đầu xử lý; chưa đo sensor-to-display hoặc render latency.
[[PHASE_5_BACKEND_RESULTS]].

## 8. Kết quả Object Detection

YOLO thật đã chạy smoke CGI trên CPU, CUDA và FP16. Đã kiểm công thức IoU, matching, TP/FP/FN, PR/F1 và AP101 bằng đáp án biết trước.
Precision/Recall/F1/mAP của mô hình trên dataset thực tế **BLOCKED** vì chưa có ground truth.
Confidence không được trình bày thành độ chính xác. [[OBJECT_DETECTION_EVALUATION]].

## 9. Phương pháp Action Recognition

Module `research/` độc lập với worker giám sát. Prototype chuẩn hóa sáu khớp vai/cổ tay/hông và dùng luật trên chuỗi để trả
`raising_hand` hoặc `unknown`. Đây là prototype hình học chưa huấn luyện hoặc kiểm chứng trên người thật.
Đã so sánh thiết kế luật từng frame, luật chuỗi pose, pose classifier, LSTM và GRU trong protocol; chưa xếp hạng phương pháp bằng kết quả giả.
[[ACTION_RECOGNITION_RESEARCH]].

## 10. Dataset thực tế

Nguồn benchmark là một video CGI 24 frame, 640×640, metadata 12 FPS, không có nhãn verified.
Người dùng xác nhận chưa có dataset gán nhãn; số mẫu có nhãn dùng train/evaluation thực tế bằng 0.
Hai lần thử camera không nhận frame và không lưu media. Chưa có split theo người/phiên đủ để đánh giá mô hình.
[[DATASET_CARD]].

## 11. Kết quả huấn luyện

**BLOCKED**. Không thực hiện fit classifier, LSTM hoặc GRU; không tạo checkpoint, epoch, loss hay validation accuracy.
Điều kiện mở khóa là dataset có quyền sử dụng, nhãn, phiên bản và các group/split độc lập được kiểm tra.

## 12. Kết quả đánh giá mô hình

Đánh giá chất lượng thực tế **BLOCKED**. Unit test với số liệu tổng hợp xác nhận công thức, không xác nhận chất lượng model.
CLI đã kiểm cả validate, evaluate-actions và evaluate-detection bằng fixture số học có đáp án biết trước.
Validator kiểm checksum file thực và nội dung trùng giữa split; protocol vẫn cần người phụ trách kiểm quyền và chất lượng nhãn.
[[EXPERIMENT_PROTOCOL]], [[ACTION_RECOGNITION_EVALUATION]].

## 13. Kết quả kiểm thử

Pytest cuối: **157 PASS, 0 FAIL, 0 SKIP, 21.36 giây**, có một cảnh báo Starlette về HTTPX deprecated.
Baseline: 135 PASS, 36.95 giây. Phần lớn test dùng mock/tổng hợp; smoke model thật được bật bằng biến opt-in riêng.
Playwright: **4 PASS, 9.8 giây**, gồm hai bài Phase 3 dùng mock và hai bài Phase 4 với Backend thật.
`pip check` PASS; sáu API mới và hai định dạng export đã kiểm qua TCP với database tạm.
Camera: hai lần native open FAIL, compatibility/benchmark NOT_TESTED. Graphify update FAIL do uv trampoline, graph NOT_UPDATED.
[[PHASE_5_BACKEND_RESULTS]].

## 14. Kết quả stability test

Metadata adapter giả: 30 chu kỳ trong 33.031 giây, mỗi chu kỳ kết nối/ngắt WebSocket hai lần.
Đã đóng đủ 30/30 adapter; worker dừng, active session null, client bằng 0, queue tối đa 2/8.
Ba chu kỳ AI thật riêng xử lý tổng 9 frame CGI, có JPEG/MJPEG và WS; sau đó worker/client đều được dọn, queue tối đa 1/8.
Các thử nghiệm ngắn này chưa chứng minh ổn định hàng giờ hoặc giải phóng camera native đang treo.
[[STABILITY_TEST_REPORT]].

## 15. Các file đã thay đổi

[[PHASE_5_FILE_MANIFEST]] liệt kê so với snapshot 269 file trước Phase 5, tránh gán công việc các phase cũ vào thay đổi mới.
Phạm vi: `ai_engine/`, `backend/app/`, `research/`, scripts, tests, README, OpenAPI và Obsidian.
Không sửa source Frontend hoặc nâng thư viện AI; không commit, push, merge hoặc thay đổi cấu hình Windows.

## 16. Các API đã bổ sung

Sáu GET: `/api/v1/performance/profiles`, `/api/v1/system`, `/api/v1/research/status`,
`/api/v1/experiments`, `/api/v1/experiments/{identifier}` và `/api/v1/experiments/{identifier}/export`.
ProcessingSettings/SettingsPatch thêm precision, warmup, latest capture, camera properties và JPEG quality với default tương thích.
Không có endpoint huấn luyện hoặc đưa phân loại hành động cá nhân vào phiên giám sát.
[[PHASE_5_API_COMPATIBILITY]], snapshot `backend/openapi.json`.

## 17. Các hạn chế

- DroidCam Client có hình nhưng OpenCV DirectShow chưa mở được; chưa có số FPS camera thật hoặc benchmark độ phân giải/USB/Wi-Fi/MSMF.
- Chưa có dataset gán nhãn, training, evaluation hoặc checkpoint hành động được kiểm chứng.
- A/B ngắn, tải ngoài process chưa kiểm soát; có regression và chưa có kết luận về ảnh hưởng accuracy.
- Chưa đo FPS hiển thị, render latency hoặc sensor-to-display end-to-end.
- Capture thread có thể không ngắt được nếu native read bị treo; timeout báo lỗi, không xác nhận release giả. liveLatest mặc định false.
- Thiếu review độc lập Phase 4/5; Graphify chưa cập nhật được do lỗi môi trường.

## 18. Tài liệu bàn giao Antigravity

[[PHASE_5_CODEX_HANDOFF]] chứa lệnh chạy, schema, đơn vị metric, profile, kết quả có thể hiển thị và trạng thái blocked/empty.
UI mới cho profile/system/experiments chưa được triển khai trong nhiệm vụ Codex; chưa có xác nhận owner nhận hoặc chấp thuận bàn giao.

## 19. Trạng thái hoàn thành

**PARTIAL / NOT_READY_FOR_FRONTEND_INTEGRATION cho toàn Phase 5.** Phần triển khai và tự kiểm thử đã có bằng chứng;
camera thật, dataset và các thực nghiệm bắt buộc còn BLOCKED/NOT_TESTED.
Cần review độc lập và bổ sung bằng chứng trước khi đánh dấu READY. Không tự chuyển Phase 6.
[[PHASE_5_PROGRESS]], [[PHASE_5_TASKS]], [[PHASE_5_BUGS]].
