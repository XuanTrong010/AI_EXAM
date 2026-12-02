# AI Exam Guard — Version 2, Phase 4 bước 1

## Google Colab — Phase 5

Đã chuẩn bị [notebook tổng hợp](notebooks/AI_Exam_Guard_Colab.ipynb),
[requirements-colab.txt](requirements-colab.txt) và [hướng dẫn tiếng Việt](COLAB_GUIDE.md).
Chạy offline trên video mô phỏng, không cần webcam/DroidCam hoặc public tunnel.
Notebook giữ bộ PyTorch CUDA do Colab cấp; không cài dependencies Colab vào `.venv` Windows đang hoạt động.
Training chỉ bật khi có dataset hợp lệ, không dữ liệu cá nhân; hiện chưa có dataset nhãn.
**Chưa kiểm thử trên Colab thật**; đã kiểm các cell offline trên Windows và wheel Linux/Python3.12.
Repository đích: [XuanTrong010/AI_EXAM](https://github.com/XuanTrong010/AI_EXAM).
Notebook điền sẵn URL và nhánh main. Trạng thái upload mới nhất trong [bàn giao GitHub](docs/06_Logs/GITHUB_PUBLISH_HANDOFF.md).
Frontend được giữ riêng trên [feature/frontend](https://github.com/XuanTrong010/AI_EXAM/tree/feature/frontend), chưa gộp vào main.
Mở [notebook bằng Colab](https://colab.research.google.com/github/XuanTrong010/AI_EXAM/blob/main/notebooks/AI_Exam_Guard_Colab.ipynb) sau khi publish hoàn tất.
Các mốc Phase4 bên dưới giữ lịch sử, trạng thái Phase5 mới nhất nằm trong docs/00_Dashboard/PHASE_5_PROGRESS.md.

Ứng dụng nghiên cứu thị giác máy tính chạy cục bộ trên Windows, một nguồn/phiên AI tại một thời điểm.
Chỉ dữ liệu mô phỏng/diễn tập có đồng ý; không nhận dạng danh tính, cảm xúc/ý định, điểm gian lận hoặc xử phạt.
Backend0.4.0: FastAPI/SQLite/REST/WS, YOLO/MediaPipe, chọn nguồn và preview JPEG/MJPEG chủ động.
Frontend chưa tích hợp trong bước này; không giả E2E đã nghiệm thu.

## Chạy Backend tại gốc checkout tích hợp
Python3.11; môi trường hiện tại đã có dependencies/model Phase1. Không dùng nhầm Backend Phase0 ở checkout Frontend.

```powershell
.\scripts\check_environment.ps1
.\scripts\start_backend.ps1
# Lệnh trực tiếp nếu không chạy ps1:
.\.venv\Scripts\python.exe -X utf8 -m backend.init_db
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
```

Health http://127.0.0.1:8000/health, Swagger /docs, ReDoc /redoc. Ctrl+C và chờ worker đóng nguồn/model.
PowerShell7 đã thử; Windows PowerShell5.1 trên máy bị policy chặn ps1, không đổi ExecutionPolicy.
Không auth/RBAC, chỉlocalhost, không triển khai Internet; CORS chỉlocalhost/127:5173.

## Cài đặt máy mới
Python3.11 x64 chính thức; `py -3.11 -m venv .venv`, rồi `python -m pip install -r backend/requirements-lock.txt` bằng python trong .venv.
Hoặc scripts/setup.ps1; -CheckOnly không cài, -InstallAI là opt-in cho bộ AI CPU/cu128 đã ghi tại ai_engine/README.md.
Không tự tải weights; lệnh download_models chủ động riêng. `pip check` trước khi chạy. Không ghi đè .env;
.env.example là cấu hình không bí mật. Không cài hai distribution cv2 hoặc nâng thư viện AI đang hoạt động.
Backend core vẫn khởi động khi chưa cài AI; mở nguồn sẽ báo thiếu runtime rõ ràng. Xử lý thật cần bộ AI và model đã chuẩn bị.

## Chọn nguồn và preview
AEG_SOURCE_ROOT mặc định .tools/sources, model ai_engine/models, DB .tools/backend; không xóa database khi startup.
GET /api/v1/sources liệt kê file được phép; GET /api/v1/cameras chỉ discovery, không bật camera.
Camera mặc định tắt; cần người vận hành bật AEG_WEBCAM_ENABLED, chọn sourceId/token và POST có consent/activateWebcam.
Create session không start nguồn. previewEnabled=false; chỉ bật có chủ động trước start. Không tự reconnect camera.
AI JPEG/MJPEG đã có overlay, Frontend không vẽ lại. Không lưu ảnh/video/pose vào DB hoặc Git.

## Frontend ở worktree riêng
Không có package.json Frontend ở checkout này. Truyền -FrontendPath tới checkout Frontend thật cho
scripts/start_frontend.ps1 hoặc scripts/start_dev.ps1. Không tự copy/merge mã UI hoặc đổi Mock/Live Mode.
Launcher cho --host127.0.0.1, strictPort; không tự kill tiến trình đang chiếm cổng.

## Kiểm thử và benchmark
```powershell
$env:AI_ENGINE_REAL_MODELS='1'
$env:BACKEND_REAL_AI='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_phase4.py --source .tools/fixtures/synthetic_person.avi --cycles 3 --output .tools/benchmark-new.json
```
Model/CGI fixture phải được chuẩn bị chủ động như Phase1; khi không bật opt-in,6testmodel thật sẽ SKIP có lý do.
Benchmark dùng DB tạm, từ chối ghi đè output; --device gpu để đo YOLO CUDA/PoseCPU. Chưa có số browserE2E/accuracy.

## Tài liệu và bàn giao
[HOME](docs/00_Dashboard/HOME.md), [tiến độ Phase4](docs/00_Dashboard/PHASE_4_PROGRESS.md),
[hợp đồng API](docs/02_Architecture/API_CONTRACT.md), [hướng dẫn Backend](backend/README.md),
[bàn giao Antigravity](docs/06_Logs/PHASE_4_BACKEND_HANDOFF.md), [kết quả kiểm thử](docs/07_Testing/PHASE_4_BACKEND_RESULTS.md).
Mở docs/ làm Obsidian Vault, Canvas 02_Architecture/SYSTEM_ARCHITECTURE.canvas.
Graphify CLI lỗi môi trường được ghi riêng; không coi graph đã cập nhật.
Nhánh integration/phase-4, giữ công việc Phase1/2 chưa commit; không tự push hoặc thực hiện Phase5.

## Phase 5 — 2026-12-02

Nhiệm vụ Phase 5 đã được giao mới, thay mốc chỉPhase 4 ở phía trên. Backend0.5.0; nhánhphase-5/ai-performance-research.
Đã triển khai/tựkiểm thử phần hiệu năng/nghiên cứuoffline, chưa nghiệm thu camera/dataset training/accuracy. Không tự sangPhase 6.
[Tiến độ](docs/00_Dashboard/PHASE_5_PROGRESS.md), [báo cáo19mục](docs/06_Logs/PHASE_5_REPORT.md), [bàn giaoAntigravity](docs/06_Logs/PHASE_5_CODEX_HANDOFF.md), [schemaAPI](docs/02_Architecture/PHASE_5_API_COMPATIBILITY.md).
```powershell
# Từ root repo, dùng Python3.11 đã thiết lập; không nâng bộ AI đang hoạt động.
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
# Swagger http://127.0.0.1:8000/docs ; GET /health
# Chạy từng benchmark riêng, dùng output mới; nguồn CGI phải có sẵn.
.\.venv\Scripts\python.exe -X utf8 scripts/profile_phase5.py --source .tools/fixtures/synthetic_person.avi --frames 20 --repeats 3 --output .tools/profile-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_phase4.py --source .tools/fixtures/synthetic_person.avi --device gpu --cycles 3 --output .tools/backend-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/stability_phase5.py --cycles 30 --hold-seconds 1 --output .tools/stability-new.json
# Ghi aggregate vào data-dir/experiments trống; không sửa DB người dùng.
.\.venv\Scripts\python.exe -X utf8 scripts/register_phase5_experiments.py --profile .tools/profile-new.json --output-dir .tools/experiments-new
$env:AI_ENGINE_REAL_MODELS='1'; $env:BACKEND_REAL_AI='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
.\.venv\Scripts\python.exe -X utf8 scripts/validate_vault.py
```
Không chạy benchmark đồng thời nếu muốn so sánh tốc độ. AEG_DATA_DIR mặc định .tools/backend;
artifact ở AEG_DATA_DIR/experiments; dùng thư mục mới khi đăng ký lại, không tự xóa artifact.
Camera chỉ mở sau chọn thiết bị, consent và POST chủ động. Process env > root .env > mặc định;
.env.example không được đọc, mặc định flag false. .env cục bộ vẫn true theo yêu cầu trước,
không làm camera tự bật; muốn tắt đặt AEG_WEBCAM_ENABLED=false rồi restart. Không sửa biến Windows toàn cục.
