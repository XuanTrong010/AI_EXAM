---
title: "Nghiệm thu độc lập Phase 1 — AI Engine"
type: testing
status: verified
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - testing
  - phase-1
  - review
---

# Nghiệm thu độc lập Phase 1 — AI Engine

Người kiểm tra: Claude Code (rà soát và kiểm thử độc lập).
Đối tượng: AI Engine do Codex thực hiện trên nhánh `feature/ai-engine`.
Ngày kiểm tra: 2026-12-01. Worktree được kiểm tra: `C:\Users\LEGION\.codex\worktrees\ai-engine\AI-EXAM`.

Nguyên tắc áp dụng: không dùng báo cáo của Codex thay cho kiểm thử. Mọi con số dưới đây do người
kiểm tra tự chạy lại trên máy này. Không sửa mã nguồn, không commit, không chuyển Phase 2.

**Ghi chú về liên kết:** các tài liệu riêng của Phase 1 nằm trong worktree `feature/ai-engine`,
chưa có trong worktree này, nên được dẫn bằng đường dẫn tệp thay vì Wikilink để không tạo liên kết hỏng.

---

## 1. Kết luận

**CONDITIONAL PASS.**

AI Engine Phase 1 là sản phẩm thật, chạy được, có mô hình thật và kiểm thử thật. Toàn bộ số liệu
chính trong `docs/07_Testing/PHASE_1_RESULTS.md` tái hiện được. Không phát hiện bất kỳ kết quả
kiểm thử bịa đặt, không phát hiện vi phạm ranh giới đạo đức hay quyền riêng tư.

Điều kiện kèm theo (không chặn việc đóng Phase 1, phải xử lý trước khi Phase 2 nối Backend):
- **P1R-001 (Medium)** — `dropped_frames` gộp lẫn frame bỏ có chủ ý do `frame_step` với frame mất thật.
- **P1R-002 (Medium)** — AI Engine chưa có vòng đời sự kiện; Backend Phase 2 phải tự xây bộ gom (chi tiết ở [[INTEGRATION_GAP_ANALYSIS]]).
- **P1R-005 (Low)** — mục `P1-ENV-001` trong nhật ký lỗi không còn tái hiện, cần đóng lại.

---

## 2. Kiểm thử đã chạy lại (bằng chứng trực tiếp)

| # | Lệnh | Kết quả thực tế của người kiểm tra | Codex báo cáo | Đối chiếu |
| --- | --- | --- | --- | --- |
| 1 | `.venv\Scripts\python.exe -m pytest -q` | **47 passed, 3 skipped**, 1 warning, 0.45s | 42 PASS / 3 SKIP ở lượt giữa | Khớp về cấu trúc: 3 smoke mô hình thật bị skip đúng thiết kế khi chưa bật cờ |
| 2 | `AI_ENGINE_REAL_MODELS=1 … pytest -q` | **50 passed**, 1 warning, **5.95s** | 50 PASS, 0 FAIL, 0 SKIP, 7.37s | **Tái hiện chính xác con số 50 PASS** |
| 3 | `AI_ENGINE_REAL_MODELS=1 … pytest tests/ai_engine/test_real_models.py -v` | 3 passed in 5.72s: `[yolo]`, `[pose]`, `[combined]` | 3 smoke mô hình thật | Khớp |
| 4 | `.venv\Scripts\python.exe -m pip check` | `No broken requirements found.` | Giống | Khớp |
| 5 | `pip list \| grep opencv` | Chỉ `opencv-python 4.11.0.86` | Không cài `opencv-contrib-python` | **COMPAT-001 đã được giải quyết thật** |
| 6 | Kiểm tra phiên bản thư viện | torch 2.7.1+cu128, torchvision 0.22.1+cu128, ultralytics 8.4.223, mediapipe 0.10.31, opencv-python 4.11.0.86, numpy 2.2.6, Python 3.11.9 | Giống `ai_engine/requirements.txt` | Khớp từng dòng |
| 7 | `python -m ai_engine.demo --image .tools/fixtures/synthetic_person.png --mode combined --jsonl …` | exit 0; JSONL 1 dòng hợp lệ; YOLO thật trả `person` conf **0.9001**; Pose thật trả **33 landmark** | Demo headless/JSONL kiểm tra được | Khớp |
| 8 | `python -m ai_engine.benchmark --source .tools/fixtures/synthetic_person.avi --frames 10 --warmup 2 --sizes 320 --devices cpu 0 --modes yolo` | yolo/cpu/320: **10.20 FPS, mean 98.08 ms**; yolo/GPU/320: **58.92 FPS, mean 16.97 ms** | 10.53 FPS / 94.96 ms và 47.90 FPS / 20.88 ms | **Tái hiện cùng bậc độ lớn**; CPU lệch ~3%, GPU lệch do số frame ít hơn và GPU còn nóng. Tỷ lệ GPU nhanh hơn CPU ~5× khớp ở cả hai lượt |
| 9 | `git -C <worktree> check-ignore -v ai_engine/models/*` | `.gitignore:30 *.pt` và `.gitignore:34 *.task` chặn cả hai trọng số | — | **Trọng số 11 MB không vào Git**; chỉ `README.md` + `manifest.json` untracked |
| 10 | `graphify query "video capture"` trong worktree `feature/ai-engine` | Chạy bình thường, trả 36 node | Codex báo lỗi `uv trampoline failed to canonicalize script path` | **Không tái hiện** — xem P1R-005 |

Lượt chạy nào cũng thực hiện trong `.venv` của worktree `feature/ai-engine`, không dùng `.venv` của Phase 0.

### 2.1 Cảnh báo quan sát được, giữ nguyên không che

- `StarletteDeprecationWarning: Using 'httpx' with 'starlette.testclient' is deprecated` — phát ra ở cả
  hai lượt pytest. Đây là 2 bài regression Backend `/health` chạy kèm, đúng như Codex mô tả; thuộc DEP-001 trong [[BUGS]].
- MediaPipe C++ in `Feedback manager requires a model with a single signature inference` và
  `Using NORM_RECT without IMAGE_DIMENSIONS…` khi chạy demo thật. Không có assertion nào fail.
  Codex đã ghi lại cảnh báo này và không tắt nó — cách xử lý đúng.

---

## 3. Kết quả từng hạng mục

| # | Hạng mục | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| 1 | Video Capture | PASS | `ai_engine/video_capture.py` 121 dòng: context manager, `allow_webcam=False` mặc định (dòng 31-32 từ chối mở webcam nếu không chủ động bật), `imdecode` qua `np.fromfile` để hỗ trợ đường dẫn Unicode Windows (dòng 61), `close()` luôn `release()` (dòng 107-111), `open()` gọi `close()` khi lỗi (dòng 79-81). 9 test ở `tests/ai_engine/test_video_capture.py` |
| 2 | YOLO Object Detection | PASS | `ai_engine/detector.py`: nạp model một lần, chặn GPU không khả dụng (dòng 24-27), ép `YOLO_AUTOINSTALL=false` và `YOLO_OFFLINE=true` (dòng 30-31) nên không tải mạng lúc chạy, `predict(save=False)` và frame nằm trong bộ nhớ (dòng 55-58), bbox bị kẹp vào biên frame (dòng 75-76). Smoke mô hình thật PASS với `person` 0.90 |
| 3 | Pose Estimation | PASS | `ai_engine/pose_estimator.py`: MediaPipe Tasks, `RunningMode.IMAGE` nên **không giữ track qua frame** (dòng 27) — đúng cam kết không theo dõi danh tính; `delegate=CPU`; `close()` đóng landmarker. Smoke thật trả 33 landmark |
| 4 | Temporal Analysis | PARTIAL | `ai_engine/temporal_analyzer.py` 60 dòng: cửa sổ trượt, `max_gap_s` tách `unknown_gap_s` khỏi `observed_duration_s` (dòng 40-47), bắt buộc timestamp/index tăng (dòng 32-33), `reset()` khi đổi nguồn. **Khiếm khuyết P1R-001**: `dropped_frames` tính `frame_index - last_index - 1` nên cộng cả frame bỏ có chủ ý |
| 5 | Visualization | PASS | `ai_engine/visualization.py`: `output = frame.copy()` không sửa frame gốc (dòng 15), 5 cờ bật tắt độc lập, panel nền tối cho chữ metric (dòng 41), lọc landmark theo `visibility/presence` ngưỡng (dòng 29-31), chỉ vẽ thân từ index ≥ 11 nên **không vẽ chi tiết khuôn mặt** |
| 6 | Performance Monitor | PASS | `ai_engine/performance.py`: `processing_fps` tách khỏi FPS nguồn (dòng 41), p50/p95 bằng `np.percentile`, `resources()` chỉ đọc RSS/CPU của tiến trình và VRAM của torch, `psutil` là tùy chọn có `try/except ImportError` |
| 7 | AI Pipeline | PASS | `ai_engine/pipeline.py`: `ExitStack` đóng mọi tài nguyên kể cả khi `open()` lỗi giữa chừng (dòng 71-74), `reset()` mỗi nguồn, đo thời gian theo từng stage, `run()` là generator dùng `with VideoCapture(...)` nên luôn release |
| 8 | Demo Application | PASS | `ai_engine/demo.py`: nhóm nguồn loại trừ lẫn nhau bắt buộc (dòng 18-21), webcam chỉ mở khi `--webcam`, `--jsonl` mở chế độ `"x"` nên **từ chối ghi đè** (dòng 56), `finally` đóng sink và huỷ cửa sổ, mã thoát 130 cho Ctrl+C. Đã chạy thật, exit 0 |
| 9 | Dependencies | PASS | `pip check` sạch; chỉ một distribution cung cấp `cv2`; `requirements.txt` ghi rõ phải cài torch từ index chính thức trước; `requirements-lock.txt` 58 dòng |
| 10 | Unit test | PASS | 47 test logic/mock chạy trong 0.45s, không cần mô hình |
| 11 | Integration test | PASS | `test_pipeline.py` 80 dòng kiểm tra lifecycle, đường lỗi và cleanup; demo headless + JSONL đọc lại được |
| 12 | Regression test | PASS | Nhật ký ghi 3 lỗi đã sửa (`P1-STATE-001` copy `current_counts`, `P1-VIS-001` panel nền tối, `P1-MODEL-001` checksum) đều có regression kèm theo; tổng 50 test đều pass ở lượt của người kiểm tra |
| 13 | Benchmark | PASS | 10 scenario, protocol công bố đầy đủ (3 warm-up, 20 frame đo, không chạy song song), có JSON thô `PHASE_1_BENCHMARK_RAW.json`. Lượt spot-check độc lập tái hiện cùng bậc độ lớn |
| 14 | Quản lý tài nguyên | PASS | Mọi lớp đều là context manager và có `close()` idempotent; `ObjectDetector.close()` được gọi ngay trong `__init__` khi metadata lớp không hợp lệ (detector.py dòng 39-41) |
| 15 | Quyền riêng tư | PASS | `to_json()` chỉ serialize dataclass metadata, **không chứa ảnh/tensor** (`utils.py:24-33`); `pose_index` có docstring nói rõ không phải danh tính (`pose_result.py:1`); `SceneStatistics` là thống kê toàn cảnh, không theo người (`event_result.py:1`); không ghi video ở bất kỳ đường nào; không gọi mạng khi chạy |
| 16 | Chất lượng mã nguồn | PASS | 971 dòng/16 file, dataclass `frozen=True`, validate đầu vào tập trung ở `utils.py`, docstring tiếng Việt đúng NFR-01, không có `except: pass`, không có vòng import (`graphify cycles` sạch) |
| 17 | Tài liệu Obsidian | PASS | 11 tài liệu riêng Phase 1 + 11 note kiến thức mới; `PHASE_1_RESULTS.md` phân biệt rõ test mock với smoke mô hình thật và liệt kê phần **chưa** kiểm thử |

---

## 4. Lỗi và hạn chế phát hiện được

### P1R-001 — `dropped_frames` gộp lẫn frame bỏ chủ ý với frame mất thật

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Medium** |
| Phase | 1 |
| File / vị trí | `ai_engine/temporal_analyzer.py:39`; liên quan `ai_engine/pipeline.py:122` |
| Nguyên nhân | `self._dropped += frame_index - self._last_index - 1`. Khi `pipeline.run(..., frame_step=N)` chỉ `yield` mỗi N frame, `frame_index` nhảy N bước mỗi lần, nên hiệu số luôn dương dù không frame nào bị mất |
| Ảnh hưởng | `SceneStatistics.dropped_frames` là chỉ số sức khoẻ pipeline; khi lấy mẫu thưa, nó báo mất frame không có thật. Nếu Phase 2 đưa trường này lên Dashboard thì giao diện hiển thị số liệu sai lệch |
| Cách tái hiện | Chạy demo với `--frame-step 2` trên clip 8 frame: index xử lý là `[0,2,4,6]` và `dropped_frames` = 3 dù nguồn không mất frame nào. Chính `docs/07_Testing/PHASE_1_RESULTS.md:42-43` ghi lại hiện tượng này như kết quả mong đợi |
| Đề xuất sửa | Truyền `frame_step` vào `TemporalAnalyzer` và trừ bước lấy mẫu, hoặc tách thành hai trường `sampled_step` và `dropped_frames`. Không đổi ngữ nghĩa khi `frame_step = 1` |
| Agent chịu trách nhiệm | **Codex** |

### P1R-002 — AI Engine chưa có vòng đời sự kiện

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Medium** (là khoảng trống tích hợp, không phải lỗi trong phạm vi Phase 1) |
| Phase | 1 → 2 |
| File / vị trí | `ai_engine/event_result.py` (chỉ có `SceneStatistics`), `ai_engine/pipeline.py:110-112` |
| Nguyên nhân | Phạm vi Phase 1 dừng ở quan sát theo frame và thống kê theo cửa sổ. Không có `event_id`, không có khoảng `start/end_offset_ms`, không có trạng thái xem xét |
| Ảnh hưởng | Hợp đồng WebSocket trong [[API_CONTRACT]] và toàn bộ trang Event History của Phase 3 cần dòng sự kiện có ID. Không thể nối thẳng Phase 1 vào Phase 3 |
| Cách tái hiện | Đọc JSONL do demo sinh ra: khoá cấp 1 chỉ gồm `frame_index, timestamp, detections, pose_results, scene_statistics, processing_time, fps, frame_size, detection_enabled, pose_enabled` |
| Đề xuất sửa | Backend Phase 2 xây bộ gom sự kiện như chính Codex đề xuất ở `docs/02_Architecture/PHASE_1_CONTRACT_PROPOSALS.md:34-39`. Không phát mỗi `PipelineResult` thành một `event.created` |
| Agent chịu trách nhiệm | **Codex** (Backend Phase 2), có xác nhận hợp đồng của ChatGPT |

### P1R-003 — Timestamp giả định CFR, VFR chưa hỗ trợ

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Low** (đã được công bố) |
| Phase | 1 |
| File / vị trí | `ai_engine/video_capture.py:98` |
| Nguyên nhân | Với nguồn tệp, `timestamp = self._index / self.fps`; FPS lấy một lần lúc mở. Video VFR sẽ lệch mốc thời gian |
| Ảnh hưởng | Mốc `offset_ms` của sự kiện tương lai sẽ lệch trên video VFR; chưa ảnh hưởng gì ở Phase 1 vì chỉ dùng clip tổng hợp CFR |
| Cách tái hiện | Chưa tái hiện được — không có clip VFR trong kho. Ghi nhận theo mã nguồn và theo công bố của Codex trong `docs/06_Logs/PHASE_1_BUGS.md` |
| Đề xuất sửa | Đọc PTS thật qua `CAP_PROP_POS_MSEC` khi khả dụng và ghi cờ `fps_is_estimated` ra kết quả |
| Agent chịu trách nhiệm | **Codex** |

### P1R-004 — EOF và lỗi decoder giữa luồng không phân biệt được

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Low** (giới hạn của OpenCV, đã chú thích trong mã) |
| Phase | 1 |
| File / vị trí | `ai_engine/video_capture.py:97` |
| Nguyên nhân | `cv2.VideoCapture.read()` trả `False` cho cả hai trường hợp |
| Ảnh hưởng | Một video hỏng giữa chừng bị coi là kết thúc bình thường; thống kê phiên sẽ thiếu phần đuôi mà không báo lỗi |
| Cách tái hiện | Cần clip hỏng có chủ ý; chưa tạo trong lượt nghiệm thu này |
| Đề xuất sửa | Đối chiếu số frame đọc được với `CAP_PROP_FRAME_COUNT` khi giá trị này đáng tin, và trả cảnh báo khi lệch |
| Agent chịu trách nhiệm | **Codex** |

### P1R-005 — Mục lỗi `P1-ENV-001` không còn tái hiện

| Mục | Nội dung |
| --- | --- |
| Mức độ | **Low** (vệ sinh tài liệu) |
| Phase | 1 |
| File / vị trí | `docs/06_Logs/PHASE_1_BUGS.md`, dòng mô tả `P1-ENV-001` |
| Nguyên nhân | Lỗi `uv trampoline failed to canonicalize script path` xảy ra trong khoảng thời gian Graphify đang được cài đặt và `uv tool update-shell` chưa có hiệu lực ở shell của Codex |
| Ảnh hưởng | Nhật ký lỗi đang mô tả một trở ngại không còn tồn tại; phiên sau có thể bỏ qua Graphify không cần thiết |
| Cách tái hiện | Không tái hiện được. `graphify query "video capture"` chạy trong chính worktree `feature/ai-engine` trả về 36 node bình thường |
| Đề xuất sửa | Chạy lại `graphify update .` trong worktree và đóng `P1-ENV-001` kèm bằng chứng lượt chạy mới |
| Agent chịu trách nhiệm | **Codex** |

### Không phải lỗi — đã kiểm tra và xác nhận đúng

- Trọng số mô hình 11 MB **không** lọt vào Git (`.gitignore` dòng 30 và 34 chặn `*.pt`, `*.task`).
- Không có vòng import (`graphify cycles` → `No circular import dependencies detected.`).
- Accuracy chưa đo là **đúng phạm vi**: chưa có dataset gán nhãn, và `PHASE_1_BENCHMARK.md:81-87` nêu rõ chưa tính precision/recall/F1/mAP thay vì đưa số liệu giả.
- Webcam thật và cửa sổ GUI thật chưa kiểm thử — Codex công bố rõ, không ghi thành đã thử.

---

## 5. Những gì KHÔNG được kiểm thử trong lượt nghiệm thu này

Ghi rõ để không ai đọc nhầm thành đã xác minh:

- Webcam thật (`--webcam`) và tương tác phím q/Esc trên cửa sổ OpenCV.
- Video VFR và video hỏng giữa luồng.
- Độ chính xác trên dataset gán nhãn; cảnh nhiều người thật; che khuất thật.
- GPU cho MediaPipe Pose (chỉ chạy CPU).
- Benchmark đầy đủ 10 scenario × 20 frame; người kiểm tra chỉ chạy 2 scenario × 10 frame để đối chiếu bậc độ lớn.

---

## 6. Liên quan

[[PHASE_3_REVIEW]], [[PARALLEL_DEVELOPMENT_REVIEW]], [[INTEGRATION_GAP_ANALYSIS]],
[[API_CONTRACT]], [[ARCHITECTURE]], [[DATA_FLOW]], [[REQUIREMENTS]], [[TECH_STACK]],
[[BUGS]], [[LIMITATIONS]], [[EVALUATION]], [[PHASE_0_ACCEPTANCE_REPORT]].

Tài liệu nguồn của Phase 1 (trong worktree `feature/ai-engine`):
`docs/05_Tasks/PHASE_1_TASKS.md`, `docs/06_Logs/PHASE_1_HANDOFF.md`,
`docs/07_Testing/PHASE_1_RESULTS.md`, `docs/07_Testing/PHASE_1_BENCHMARK.md`,
`docs/02_Architecture/PHASE_1_CONTRACT_PROPOSALS.md`, `docs/02_Architecture/AI_ENGINE_ARCHITECTURE.md`.
