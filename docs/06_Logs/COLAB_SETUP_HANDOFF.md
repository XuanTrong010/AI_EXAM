---
title: "Bàn giao thiết lập Google Colab"
type: log
status: prepared_not_colab_tested
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
  - colab
---

# Bàn giao thiết lập Google Colab

Đã chuẩn bị notebook/dependencies/tooling trong workspace hiện tại, **chưa thực thi trên Google Colab**.
Nhánh phase-5/ai-performance-research, HEADdcb4f7e vẫn là mốc Phase0, chưa remote/commit/push phần mới.
Snapshot339file trước sửa ở .tools/colab-setup-baseline.json; không xóa hoặc khôi phục thay đổi các phase trước.

## File mới

- requirements-colab.txt.
- notebooks/AI_Exam_Guard_Colab.ipynb.
- COLAB_GUIDE.md.
- research/colab_workflow.py.
- scripts/check_publish_safety.py.
- tests/research/test_colab_workflow.py và tests/test_colab_delivery.py.
- Các note COLAB_COMPATIBILITY/Google_Colab/COLAB_SETUP_TASK/COLAB_SETUP_HANDOFF/COLAB_SETUP_RESULTS và evidence tương ứng.

File sửa: README.md, .gitignore, .graphifyignore và các index/log/tasks Obsidian liên quan.
Không sửa AI Engine, Backend, Frontend hoặc requirements/lock Windows. Không đổi .env/camera/Windows policy.

## Cách dùng

Đọc [COLAB_GUIDE.md](../../COLAB_GUIDE.md) ở root repo; từ Vault đi lên hai cấp để mở hướng dẫn.
Review và commit/push cả AI Engine/research cần thiết trước khi clone; chỉ push notebook sẽ thiếu module.
Mở notebook trên Colab, chọn Python3.12/GPU nếu được cấp, điền URL/ref/SHA và chạy từng cell.
Private repo dùng getpass/askpass tạm, token không nằm trong URL/output/gitconfig.
Cell cài giữ torch/vision/audio runtime, dùng dependency riêng, yêu cầu restart nếu kernel nạp thư viện cũ.

Mặc định chạy video hình học, camera/server/tunnel đều không dùng; training/upload/Drive tắt.
Nghiên cứu hành động độc lập: prototype geometry và baseline GRU khác nhau; không đưa classifier vào phiên giám sát.
Training GRU cần manifest/group/split/quyền/featureNPZ hợp lệ và xác nhận không dữ liệu cá nhân.
Chọn epoch bằng validation, test sau cùng; không công bố accuracy thực khi chưa có nhãn.
Export YOLO pretrained thành ONNX/PyTorch không có nghĩa dự án đã fine-tune; GRU checkpoint chỉ có khi training thật đã chạy.
Drive chỉ copy artifact allowlist đã đăng ký, không repo/input/video/features/credential hoặc public link.

## Kiểm thử đã chạy

166pytestPASS/0FAIL/0SKIP,21.07s,1HTTPXdeprecation. Chín bài mới kiểm notebook, scan index secret, path/NPZ/cloudguard,
training một epoch trên numeric fixture và checkpoint state_dict roundtrip. Không gọi đây là accuracy hành động thực.
nbformat4 hợp lệ,14codecell compile,9cell offline chạy bằng bootstrap Windows/Python3.11.9 với bộ AI hiện có:
60frame hình học,15scenario benchmark CPU/GPU, prototype, trạng thái datasetblocked, export ONNX/checker/ORT CPU thành công.
Venv kiểm thử riêng .tools/colab-validation-env chỉ thêm nbformat/ONNX, .venv chính vẫn NumPy2.2.6/Torch2.7.1+cu128, pipcheckPASS.
10dependency trực tiếp có wheelLinux/Python3.12 qua pipdryrun no-deps. Đây không phải kiểm đầy đủ dependency graph/nativeABI.
Chi tiết [[COLAB_SETUP_RESULTS]].

## Vấn đề và bước tiếp theo

Colab clone/install/GPU/nativeLinux/Drive/upload NOT_TESTED; chưa có WSL/container để kiểm Linux thật, không tự cài thêm.
Dataset thật chưa có nên training/evaluation khoa học BLOCKED. Graphify query/update lỗi môi trường uv trampoline, graph NOT_UPDATED.
Người dùng cần review/stage/commit/push theo hướng dẫn, chọn đúng ref/SHA, chạy Colab lần đầu rồi lưu environment và kết quả thực tế.
Reviewer kiểm quyền cloud, constraints/restart, API feature/NPZ, validation/test separation, nguồn weights và Drive allowlist.
Không suy ra Claude/Antigravity đã nhận/chấp thuận hoặc Phase5 đã nghiệm thu toàn bộ.
[[COLAB_COMPATIBILITY]], [[COLAB_SETUP_TASK]], [[PHASE_5_BUGS]].
