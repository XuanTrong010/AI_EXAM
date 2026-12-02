---
title: "Protocol thực nghiệm Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Protocol thực nghiệm Phase 5

## Benchmark
CGI giữ cùng file/model/size320/precision/frame20/warmup3; A/B reference (optimize_overhead=false) và optimized,
đảo thứ tự từng repeat,3 repeat/cấu hình,7cấu hình=42 run/840frame. File sequential, không liveLatest/frame dropping.
Reference khôi phục full monitor/per-box transfers; không phải checkout bất biến nguyên byte của Phase 4.
Đo wall FPS gồm decode và overhead loop; total_ms là pipeline không gồm monitor/JPEG/backend.
Lưu runtime CUDA/FP16, từng count/frameindex, mean/median/p95/max stage và resource200ms.
Không kiểm soát tải toàn hệ thống, không suy ra ý nghĩa thống kê từ3repeat. So sánh size640 ở baseline/after
là quan sát không kiểm soát; không dùng chúng kết luận tốc độ tối ưu.

## Dataset và đánh giá
Không random split frame cùng video; chia group bằng seed42, khóa test trước tối ưu.
Hash file khác split bị từ chối nếu khai báo; luôn chạy validate_files(root), kiểm duplicate gần giống và chất lượng nhãn thủ công.
Class distribution, confusion, unknown, che khuất/góc nhìn/ánh sáng cần báo theo dữ liệu thực tế khi có.
Fit normalization/classifier chỉ train; tune threshold/sequence length/hidden size bằng validation; chạy test một lần theo protocol đã khóa.
So sánh luật đơn frame, luật chuỗi pose, pose+classifier, LSTM (cell+hidden, nhiều tham số hơn), GRU (hidden/gates gọn hơn)
trên cùng split/seed/input; chưa có phép train nào được thực hiện. Không chọn phương pháp thắng khi chưa có số liệu.

## CLI input
`validate` nhận DatasetManifest trực tiếp; action/detection evaluator nhận object dưới đây.
Ví dụ chỉ mô tả schema, không là dataset hoặc kết quả thực tế:
```json
{"dataset":{"name":"consented-study","version":"v1","origin":"consented_rehearsal","license":"quyền nội bộ cần xác minh","permission_verified":true,"annotations_complete":true,"task":"action","samples":[{"sample_id":"test-clip-1","group_id":"group-test","file":"clips/clip1.mp4","label":"raising_hand","split":"test"}]},"labels":["raising_hand","unknown"],"predictions":{"test-clip-1":"unknown"}}
```
Chỉ sau có dataset thật mới thay dữ liệu mẫu và xác nhận manifest. Các split train/validation cần có cho training;
CLI evaluation tự nó chỉ yêu cầu test độc lập, không chứng nhận mô hình được fit đúng hoặc provenance.
Detection: task=detection, label=null ở samples; truth và predictions là list Box
{sample_id,label,xyxy:[x1,y1,x2,y2] normalized,score0..1}; labels là tập lớp đánh giá.
Ground truth đầy đủ cả ảnh âm do người chuẩn bị đảm bảo; các IDbox phải trong testIDs.
Classification output N0→metricnull; unknown là lớp/abstain trung lập, không dấu hiệu gian lận.
Detection AP101_box_no_crowd_v1 khác COCOeval đầy đủ; ghi đúng protocol khi so sánh.
`--output` luôn file mới; input tối đa50MiB. Không có API upload/training/checkpoint download.
[[EXPERIMENT_ARCHITECTURE]], [[Precision_Recall_F1]], [[IoU_and_mAP]].

Khi truyền dataset root, validator tính SHA-256 từng file thực, kiểm hash khai báo và từ chối nội dung trùng khác split kể cả chưa khai báo hash. Hash không phát hiện ảnh/video được crop hoặc re-encode.
