---
title: "Lỗi và vấn đề còn mở"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
---

# Lỗi và vấn đề còn mở

| ID | Vấn đề | Trạng thái / xử lý |
| --- | --- | --- |
| ENV-001 | python PATH là alias WindowsApps; py không thấy Python cài | Có workaround: .venv Python3.11 cục bộ; không sửa hệ thống |
| ENV-002 | DNS và socket loopback bị giới hạn trong sandbox | Tải gói/test ngoài sandbox bằng quyền được duyệt; không là lỗi route /health |
| COMPAT-001 | YOLO kéo opencv-python, MediaPipe kéo opencv-contrib-python | Mở cho Phase1: không cài chung; chưa chốt bộ AI |
| DEP-001 | Starlette 1.10.0 cảnh báo HTTPX TestClient deprecated | Mở: 2 test pass; Claude xem xét chuyển httpx2 cùng kiểm thử |
| UI-001 | Công cụ không kiểm tra được UI vì cửa sổ báo minimized/foreground process | Đã nghiệm thu theo xác nhận trực tiếp của người dùng: HOME và Canvas hiển thị bình thường; hạn chế công cụ vẫn được ghi nhận |
| GPU-001 | Có GPU/driver nhưng chưa xác minh inference CUDA | Chưa thực hiện, ngoài Phase0; không báo GPU-ready |

## Tái hiện ENV-002
`python -m pytest -q` trong sandbox treo ở TestClient. Chẩn đoán bằng faulthandler 15 giây
cho thấy socket.accept → socketpair → asyncio ProactorEventLoop. Ngoài sandbox: 2 passed.
Không đổi logic sản phẩm để né kiểm thử; chạy ở môi trường cho phép loopback.

## Tái hiện COMPAT-001
Đọc metadata resolver trong `.tools/ai-resolution.json`: ultralytics yêu cầu opencv-python,
mediapipe yêu cầu opencv-contrib-python. Pip vẫn giải thành công nhưng hai gói dùng chung cv2.
Không dùng pip check đơn thuần làm bằng chứng tương thích runtime của bộ AI.

Không có lỗi chức năng `/health` đang được xác nhận sau kiểm thử; đây không phải cam kết các module chưa làm hoạt động.
Xem [[TEST_RESULTS]], [[TECH_STACK]], [[BUG_TEMPLATE]].

## Bàn giao Phase 2 — 2026-12-01
Vấn đề Backend đã sửa và giới hạn mở được theo dõi tại [[PHASE_2_BUGS]].
Đáng chú ý: native cooperative stop, local-only chưa auth, Frontend contract gaps và Graphify wrapper theo môi trường.

## Bàn giao Phase 4 bước 1 — 2026-12-01
Các lỗi raceWScleanup và stop/terminal đã táihiện/sửa/regressionPASS; vấn đề còn mở [[PHASE_4_BUGS]].
Camera vật lý/FrontendE2E NOTTESTED riêng, GraphifyNOTUPDATED, PS5policyBLOCKED; khôngđánhđồng các mốcPhase0 cũ với mãhiện tại.

## Sửa cấu hình camera Phase 4 — 2026-12-01

P4-CFG-01 đã xử lý: thiếu .env và process flag khiến defaultfalse; sau .env=true/restart live enabled=true.
Nếu tái hiện, kiểm gốc checkout và override process trước khi sửa .env. Camera chưa đọc được hình sau mở chủ động
là vấn đề driver/quyền/thiết bị riêng, chưa kiểm ở nhiệm vụ này. [[PHASE_4_CAMERA_CONFIG_FIX]].

## Phase 5 — 2026-12-02

CameraDroidCamnativeopenFAIL, dataset nhãnthiếu, reviewthiếu, Graphifyuvtrampoline vàHTTPXwarning tiếp tục mở.
Warmupfailureownershipđãsửa/test. [[PHASE_5_BUGS]], khôngREADYtoàn Phase 5.

## Bật web cục bộ — 2026-12-02

Không phát hiện lỗi khởi chạy trong kiểm tra HTTP. Lỗi capture DroidCam và blocker dataset của Phase5 chưa thay đổi. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

Colabnative/dependencygraph/clone/Drive chưa kiểm; Python3.13 bị guard để chọn3.12. Datasettraining thực thiếu; Graphifyuvtrampoline và cameraDirectShow cũ chưa thay đổi.166pytest không regression. [[COLAB_SETUP_RESULTS]].

## Đưa mã nguồn lên GitHub — 2026-12-02

Không phát hiện issue trong scanner trước publish; heuristic có giới hạn. BundleFrontend>500kB và Graphify lỗi uvtrampoline giữ nguyên; camera/dataset/Colabnative vẫn chưa nghiệm thu. [[GITHUB_PUBLISH_RESULTS]].

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
