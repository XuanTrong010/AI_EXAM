---
title: "Kết quả kiểm thử thực tế"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
---

# Kết quả kiểm thử thực tế

## Môi trường
Windows x64, CPython 3.11.9 trong `.venv`, dependency tại `backend/requirements-lock.txt`.
Ngày chạy: 2026-12-01 theo Asia/Bangkok. Owner: Codex. Workspace: `D:\AI-EXAM`.

## Kết quả đã quan sát

| Kiểm tra | Lệnh / thao tác | Kết quả thực tế |
| --- | --- | --- |
| TC-001/002 | `.\.venv\Scripts\python.exe -X utf8 -m pytest -q` ngoài sandbox | **2 passed, 1 warning in 0.22s**, exit 0 |
| TC-003 | `.\.venv\Scripts\python.exe -X utf8 scripts\smoke_health.py` ngoài sandbox | HTTP 200; `{"status":"ok","service":"ai-exam-guard"}`; cổng tạm 63732; server đã dừng; exit 0 |
| TC-004 | `.\.venv\Scripts\python.exe -m pip check` | No broken requirements found; exit 0 |
| TC-008 | `git symbolic-ref --short HEAD`, `git remote -v`, `git check-ignore ...` | main; không có remote; 8 đường dẫn mẫu nhạy cảm/sinh tự động được ignore |
| Môi trường AI | pip dry-run và kiểm tra importlib.find_spec | Resolver chọn 46 gói; ultralytics/torch/mediapipe/cv2 chưa cài |

## Cảnh báo và lần chạy không thành công
TestClient bị treo trong sandbox. Chạy chẩn đoán bằng faulthandler có giới hạn 15 giây:
trace tại socket.accept → socketpair → asyncio ProactorEventLoop. Lần này không được tính pass.
Cùng bài test chạy ngoài sandbox có kết quả pass nêu trên; không sửa logic endpoint để né lỗi môi trường.

Starlette 1.10.0 phát `StarletteDeprecationWarning`: TestClient dùng HTTPX đã deprecated, đề xuất httpx2.
Không có assertion thất bại. Vấn đề theo dõi DEP-001 trong [[BUGS]], bàn giao Claude review.

## Kiểm tra tài liệu
TC-005/006: `.\.venv\Scripts\python.exe -X utf8 scripts\validate_vault.py` trả exit 0:
71 note Markdown, 429 Wikilink, 7 task; 8 Canvas node, 5 edge; `errors: []`.
Bộ kiểm tra xác minh các trường metadata cơ bản và danh sách dependency task, không phải parser YAML tổng quát.
Canvas được parse theo cấu trúc JSON Canvas, mọi file node và cạnh tham chiếu tồn tại.

TC-007: **người dùng xác nhận cả HOME và Canvas hiển thị bình thường trong Obsidian** ngày 2026-12-01.
Nguồn bằng chứng là phản hồi trực tiếp của người dùng, không phải công cụ đã chụp/xem được màn hình.
Obsidian 1.15.1 được nhận diện qua accessibility. Công cụ gặp lỗi `window is minimized` và
`foreground window did not report a process id`, nên không tự hoàn tất kiểm tra trực quan.
Lịch sử trở ngại được giữ tại UI-001 trong [[BUGS]]; tiêu chí mở file được nghiệm thu theo xác nhận người dùng.

## Giới hạn
Chưa có kiểm thử AI, benchmark CPU/GPU, DB, WebSocket hoặc Frontend. Các phần đó chưa triển khai.
`nvidia-smi` không là bằng chứng inference GPU. Pip dry-run không là bằng chứng AI runtime tương thích.
Dataview chưa được cài/chạy; Dashboard/Kanban có bản Markdown dự phòng.

Liên quan: [[TEST_PLAN]], [[TEST_CASES]], [[PROGRESS]], [[ENVIRONMENT]], [[HANDOFF]].

## Bàn giao Phase 2 — 2026-12-01
Phase2:95PASS/0FAIL/0SKIP, Python3.11.9, DB tạm,4testmodel thật.
Lệnh/môi trường/kết quả thực tế [[PHASE_2_RESULTS]], số đo [[PHASE_2_BENCHMARK]].
Không suy ra FrontendE2E hoặc webcam/GPU đã kiểm thử.

## Bàn giao Phase 4 bước 1 — 2026-12-01
Phase4cuối123PASS/0FAIL/0SKIP có6testmodelthật, Python3.11.9/database tạm; [[PHASE_4_BACKEND_RESULTS]].
Bằngchứngbenchmark [[PHASE_4_BACKEND_BENCHMARK]], physicalcamera [[MOBILE_CAMERA_TEST]], đađốitượng [[MULTI_OBJECT_TEST]].
Không dùng lượtintermediateFAIL/hung hoặc inventorythay capturePASS.

## Sửa cấu hình camera Phase 4 — 2026-12-01

Nhiệm vụ cấu hình camera:129PASS/0FAIL/6SKIP, Python3.11.9, DB/camera kiểm thử độc lập;
6modelsmoke skip theo opt-in, không làm bằng chứng model thật. Live enabledfalse→true sau restart,
discovery/selection2thiết bị không mởcapture và activationguard403/CORS giữ nguyên.
[[PHASE_4_CAMERA_CONFIG_RESULTS]], [[PHASE_4_CAMERA_CONFIG_FIX]].

## Phase 5 — 2026-12-02

Baseline135PASS36.95s; final157PASS0FAIL0SKIP21.36s(1HTTPXwarning); pipcheckPASS;4 PlaywrightPASS9.8s.
CGI 42A/Brun/840frame;3 realAIcycles riêng;30 metadatamockcycles33.03s cleanupđạt.
2 cameraopenFAIL→compatibilityNOT_TESTED; training/evalBLOCKEDthiếu nhãn; E2EdisplaylatencyNOT_MEASURED.
[[PHASE_5_BACKEND_RESULTS]], [[PERFORMANCE_OPTIMIZATION_RESULTS]], [[STABILITY_TEST_REPORT]].

## Bật web cục bộ — 2026-12-02

HTTPX kiểm /health200/statusok, Frontend200/HTML, Swagger /docs200. Không sửa mã nguồn; không mở camera. Chi tiết [[WEB_RUN_2026_12_02]].

## Google Colab setup — 2026-12-02

166PASS/0FAIL/0SKIP,21.07s,1HTTPXwarning. nbformat/14cellcompile/9cellWindowsPASS; ONNXchecker/ORTCPU thựcPASS;10Linuxwheel trực tiếp. Colab thật/Drive/clone NOT_TESTED; training thật BLOCKED. [[COLAB_SETUP_RESULTS]].

## Đưa mã nguồn lên GitHub — 2026-12-02

Trước publish: Frontend23testsPASS/buildPASS; scanner current363file vàFrontend207file không issue;198blob lịch sử nền không phát hiện secret pattern. Không coi đây là kiểm Colabnative. [[GITHUB_PUBLISH_RESULTS]].

### Xác minh sau push

Đã push và đối chiếu SHA GitHub: main/phase-5 chứa AI/Backend/Colab, feature/frontend giữ sourceFrontend riêng. Không force/merge, không đổi visibility. Notebook27cell đọc qua API thành công; chưa chạy Colab thật. [[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].
