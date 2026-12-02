# AI Exam Guard — hướng dẫn Google Colab

Notebook chính: [AI_Exam_Guard_Colab.ipynb](notebooks/AI_Exam_Guard_Colab.ipynb).
Dependencies riêng: [requirements-colab.txt](requirements-colab.txt).

Đã chuẩn bị và kiểm tra cục bộ ngày **2026-12-02**. **Chưa chạy trên runtime Google Colab hoặc Linux thật.**
Không dùng số benchmark Windows làm số liệu Colab. Không cần webcam/DroidCam, Backend, Frontend hoặc public tunnel.

## 1. Phạm vi và dữ liệu

Colab dùng cho tính toán offline của Phase 5: AI Engine, video mô phỏng, benchmark, nghiên cứu hành động độc lập,
training có điều kiện, evaluation và export. Mặc định notebook tự tạo video hình học, không hình người thật.
Không đưa video thi thật, dữ liệu cá nhân hoặc danh tính lên Colab. Có đồng ý hoặc bỏ tên chưa đủ để khẳng định dữ liệu đã ẩn danh.
Chỉ dùng mẫu mô phỏng hoặc dữ liệu diễn tập đã được kiểm tra không chứa thông tin nhận diện cá nhân và có quyền sử dụng trên cloud.
Không suy luận ý định/gian lận, tạo điểm cá nhân hoặc quyết định xử phạt.

Đối với dự án hiện tại, người dùng đã xác nhận **chưa có dataset gán nhãn**. Vì vậy training/evaluation chất lượng thực tế
vẫn BLOCKED; notebook không tự tạo nhãn hoặc checkpoint để thay thế bằng chứng.

## 2. Chuẩn bị mã nguồn trên GitHub

Khi bắt đầu chuẩn bị Colab, checkout ở nhánh phase-5 với HEADPhase0 và phần AI/research chưa commit.
Sau yêu cầu publish mới, code đã được commit/push lên [AI_EXAM](https://github.com/XuanTrong010/AI_EXAM):
`main` và `phase-5/ai-performance-research` chứa AI/Backend/Colab; `feature/frontend` chứa Frontend riêng.
Notebook điền sẵn URL và REPO_REF=main, không cần tự tạo repo hoặc push lại để bắt đầu dùng.
Chưa merge các nhánh thành một bản tích hợp Frontend mới; đây là công bố mã nguồn theo các nhánh hiện có.
**Chỉ push notebook không đủ:** bản clone cần cả AI Engine, research và các file hỗ trợ đã review.
Repository đích cho nhiệm vụ publish mới: https://github.com/XuanTrong010/AI_EXAM (Public).
Người dùng đã yêu cầu Codex commit/push vào repository này sau nhiệm vụ chuẩn bị Colab.
Notebook điền sẵn URL và REPO_REF=main; mã AI/Backend/Colab ở main, Frontend giữ ở feature/frontend.
Trạng thái và bằng chứng publish mới nhất nằm docs/06_Logs/GITHUB_PUBLISH_HANDOFF.md.
Các lệnh bên dưới dành cho lần cập nhật sau; bỏ qua remote add nếu origin đã có đúng URL.

Các lệnh bên dưới là hướng dẫn để bạn tự thực hiện từ root repo sau khi xem xét công việc các phase trước:

```powershell
git branch --show-current
git status --short
git remote -v
git diff --stat
.\.venv\Scripts\python.exe -X utf8 scripts/check_publish_safety.py
```

Scanner kiểm file tracked và untracked không bị ignore, giới hạn10MiB/file, một số dạng secret và notebook có outputs.
Nó chỉ là heuristic; vẫn cần xem diff và dữ liệu trước commit. `.gitignore` không tự loại file đã được track.
Weights/video/feature/data riêng tư nên ở thư mục đã ignore, không đưa lên GitHub hoặc Git LFS trong nhiệm vụ này.

Sau khi các chủ sở hữu review phần đang dirty, có thể stage theo phạm vi rõ ràng dưới đây; lệnh này gồm cả mã nguồn
các phase trước cần cho bản clone, nên **không chạy khi chưa review chúng**:

```powershell
git add -- AGENTS.md CLAUDE.md README.md .gitignore .graphifyignore pytest.ini ai_engine backend research scripts tests docs datasets/README.md requirements-colab.txt notebooks/AI_Exam_Guard_Colab.ipynb COLAB_GUIDE.md
git diff --cached --stat
git diff --cached --check
.\.venv\Scripts\python.exe -X utf8 scripts/check_publish_safety.py --staged
git diff --cached
# Chỉ sau khi đã kiểm tra phần stage:
git commit -m "Prepare AI Exam Guard Phase 5 and Colab offline workflow"
```

Tạo một GitHub repository trống, chọn visibility theo nhu cầu; private phù hợp nếu chưa muốn công khai mã nguồn.
Không khởi tạo README khác để tránh lịch sử độc lập. URL đích đã được xác định; không thêm token vào URL:

```powershell
# Chỉ dùng remote add khi git remote -v xác nhận chưa có origin:
git remote add origin https://github.com/XuanTrong010/AI_EXAM.git
git remote -v
# Bạn tự xác thực qua Git Credential Manager/GitHub theo cấu hình máy:
git push -u origin HEAD
git rev-parse HEAD
```

Nếu đã có origin, kiểm tra URL trước; không tự ghi đè remote. Điền branch và SHA vừa push vào notebook,
không dùng SHA Phase 0 nếu commit đó chưa có mã Colab. Không tự gom hoặc sửa Frontend ở checkout khác để push.

## 3. Mở notebook và chọn runtime

Mở [Google Colab](https://colab.research.google.com/), chọn **Open notebook → GitHub** để tìm repo/branch/notebook,
hoặc upload riêng file notebook này rồi để cell clone lấy mã nguồn đúng commit.
Trong **Runtime → Change runtime type**, chọn GPU nếu được cấp và chọn runtime Python3.12.
Notebook hỗ trợ kiểm phiên bản3.11/3.12, mục tiêu Colab là Linux x86_64/Python3.12.
Tài liệu Google ngày2026-12-02 liệt kê runtime2026.07 có Python3.12; runtime mặc định có thể khác.
Nếu là Python3.13, cell dừng trước cài đặt, yêu cầu chọn phiên bản phù hợp. Không thay Python/driver của runtime để ép tương thích.
[Thông tin runtime chính thức](https://research.google.com/colaboratory/runtime-version-faq.html).

Colab không bảo đảm loại GPU hoặc tài nguyên luôn sẵn có; notebook báo SKIP phần GPU khi chưa được cấp.
Không coi chỉ chọn GPU trong giao diện là bằng chứng model đã dùng CUDA. Cell kiểm torch CUDA, matmul và torchvision extension.
[Colab FAQ](https://research.google.com/colaboratory/faq.html).

## 4. Cấu hình một lần, chạy từng cell

Điền `REPO_URL`, `REPO_REF`, nên điền `EXPECTED_COMMIT`40ký tự. Repo private: đặt `PRIVATE_REPOSITORY=True`;
cell dùng `getpass` và Git askpass tạm, không lưu token vào URL, git config hoặc notebook output.
Token chỉ cần quyền đọc repository; không cấp quyền push cho notebook. Clone thất bại thì kiểm URL/branch/quyền,
không có cơ chế tự thử lại hoặc reset checkout cũ.

Giữ các cờ sau tắt cho lần chạy đầu:

```python
NO_PERSONAL_DATA_CONFIRMED = False
USE_USER_SIMULATION = False
RUN_TRAINING = False
ACTION_MANIFEST_RELATIVE = ""
DETECTION_EVAL_RELATIVE = ""
SAVE_TO_DRIVE = False
```

Chạy tuần tự nút ▶ từng cell. Nếu muốn chạy lại một phần, giữ các biến tiền đề từ các cell trước.
Chạy lại cell khởi tạo tạo run mới; các báo cáo/export dùng thư mục riêng, không ghi đè kết quả cũ.
Sau restart runtime cần chạy lại từ đầu để dựng lại các biến; repo có sẵn được tái sử dụng, không tự pull/reset.

## 5. Dependencies và CUDA

`requirements-colab.txt` tách khỏi requirements/lock Windows. Pin YOLO/MediaPipe/OpenCV/NumPy theo bộ dự án;
ONNX/ONNX Runtime chỉ phục vụ export CPU. Không cài TensorRT, server, tunnel hoặc opencv-headless thứ hai.
Torch/torchvision/torchaudio do Colab cấp được giữ bằng constraints lấy từ runtime thực tế.
Không chạy file requirements này vào `.venv` Windows đang hoạt động.

Cell cài đặt chỉ chạy khi nhận diện Colab Linux/Python phù hợp. Nó kiểm thư viện native GL/PortAudio,
bổ sung các gói Ubuntu tương ứng nếu thiếu, bỏ distribution cv2 trùng và khôi phục đúng wheel OpenCV đã pin.
Nếu thư viện đang được kernel nạp thay phiên bản, cell yêu cầu **Runtime → Restart session**, rồi chạy lại từ cell1.
`pip check` không thành công thì dừng, không bỏ qua xung đột hoặc tự thay bộ CUDA. Snapshot environment.json lưu phiên bản thực tế,
không lưu toàn bộ biến môi trường hoặc URL cấu hình pip.

Kiểm tra wheel Linux/Python3.12 ở máy chuẩn bị chỉ xác minh10dependency trực tiếp có wheel phù hợp;
không chứng nhận toàn bộ dependency graph hoặc ABI trên Colab. Cài và smoke trong runtime Colab thật vẫn NOT_TESTED.

## 6. Nạp model và xử lý video

Downloader sẵn có tải YOLO26n/Pose Lite từ nguồn chính thức và kiểm SHA-256; không tự tải ảnh/video ngoài.
Model nạp một lần mỗi pipeline, webcam bị tắt, file offline đọc tuần tự. Pose vẫn CPU, YOLO chạy CUDA khi khả dụng.
Video mặc định là hình học diễn hoạt60frame; có thể model không phát hiện được người, đây không phải lỗi accuracy đã đo.

Muốn dùng file diễn tập đã loại dữ liệu cá nhân: bật xác nhận, đặt `USE_USER_SIMULATION=True`,
đặt file trong `colab_inputs/` và điền `USER_VIDEO_RELATIVE`. Cell upload tùy chọn chỉ chạy khi bạn bật,
chấp nhận video≤500MiB, không nhận URL camera/đường dẫn Windows. Mặc định không upload gì.
Pipeline chỉ lưu aggregate; không ghi video/ảnh/landmark hoặc dữ liệu từng người vào báo cáo.

## 7. Benchmark và Action Recognition độc lập

Benchmark giữ cùng video, input320,20frame đo,3warmup,3repeat và đảo thứ tự CPU/GPU.
Lưu từng run JSON/CSV và in mean±SD; wall FPS khác FPS nguồn, preview hoặc sensor-to-display latency.
Model load/warmup tách khỏi benchmark steady-state. Chưa có nhãn thì không xuất PR/F1/mAP như chất lượng thực tế.

Cell nghiên cứu dùng prototype luật hình học trên cửa sổ pose để trả raising_hand/unknown.
Không tracking cá nhân; nhiều pose/thiếu pose thì abstain. Chưa có model hành động đã train trong dự án thực tế.
Module nghiên cứu không gọi Backend/live monitoring và không đưa nhãn hành động vào WebSocket phiên thi.

## 8. Training GRU khi có dataset hợp lệ

Chuẩn bị dữ liệu offline, không chứa thông tin cá nhân; manifest cần quyền/nhãn/version/group/split đã xác minh.
Không chia ngẫu nhiên các frame cùng video sang train/test. Validator kiểm nhóm, SHA-256 của file thực và nội dung trùng khác split.
Hash không phát hiện re-encode/crop hoặc mọi dạng liên quan giữa mẫu; cần kiểm thủ công.

Mỗi sample `.npz` chỉ chứa `features` float32/64 `[T,12]`, T3..300,≤2MiB, không pickle/object array.
Thứ tự6khớp:11,12,15,16,23,24, mỗi khớp x,y; trừ tâm hai vai và chia khoảng cách hai vai như `pose_features`.
Các frame thiếu/che khuất phải được xử lý theo protocol chuẩn bị mẫu, không tự điền nhãn.
Code không chấp nhận ảnh/video trực tiếp làm input GRU.

Ví dụ **schema**, không phải dataset đã xác minh hoặc nhãn để gán tự động:

```json
{
  "name": "nonpersonal-simulation-study",
  "version": "v1",
  "origin": "synthetic",
  "license": "quyền sử dụng cần được người chuẩn bị xác minh",
  "permission_verified": true,
  "annotations_complete": true,
  "task": "action",
  "samples": [
    {"sample_id":"tr1","group_id":"group-train","file":"tr1.npz","label":"sitting","split":"train"},
    {"sample_id":"tr2","group_id":"group-train","file":"tr2.npz","label":"sitting","split":"train"},
    {"sample_id":"tr3","group_id":"group-train","file":"tr3.npz","label":"raising_hand","split":"train"},
    {"sample_id":"tr4","group_id":"group-train","file":"tr4.npz","label":"raising_hand","split":"train"},
    {"sample_id":"va1","group_id":"group-validation","file":"va1.npz","label":"sitting","split":"validation"},
    {"sample_id":"va2","group_id":"group-validation","file":"va2.npz","label":"raising_hand","split":"validation"},
    {"sample_id":"te1","group_id":"group-test","file":"te1.npz","label":"sitting","split":"test"},
    {"sample_id":"te2","group_id":"group-test","file":"te2.npz","label":"raising_hand","split":"test"}
  ]
}
```

Lưu manifest và các NPZ trong cùng cây thư mục `colab_inputs/action_dataset/`; điền
`ACTION_MANIFEST_RELATIVE="action_dataset/manifest.json"`, xác nhận dữ liệu không cá nhân và bật RUN_TRAINING.
Các ngưỡng sample tối thiểu chỉ để kiểm pipeline, không bảo đảm dataset đủ đại diện để công bố nghiên cứu.
Baseline GRU32hidden, normalization fit train, Adam,10epoch, chọn best bằng validation loss, cuối cùng test một lần.
Ngưỡng abstain0.6 được định trước, không tune bằng test. Các lớp phải được học từ train và là nhãn hành động trung lập được hỗ trợ.
Khi không đủ điều kiện, cell dừng hoặc báo BLOCKED, không tạo checkpoint giả.

## 9. Đánh giá và checkpoint

GRU xuất accuracy, per-class Precision/Recall/F1, macro/weightedF1, confusion và unknown rate trên test độc lập.
Chưa có dataset thì metrics=null/BLOCKED. Unit test trên feature số học không được trình bày thành chất lượng nhận dạng hành động.
Checkpoint `.pt` chứa state_dict, classes, center/scale train, cấu hình và seed, không sample/video/ID người.
Có thể dựng model bằng `make_pose_gru`, đọc checkpoint tin cậy bằng `torch.load(..., weights_only=True)`,
áp dụng cùng normalize/feature order/abstain threshold rồi suy luận. Không dùng checkpoint tùy ý từ nguồn không kiểm chứng.

Detection tùy chọn: `DETECTION_EVAL_RELATIVE` chỉ tới JSON có `dataset` task=detection (sample.label=null),
`labels` là lớp object được hỗ trợ và `truth` là các Box `{sample_id,label,xyxy:[x1,y1,x2,y2]}` normalized.
Samples test là ảnh đã gán bbox, file tương đối với thư mục JSON; gồm cả ảnh âm đã kiểm nhãn.
Helper tự chạy YOLO tạo predictions rồi dùng evaluator hiện có, không dùng predictions làm ground truth.
Protocol AP101_box_no_crowd_v1 không phải COCOeval đầy đủ; ghi protocol/threshold khi báo cáo.

## 10. Export và Google Drive

Cell export sao chép YOLO pretrained đã kiểm hash, xuất ONNX FP32/opset17/CPU/simplify=False,
chạy ONNX checker và smoke ONNX Runtime CPU. Không tự gọi thêm pip lúc export.
ONNX có thể trả raw prediction tensor; xem shape thực tế, không giả định đó đã là box sau xử lý.
GRU `.pt` chỉ có sau training hợp lệ; không gọi file YOLO pretrained là kết quả dự án fine-tune.

`SAVE_TO_DRIVE=False` mặc định. Khi bật và chạy cell cuối, bạn chủ động cấp quyền mount Drive;
notebook chỉ copy allowlist các JSON/CSV aggregate và model exports đã đăng ký trong run.
Không copy repo, input video/feature, `.env`, token, logs hoặc notebook outputs; không tạo public link.
Mỗi run có thư mục riêng `MyDrive/AI_Exam_Guard_Results/<run-id>`.
Runtime có thể mất dữ liệu khi ngắt phiên, nên tự lưu artifact cần thiết trước khi Disconnect and delete runtime.

## 11. Kết quả kiểm tra và giới hạn

Đã kiểm cấu trúc nbformat4, compile14codecell và chạy9cell offline bằng bootstrap Windows,
trên venv kiểm thử riêng kế thừa bộ AI hiện có. Đã xử lý60frame hình học, chạy15scenario benchmark CPU/GPU,
xuất/check/smoke ONNX thực tế. Đây không phải kiểm thử GitHub clone, pip, GPU hoặc Drive trong Colab.
Training GRU có test một epoch trên fixture số học tổng hợp, không có đánh giá dataset thật.
Kết quả hồi quy và evidence xem [COLAB_SETUP_RESULTS](docs/07_Testing/COLAB_SETUP_RESULTS.md).

Chưa kiểm: Linux native/ABI, cài dependency trong Colab, GPU do Colab cấp, GitHub private clone, browser upload,
mount/copy Drive và training/evaluation trên dataset nhãn thật. WSL/container không có trên máy kiểm tra, không tự cài thêm.
Lần chạy Colab đầu cần lưu environment, commit và kết quả thực tế rồi cập nhật báo cáo; không đánh dấu PASS trước đó.

## 12. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| Clone thiếu file Colab | Review/commit/push cả AI Engine/research cùng notebook, chọn đúng branch/SHA |
| Runtime Python3.13 | Chọn runtime có Python3.12 trước khi cài, không thay Python hệ thống |
| CUDA unavailable | Kiểm accelerator/quota; CPU vẫn chạy, GPU benchmark báo SKIP |
| pip check lỗi | Giữ log phiên bản/xung đột; dùng runtime mới phù hợp, không âm thầm nâng torch |
| cv2/NumPy dùng bản cũ | Restart session sau cell cài rồi chạy lại từ đầu |
| MediaPipe thiếu PortAudio/GL | Cell cài kiểm native libs trong Colab; không áp dụng apt-get trên Windows |
| Dataset thiếu split/nhãn/feature đúng shape | Sửa dữ liệu thật theo protocol, không sửa test/validator để ép training |
| Output đã tồn tại | Chạy lại cell tạo run mới; không xóa dữ liệu hoặc ghi đè |
| Drive chưa lưu | Bật SAVE_TO_DRIVE, chạy cell mount/copy và kiểm thư mục riêng; không chia sẻ public |

## Tham khảo

- [Colab FAQ](https://research.google.com/colaboratory/faq.html) và [runtime versions](https://research.google.com/colaboratory/runtime-version-faq.html).
- [MediaPipe0.10.31](https://pypi.org/project/mediapipe/0.10.31/) và [Ultralytics8.4.223](https://pypi.org/project/ultralytics/8.4.223/).
- [Ultralytics export](https://docs.ultralytics.com/modes/export/) và [GRU PyTorch](https://docs.pytorch.org/docs/2.7/_modules/torch/nn/modules/rnn.html#GRU).
- [Giới hạn file GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github).
