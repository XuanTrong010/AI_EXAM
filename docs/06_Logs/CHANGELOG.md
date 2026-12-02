---
title: "Lịch sử thay đổi"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
---

# Lịch sử thay đổi

## 0.0.1 — 2026-12-01 — Phase 0
- Kiểm tra môi trường; chuẩn bị Python3.11 và .venv cục bộ, không thay đổi cấu hình Windows.
- Tạo cấu trúc module và Obsidian Vault tiếng Việt, Wikilink, metadata, Dashboard, Kanban, Canvas,
  Dataview tùy chọn, mẫu và prompt cho các vai trò AI.
- Viết PRD, yêu cầu, phạm vi, kiến trúc dự kiến, API/DB/luồng dữ liệu và khung nghiên cứu/báo cáo.
- Thiết lập AGENTS.md, CLAUDE.md, quy trình bàn giao, Git main và .gitignore.
- Tạo FastAPI GET /health, dependency/lock và 2 test; ghi kết quả thật ở [[TEST_RESULTS]].
- Ghi giới hạn cv2, GPU, Python alias và cảnh báo HTTPX trong [[BUGS]].

Danh sách file đầy đủ: [[FILE_MANIFEST]]. Trạng thái nghiệm thu: [[PROGRESS]]. Bàn giao: [[HANDOFF]].
Không triển khai Phase1, không tạo kết quả thực nghiệm AI.

## Đóng nghiệm thu Phase 0 — 2026-12-01
Kiểm tra Vault/Canvas không lỗi, Backend/TestClient/HTTP thật và Git đạt. Người dùng xác nhận HOME/Canvas hiển thị bình thường trong Obsidian. Đã đồng bộ 7 task done, Dashboard, nhật ký và bàn giao; chưa triển khai Phase 1. Xem [[TEST_RESULTS]], [[PROGRESS]].

## Bàn giao Phase 2 — 2026-12-01
2026-12-01: hoàn tất triển khai/kiểm chứng Backend Phase2 trên feature/backend, chưa commit/push.
Chi tiết [[PHASE_2_CHANGELOG]], filemanifest tại docs/06_Logs/PHASE_2_FILE_MANIFEST.json.
Giữ nguyên60filePhase1 có trước, không sửa AI Engine/Frontend/API_CONTRACT.

## Bàn giao Phase 4 bước 1 — 2026-12-01
2026-12-01: hoàn tất Phase4bước1 trên integration/phase-4, thêm camera/source/previewJPEG/MJPEG/WSframeavailable,
sửa haibugrace,123testPASS, benchmarkCPU/GPU, Obsidian/Canvas và handoff. [[PHASE_4_CHANGELOG]].
Chưa commit/push; không sửa Frontend hoặc reset phầnviệc trước.

## Sửa cấu hình camera Phase 4 — 2026-12-01

Đã tạo .env=true cục bộ bị ignore; thêm chú thích mẫu/config và diagnostic startup;12test mới,
hồi quy129PASS/6SKIP, restart live và chọn token2thiết bị không capture; không sửa Frontend/kiến trúc/dependencies.
Tài liệu [[PHASE_4_CAMERA_CONFIG_FIX]], [[PHASE_4_CAMERA_CONFIG_RESULTS]]. Chưa commit/push.

## Phase 5 — 2026-12-02

Triểnkhaihiệu năng/config/API/nghiên cứuoffline/benchmark/tài liệuPhase 5; không sửa Frontend hoặcAI dependencies.
[[PHASE_5_CHANGELOG]], [[PHASE_5_FILE_MANIFEST]], [[PHASE_5_REPORT]].

## Bật web cục bộ — 2026-12-02

Khởi chạy Backend/Frontend hiện có; thêm ghi nhận vận hành, không sửa source hoặc .env. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

Tạo requirements-colab/notebook27cell/COLAB_GUIDE/research.colab_workflow/publishscanner/tests; sửa README/gitignore/graphifyignore/Obsidian. Không sửa Frontend/AIdependencies. [[COLAB_SETUP_HANDOFF]].

## Đưa mã nguồn lên GitHub — 2026-12-02

Chuẩn bị snapshot nguồn theo yêu cầu push GitHub; notebook điền URL thật/REPO_REFmain và README/guide liên kết repo. Source Frontend giữ nguyên, nhánh riêng. [[GITHUB_PUBLISH_HANDOFF]].

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
