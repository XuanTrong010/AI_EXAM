---
title: "Kiến trúc thực nghiệm offline"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Kiến trúc thực nghiệm offline

research/dataset.py kiểm ID/group/hash trùng khác split, quyền và nhãn đầy đủ; validate_files(root) kiểm file tồn tại,
path traversal/symlink thoát root. group_split seed42 chia nhóm60/20/phần còn lại, tối thiểu3group;
tỷ lệ mẫu có thể lệch, không stratify tự động. group_id phải đại diện đơn vị độc lập (người/phiên/camera liên quan),
do người chuẩn bị đảm bảo; validator không suy ra danh tính hoặc near-duplicate hình ảnh.

research/metrics.py nhận nhãn thật/dự đoán đã cung cấp. Classification: confusion rows=true, per-classPRF,
accuracy, macro/weightedF1, unknownrate, N0→None. Detection: score-rank matching1:1, IoU .50:.05:.95,
AP101 nội suy, max100/image/class, không crowd/area. Protocol này không phải COCOeval đầy đủ.
Ảnh âm cần có sample_id dù truth rỗng. Không dùng confidence làm accuracy.

ExperimentRecord lưu UUID, timestampUTC, loại, status, dataKind, model/datasetversion, config allowlist,
hardware tổng hợp, seed, metric/count/confusion/limitations. Blocked không được có metric số giả.
File JSON riêng trong data-dir/experiments, tạo exclusive, không ghi đè, không video/landmark/định danh;
API chỉ đọc, UUID chống path traversal, giới hạn file2MiB và scan10000file; CSV escape formula ở tên metric.
Kho có14aggregate benchmark thật trên CGI và2record blocked từ lệnh register; máy mới trả [] nếu chưa đăng ký.
Không đưa toy test scores vào kho như kết quả mô hình.

CLI: `python -m research validate --input manifest.json --root <dataset-root> --output <file-moi.json>`;
`evaluate-actions` hoặc `evaluate-detection` dùng JSON theo schema ở [[EXPERIMENT_PROTOCOL]].
Không có upload hoặc training HTTP endpoint. Dữ liệu nội bộ offline vẫn cần quy trình quyền/ẩn danh do người vận hành quản lý.
[[DATASET_CARD]], [[PHASE_5_API_COMPATIBILITY]], [[Data_Leakage]].

Khi truyền dataset root, validator tính SHA-256 từng file thực, kiểm hash khai báo và từ chối nội dung trùng khác split kể cả chưa khai báo hash. Hash không phát hiện ảnh/video được crop hoặc re-encode.
