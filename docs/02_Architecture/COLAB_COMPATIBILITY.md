---
title: "Tương thích Windows và Google Colab"
type: compatibility
status: prepared_not_colab_tested
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
  - colab
---

# Tương thích Windows và Google Colab

Không thay kiến trúc Backend/AI hoặc Frontend. Thêm notebook và helper offline; không mở server hoặc camera trên Colab.
Đã đọc memory cốt lõi/Phase5, kiểm AST toàn bộ83file Python ở ai_engine/backend/research/scripts/tests,
kiểm cấu trúc/Wikilink toàn Vault và rà các đường notebook gọi trực tiếp.

| Thành phần | Windows hiện tại | Colab/Linux | Bằng chứng và giới hạn |
| --- | --- | --- | --- |
| Python |3.11.9 đã chạy|Mục tiêu3.12, nhận3.11/3.12|Runtime3.13 dừng trước cài; không đổi Python hệ thống|
| AI Pipeline/file video |Đã chạy model thật|Path/NumPy/OpenCV không phụ thuộc ổ đĩa Windows|9cell offline chạy Windows, nativeLinux NOT_TESTED|
| DirectShow inventory |ctypes/WinDLL trong hàm Windows|Không gọi trên Colab|Video file không dùng CameraSource; không sửa cơ chế camera|
| Webcam/DroidCam |Giữ consent/token/serverflag|Không được sử dụng|Notebook không mở index/URL camera|
| MediaPipe |0.10.31, CPU IMAGE|Wheel manylinux2_28 x86_64, cần native libs|Pin version, kiểm GL/PortAudio trong cell cài; chưa xác minh ABI Linux|
| YOLO |8.4.223 với torch2.7.1+cu128|Giữ torch/vision/audio runtime bằng constraints|Không chép CUDA Windows hoặc cài torch CPU đè GPU|
| OpenCV |opencv-python4.11.0.86|Chỉ một distribution cv2|Cell Colab xử lý bản headless/contrib trùng, restart khi kernel giữ bản cũ|
| Benchmark |CPU/CUDA thực tế|Dùng lại ai_engine.benchmark|Không import scripts.profile_phase5 kéo Backend vào môi trường notebook|
| Research |Module độc lập|Thêm helper GRU/evaluator offline|Không import helper vào worker/WS, API live vẫn không phân loại hành động|
| Backend lock |msvcrt Windows/fcntl POSIX|Không khởi chạy Backend trong notebook|Backend Linux native ngoài phạm vi kiểm thử Colab|
| Scripts.ps1/GUI |Dùng trên Windows|Không gọi từ notebook|Không dùng cv2.imshow/waitKey hoặc sửa PowerShell/Windows|
| Export |ONNX checker/ORT CPU đã chạy|ONNX1.17/ORT1.20.1 có wheelcp312|Torch2.11 Colab/native export chưa kiểm thực tế|
| Drive |Không gọi google.colab trên Windows|Mount/copy tùy chọn, allowlist|NOT_TESTED, không copy video/features/repo hoặc tạo public link|

`requirements-colab.txt` gồm10dependency trực tiếp. Pip dry-run **no-deps** chọn được wheelLinux/Python3.12 cho cả10;
không phải kiểm dependency graph đầy đủ hoặc cài Linux. Không có WSL/container hoạt động, không tự cài thêm.
Ghi environment/version thực tế trong runtime Colab lần đầu; nếu pip check hoặc smoke lỗi thì ghi FAIL, không bỏ qua.

[[COLAB_SETUP_RESULTS]], [[COLAB_SETUP_HANDOFF]], [[Google_Colab]], [[OPTIMIZED_AI_ARCHITECTURE]].
