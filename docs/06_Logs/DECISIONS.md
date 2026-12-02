---
title: "Nhật ký quyết định kỹ thuật"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
---

# Nhật ký quyết định kỹ thuật

| ID / ngày | Quyết định | Lý do và ảnh hưởng |
| --- | --- | --- |
| DEC-001 / 2026-11-30 | Dùng D:/AI-EXAM làm gốc, docs làm Vault | Workspace trống; tránh tạo repo lồng không cần thiết |
| DEC-002 / 2026-11-30 | Giữ Python 3.11, tạo runtime/venv cục bộ | Python3.14 có sẵn không đúng mục tiêu; không sửa PATH/Windows |
| DEC-003 / 2026-11-30 | Phase 0 chỉ FastAPI GET /health | Đúng phạm vi; AI/UI/WS/DB chỉ là thiết kế |
| DEC-004 / 2026-12-01 | Pin dependency Backend và lưu lock thực tế | Tái lập bộ đã chạy trên Windows Python3.11 |
| DEC-005 / 2026-12-01 | Chưa chốt/cài bộ AI | Resolver kéo hai gói OpenCV trùng cv2; cần kiểm thử riêng ở Phase1 |
| DEC-006 / 2026-12-01 | Dashboard/Kanban Markdown; Dataview tùy chọn | Đọc được khi chưa cài plugin cộng đồng; Canvas là core plugin |
| DEC-007 / 2026-12-01 | Nhãn sự kiện trung lập; không video mặc định | Tuân thủ ranh giới dữ liệu, không suy luận gian lận cá nhân |
| DEC-008 / 2026-12-01 | Git main cục bộ, chưa commit/remote/push | Tạo nền tảng có thể review trước khi người phụ trách tạo mốc |
| DEC-009 / 2026-12-01 | Chạy test ngoài sandbox khi socketpair treo | Traceback tại asyncio loopback; cùng mã test chạy thành công ngoài sandbox |

Đây là quyết định triển khai trong phạm vi Phase 0 được giao, không là phê duyệt thay đổi kiến trúc phase sau.
HTTPX deprecation được giữ như issue mở để review, không bỏ qua cảnh báo trong báo cáo.
Xem [[TECH_STACK]], [[BUGS]], [[DECISION_TEMPLATE]], [[HANDOFF]].

## Bàn giao Phase 2 — 2026-12-01
Quyết định Backend mới trong phạm vi Phase2 tại [[PHASE_2_DECISIONS]]; không sửa API_CONTRACT.
Thay đổi liên quan các bên tại [[PHASE_2_CONTRACT_PROPOSALS]] là đề xuất chờ chốt, không coi đã phê duyệt.

## Phase 4 bước 1 — quyết định triển khai được giao mới
- Người phụ trách yêu cầu mở rộng tích hợp AI/Backend/camera và cập nhật hợp đồng; không sửa Frontend.
- Tái dùng worktree hiện tại, nhánh integration/phase-4; snapshot toàn bộ file trước sửa, không reset/commit hộ Phase 1/2.
- Camera inventory DirectShow trên Windows chỉ đọc moniker; không mở camera khi startup hoặc GET danh sách.
  Preview/probe cần POST có consent và activateWebcam; index chọn từ danh sách, không mặc định camera 0.
- Dùng một quyền sở hữu nguồn cho AI, preview không AI và probe; mở rộng VideoCapture hiện có.
- Preview là JPEG/MJPEG RAM hữu hạn, chỉ bật chủ động, không lưu media. Bounding box vẽ ngay trên frame AI,
  Frontend không vẽ overlay lần hai. Metadata/frame index/offset mô tả đúng frame; WS và MJPEG khác kênh không hứa đồng bộ browser chính xác.
- Mọi bằng chứng thiết bị chưa có tách NOT TESTED; kiểm mô hình thật dùng CGI đã có, không tải ảnh cá nhân.

## Bàn giao Phase 4 bước 1 — 2026-12-01
Quyết định chi tiết [[PHASE_4_DECISIONS]], bao gồm quyền một nguồn, JPEG/MJPEG chủ động, cập nhật contract để bàn giao
và serialize stop/terminal/closingWS. Tương thích và ảnh hưởng UI [[PHASE_4_API_COMPATIBILITY]].

## Sửa cấu hình camera Phase 4 — 2026-12-01

P4-CFG-01: Giữ defaultfalse và process>.env>default; bậttrue chỉ trong .env cục bộ theo yêu cầu mới,
không sửa biến Windows toàn cục hoặc làm yếu consent/activation/token/CORS/privacy.
P4-CFG-02: Restart app để nhận snapshot mới, startup in đúng ROOT/flag; không hot-toggle kiến trúc.
Chi tiết [[PHASE_4_CAMERA_CONFIG_FIX]], test [[PHASE_4_CAMERA_CONFIG_RESULTS]].

## Phase 5 — 2026-12-02
Người phụ trách giao tối ưu và nghiên cứu mới, nhánh phase-5/ai-performance-research; giữ mã trước đó chưa commit.
Cho phép một tổng thời gian đo DroidCam khoảng60s, không ghi hình/reconnect; đọc nguồn chủ động, không bật mặc định.
Nghiên cứu hành động và dataset/metrics nằm module offline riêng, không gắn vào worker/WS phiên giám sát.
Chưa có dataset gán nhãn: không training/checkpoint giả hoặc báo accuracy thực nghiệm. Kế hoạch [[PHASE_5_TASKS]].
QuyếtđịnhP5-01..P5-10 tại [[PHASE_5_DECISIONS]], ghiđúngblocker/trạng thái; chưaownerFrontend/Claude chấp thuận.

## Bật web cục bộ — 2026-12-02

Dùng launcher hiện có, localhost, cấu hình Live qua biến tiến trình; giữ cơ chế camera chủ động và các bảo vệ hiện có. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

COLAB-01: workflow offline, không sửa AI Engine/Backend/Frontend. COLAB-02: dependencies riêng, giữ torch CUDA runtime bằng constraints, targetPython3.12. COLAB-03: không camera/server/tunnel, default hình học; upload/training/Drive opt-in, không dữ liệu cá nhân. COLAB-04: GRU nhỏ train/val/test riêng khi dataset hợp lệ; numericfixture không là modelaccuracy thực. COLAB-05: không commit/push, mở rộng ignore và scanner trước publish. [[COLAB_COMPATIBILITY]], [[COLAB_SETUP_HANDOFF]].

## Đưa mã nguồn lên GitHub — 2026-12-02

PUB-01: Người dùng đã yêu cầu commit/push vào URL GitHub chỉ định, repository Public có sẵn đang trống. PUB-02: tạo main/nhánhAI và snapshot Frontend riêng, không tự merge. PUB-03: chỉ stage file đã rà, không force-push; xác minh SHA từ server. Không publish env/dữ liệu/model/cache. [[GITHUB_PUBLISH_HANDOFF]].

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
