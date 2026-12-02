---
title: "Đánh giá Object Detection Phase 5"
type: phase-report
status: blocked
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Đánh giá Object Detection Phase 5

**BLOCKED đánh giá chất lượng thực tế**: chưa có dataset có bbox ground truth/ảnh âm đã kiểm nhãn.
ModelYOLO26n chính thức đã chạy smoke thật trên CGI; benchmarkCPU/CUDA/FP16 không đo chất lượng.
Không xuất PR/F1/mAP giả, không gọi confidence0.8 là accuracy80%.

Đã triển khai Boxnormalized validation, IoU, matching1:1, TP/FP/FN, PRF@IoU.5, AP101/mAP.5:.95,
perclass khôngGT→APnull; test biết trước kiểm duplicateFP, missingFN, rankingAP và IoUthreshold.
Các số trong test_research.py là oracle tổng hợp, không kết quả model. ProtocolAP101_box_no_crowd_v1
không có crowd/area và dùng max100/image/class, không so trực tiếp bảng COCOeval đầy đủ.
Điều kiện mở khóa: dataset đúng quyền + nhãn đầy đủ/version/split độc lập, dự đoán test model và protocol khóa.
[[IoU_and_mAP]], [[DATASET_CARD]], [[EXPERIMENT_PROTOCOL]].
