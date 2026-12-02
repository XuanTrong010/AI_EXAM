---
title: "Kết quả chuẩn bị Google Colab"
type: testing
status: prepared_not_colab_tested
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
  - colab
---

# Kết quả chuẩn bị Google Colab

**Chưa chạy trên Colab hoặc Linux native.** Phần chuẩn bị đã có mã/tài liệu và kiểm thử cục bộ.
Không ghép benchmark Windows thành GPU Colab hoặc công bố accuracy khi chưa có dataset nhãn.

## Môi trường và phạm vi

Windows build26200/Python3.11.9, RTX5060Laptop, torch2.7.1+cu128, MediaPipe0.10.31, OpenCV4.11.0.86, NumPy2.2.6.
Giữ nguyên .venv chính, AI Engine/Backend/Frontend và các lock đang hoạt động.
Venv kiểm thử riêng .tools/colab-validation-env dùng nbformat5.10.4/ONNX1.17/ONNXRuntime1.20.1,
đọc gói AI hiện có qua .pth chỉ trong venv kiểm thử; không thay .venv chính.
pip check môi trường chính: No broken requirements found; main env không được cài thêm nbformat/ONNX/ORT.

## Lệnh và kết quả

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| Pytest toàn dự án với hai biến opt-in model thật |166 PASS,0 FAIL,0 SKIP,21.07s,1 StarletteHTTPXdeprecation|
| Chín test mới |9 PASS,2.98s; notebook/scanner/cloud/path/NPZ/GRUfixture/checkpoint|
| Notebook JSON/AST |27 cell,14 codecell compile; outputs rỗng/execution_countnull|
| nbformat.read/validate |PASS,nbformat4|
| Code audit |83 file Python đọc/ASTparse, rà platform markers|
| Wheel Linux cp312 |10/10 dependency trực tiếp có wheel; no-deps/dry-run, không cài Linux|
| Cell offline Windows |9 cell PASS, bootstrap local bỏ phần Colab-only|
| Video mô phỏng |60 frame hình học, không người thật|
| Benchmark CPU/GPU local |15 scenario,3 repeat,20 frame/scenario; không phải Colabbenchmark|
| YOLO export |ONNXopset17/FP32/simplifyfalse; checker/ORTCPU PASS, outputshape[1,84,2100]|
| GRU training code |1 epoch trên numericfixture trong unit test; không dataset/accuracy thực|
| Notebook training mặc định |BLOCKED_NO_DATASET, không checkpoint hành động|

Lệnh hồi quy: `.venv/Scripts/python.exe -X utf8 -m pytest -q -o faulthandler_timeout=30 --junitxml=.tools/colab-setup-tests.xml`
với AI_ENGINE_REAL_MODELS=1 và BACKEND_REAL_AI=1. Sáu smoke model thật dùng fixture tổng hợp;
phần lớn test khác là mock/tổng hợp, không coi166test là166phép thử thiết bị thật.

Lệnh kiểm wheel: `python -m pip install --dry-run --ignore-installed --no-deps --only-binary=:all: --platform manylinux_2_28_x86_64 --platform manylinux2014_x86_64 --platform linux_x86_64 --python-version 3.12 --implementation cp --abi cp312 --index-url https://pypi.org/simple -r requirements-colab.txt --report <file-moi.json>`.
No-deps chỉ xác minh candidate trực tiếp; không chứng nhận dependency graph đầy đủ/ABI Linux.

Kiểm cell cục bộ dùng exec/compile với bootstrap Windows; không sửa code9cell được chọn.
Runtime/clone/install/upload/Drive của Colab không được giả lập thành PASS. Biên dịch14cell chạy riêng.
Cell dataset mặc định báo BLOCKED, nên PASS chỉ xác nhận xử lý nhánh thiếu dữ liệu đúng.

## Bằng chứng

Thư mục evidence/colab_setup có XML đã bỏ hostname, local-cellreport, wheel summary,
audit source, môi trườngWindows, benchmark JSON/CSV và ONNXexportinfo. Không đưa video/weights/features vào Git.
Model ONNX local nằm trong colab_outputs/đã ignore, không copy binary vào docs.

## Các phần chưa kiểm và vấn đề mở

- GitHub clone/private-auth trong Colab: NOT_TESTED, repo chưa remote và phần AI/research chưa commit.
- pip/apt và nativeLinux/MediaPipe/CUDA trong Colab: NOT_TESTED; WSL/container chưa có, không tự cài thêm.
- GPU Colab và bộ torch runtime: NOT_TESTED, giữ constraints và kiểm smoke khi chạy thật.
- Browser upload, mount/copy Drive: NOT_TESTED; mặc định tắt.
- Training/evaluation trên dataset thật có nhãn: BLOCKED, chưa có dataset.
- Lỗi camera DirectShow cũ và nghiệm thu toàn Phase5 giữ nguyên; không sửa camera vật lý.
- Graphify query/update lỗi uvtrampoline, graph NOT_UPDATED; không cài lại tool hoặc đổi Windowspolicy.

[[COLAB_SETUP_HANDOFF]], [[COLAB_COMPATIBILITY]], [[COLAB_SETUP_TASK]], [[PHASE_5_PROGRESS]].

## Kiểm tra trước bàn giao

Publish audit đọc 363 file tracked/không bị ignore: không phát hiện issue theo heuristic. Stage hiện rỗng nên chưa thể xác nhận commit tương lai an toàn.
Git diff --check PASS; Vault 189 note/1262 wikilink, không lỗi. Remote chưa cấu hình; không commit hoặc push.
Danh sách file so với snapshot nằm evidence/colab_setup/change-manifest.json; AI Engine/Backend/Frontend giữ nguyên.
