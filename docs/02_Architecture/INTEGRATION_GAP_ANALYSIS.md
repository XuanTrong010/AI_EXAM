---
title: "Phân tích khoảng trống tích hợp AI Engine ↔ Frontend"
type: architecture
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - architecture
  - integration
  - review
---

# Phân tích khoảng trống tích hợp AI Engine ↔ Frontend

Người lập: Claude Code, trong lượt nghiệm thu độc lập Phase 1 và Phase 3 ngày 2026-12-01.
Tài liệu này **không** thay đổi [[API_CONTRACT]]; nó liệt kê khoảng cách thực tế giữa hai nhánh
đang phát triển song song và những gì Backend Phase 2 phải xây để nối chúng lại.

Mọi so sánh dưới đây dựa trên **dữ liệu thật**: JSON do `python -m ai_engine.demo --mode combined`
sinh ra trên máy này, đối chiếu với `frontend/src/types/domain.ts` và `frontend/src/types/api.ts`.

> **Mốc chụp trạng thái: 2026-12-01, 15:39–15:55.**
> Tại thời điểm bắt đầu rà soát, `backend/app/` chỉ có `main.py` (26 dòng, duy nhất `GET /health`).
> Đến cuối lượt rà soát, worktree `feature/ai-engine` đã xuất hiện thêm `ai_adapter.py`, `catalog.py`,
> `config.py`, `database.py`, `errors.py`, `models.py`, `repositories.py`, `schemas.py`, `services.py`,
> `websocket.py`, `worker.py` — tức **Codex đã bắt đầu Backend Phase 2 trong lúc rà soát diễn ra**.
> Tài liệu này mô tả khoảng trống **tại mốc chụp** và chưa xét phần Backend đang được viết.
> Trước khi dùng làm đầu vào cho Phase 2, cần đối chiếu lại với mã Backend mới nhất: một số mục
> `INT-00x` dưới đây có thể đã được xử lý.

---

## 1. Hai lớp dữ liệu phải phân biệt

| Lớp | Là gì | Ai sở hữu | Được phép đổi |
| --- | --- | --- | --- |
| **Nội bộ AI Engine** | `PipelineResult.to_json()` — quan sát theo từng frame | Codex / Phase 1 | Đổi tự do, không ràng buộc hợp đồng công khai |
| **Giao diện Backend công khai** | REST `/api/v1/*` + WebSocket `/ws/v1/*` theo [[API_CONTRACT]] | Backend / Phase 2 | Chỉ đổi khi owner Backend và Frontend cùng thống nhất |
| **Mô hình hiển thị Frontend** | `domain.ts` — camelCase, phục vụ React | Antigravity / Phase 3 | Đổi tự do, miễn ánh xạ được từ lớp công khai |

Nguyên tắc: **AI Engine không bao giờ nói chuyện trực tiếp với Frontend.** Backend Phase 2 là lớp
dịch duy nhất. Điều này đã được cả hai bên tôn trọng: `ai_engine/` không có khái niệm `session_id`,
`frontend/` không import gì từ `ai_engine/`.

---

## 2. Cấu trúc thật mà AI Engine đang trả

Chụp từ một dòng JSONL thật (`--mode combined` trên ảnh CGI, YOLO thật + Pose thật):

```json
{
  "frame_index": 0,
  "timestamp": 0.0,
  "detections": [
    { "class_id": 0, "class_name": "person", "confidence": 0.9001314640045166,
      "bbox": [152.488, 16.312, 1080.633, 1236.748],
      "frame_index": 0, "timestamp": 0.0 }
  ],
  "pose_results": [
    { "pose_index": 0,
      "landmarks": [ { "index": 0, "x": 0.498, "y": 0.095, "z": -0.722,
                       "visibility": 0.99997, "presence": 0.99992 } ],
      "frame_index": 0, "timestamp": 0.0 }
  ],
  "scene_statistics": {
    "current_counts": { "person": 1 },
    "window_mean_counts": { "person": 1.0 },
    "appearance_duration_s": {},
    "observed_duration_s": 0.0,
    "unknown_gap_s": 0.0,
    "dropped_frames": 0,
    "window_s": 5.0
  },
  "processing_time": {
    "read_ms": …, "preprocess_ms": …, "detection_ms": …, "pose_ms": …,
    "postprocess_ms": …, "visualization_ms": …, "total_ms": …,
    "yolo_preprocess_ms": …, "yolo_inference_ms": …, "yolo_postprocess_ms": …
  },
  "fps": 0.2824726697085859,
  "frame_size": [1254, 1254],
  "detection_enabled": true,
  "pose_enabled": true
}
```

Điểm quan trọng: **không có `event_id`, không có `session_id`, không có `review_status`,
không có mốc thời gian tuyệt đối.** Đây là quan sát theo frame, không phải sự kiện.

---

## 3. Đối chiếu từng trường

| # | Hạng mục | AI Engine (Phase 1) | Frontend (Phase 3) | Khoảng cách | Mức |
| --- | --- | --- | --- | --- | --- |
| 1 | **Quy ước đặt tên** | `snake_case`: `frame_index`, `class_name`, `scene_statistics` | `camelCase`: `frameIndex`, `eventType`, `startOffsetMs`. Riêng `WebSocketEventEnvelope` (`domain.ts:255-268`) dùng `snake_case` | Backend trả `snake_case` theo [[API_CONTRACT]]; Frontend tự ánh xạ trong `realApiService.ts`. Envelope WS đã khớp sẵn | Thấp |
| 2 | **Bounding box** | `bbox: [x1, y1, x2, y2]` — **xyxy, đơn vị pixel** trên frame **sau resize** (`detection_result.py:14,22-25`) | `bboxNormalized: [x, y, width, height]` và `DetectionBox {x, y, width, height}` — **xywh, chuẩn hoá [0..1]** (`domain.ts:79, 104-114`) | **Khác cả định dạng, cả đơn vị, cả hệ quy chiếu.** Cần chuyển: `x = x1/W`, `y = y1/H`, `w = (x2-x1)/W`, `h = (y2-y1)/H` với `W,H` lấy từ `frame_size` | **Cao** |
| 3 | **Mốc thời gian trong video** | `timestamp` — **giây**, float, tính từ đầu nguồn | `startOffsetMs` / `endOffsetMs` — **mili giây**, số nguyên | `offset_ms = round(timestamp * 1000)`. Codex đã đề xuất đúng công thức này | Trung bình |
| 4 | **Thời gian tuyệt đối** | Không có | `occurredAt`, `startedAt`, `reviewedAt` — chuỗi ISO-8601 | Backend phải tự sinh từ `session.started_at + offset_ms`. AI Engine cố ý không dùng đồng hồ hệ thống | Trung bình |
| 5 | **Confidence** | float [0,1], validate chặt (`detection_result.py:20`) | `confidence: number` [0,1]; hiển thị `formatConfidence` | Khớp. Cả hai phía đều ghi rõ **không phải xác suất gian lận** | — |
| 6 | **Nhãn lớp** | COCO thật: `person`, `cell phone`, `book`, `laptop`, `backpack`, `bottle` (`config.py:8`) | `DetectedObjectInfo.label` là chuỗi tự do; dữ liệu mock dùng đúng `cell phone`, `person`, `book` | Khớp ở mức chuỗi. Backend nên trả nguyên nhãn COCO và để Frontend lo phần hiển thị | Thấp |
| 7 | **Loại sự kiện** | **Không tồn tại** | `ObservationEventType`: `phone_visible`, `object_near_desk`, `head_turn_sustained`, `hand_occlusion_region`, `multiple_persons_in_frame`, `unknown` | AI Engine không suy ra loại sự kiện nào. Backend phải định nghĩa quy tắc gom từ detection + pose + thời gian | **Cao** |
| 8 | **Vòng đời sự kiện** | Chỉ `SceneStatistics` theo cửa sổ | `ObservationEvent` có `eventId`, khoảng `start/endOffsetMs`, `reviewStatus`, `reviewerNote`, `reviewedAt`, `modelVersion` | Thiếu toàn bộ tầng gom sự kiện, cấp ID, khử trùng và lưu lịch sử | **Cao** |
| 9 | **FPS** | `fps` = `processing_fps` (FPS **xử lý**, khác FPS nguồn) | `avgFps`, `fps`, `PerformancePoint.fps` | Khớp về đơn vị. Phải giữ nhãn "FPS xử lý" để không lẫn với FPS nguồn | Thấp |
| 10 | **Latency** | `processing_time.total_ms`; `PerformanceMonitor.summary()` có `mean/p50/p95_latency_ms` | `latencyMs` và `inferenceMs` tách riêng | Ánh xạ: `latencyMs ← total_ms`, `inferenceMs ← yolo_inference_ms`. Dữ liệu đã có sẵn | Thấp |
| 11 | **Session ID** | **Không có khái niệm phiên** | Bắt buộc ở mọi thực thể | Backend cấp UUID khi tạo phiên và gắn vào mọi bản ghi | Trung bình |
| 12 | **Điểm khớp pose** | 33 landmark: `index` (số), `x`,`y`,`z` chuẩn hoá, `visibility`, `presence` | `PoseKeypoint {id, name, x, y, visibility}` — **có tên**, **không có z, không có presence** | Cần bảng ánh xạ index → tên MediaPipe (33 điểm). `z` và `presence` bị mất khi dịch — cần quyết định có giữ hay không | Trung bình |
| 13 | **Hệ toạ độ pose** | Chuẩn hoá [0,1] theo frame | Chuẩn hoá [0,1] | **Khớp sẵn** — chỉ bbox mới lệch | — |
| 14 | **Định dạng JSON** | `to_json()` với `allow_nan=False`, `ensure_ascii=False` | JSON UTF-8 | Khớp. `allow_nan=False` bảo đảm không sinh `NaN`/`Infinity` làm hỏng JSON chuẩn | — |
| 15 | **Trạng thái lỗi** | Ngoại lệ Python: `ValueError`, `OSError`, `RuntimeError`, `FileNotFoundError` | `ApiClientError {code, status, isTimeout, isAborted}`; [[API_CONTRACT]] dự thảo `{"error":{"code","message"}}` | Backend phải ánh xạ ngoại lệ sang mã lỗi HTTP và bao lỗi theo dự thảo. Chưa có bảng ánh xạ nào được thống nhất | Trung bình |
| 16 | **Tên mô hình** | `yolo26n.pt`, `pose_landmarker_lite.task` | `yolov8n-sim-demo`, `yolov8s-sim-demo`, `yolov8n-pose-sim-demo` | Hai từ vựng khác hẳn. Xem `P3R-001` trong [[PHASE_3_REVIEW]] | Trung bình |
| 17 | **Thiết bị xử lý** | `"cpu"` hoặc `"0"` / `"cuda:0"` (`detector.py:24-27`) | `'cpu' \| 'gpu'` | Backend dịch `gpu` → chỉ số GPU thật, và từ chối khi CUDA không khả dụng | Thấp |
| 18 | **Kích thước ảnh vào** | Bội số của 32, tối thiểu 32 (`config.py:44-45`) | `320 \| 416 \| 640 \| 1280` | **Khớp** — cả bốn giá trị đều là bội số của 32 | — |
| 19 | **Cờ module tắt** | `detection_enabled`, `pose_enabled` phân biệt "module tắt" với "không quan sát được gì" | Không có khái niệm tương đương | Backend nên giữ cờ này để giao diện không hiển thị "0 phát hiện" khi module đơn giản là đang tắt | Thấp |
| 20 | **CORS** | — | Gọi từ origin `http://localhost:5173` | Backend Phase 0 **không có** middleware CORS — đã chứng minh bằng thực nghiệm | **Cao** |

---

## 4. Khoảng trống phải xử lý, theo mức ưu tiên

### INT-001 — Backend không có CORS (Cao)

| Mục | Nội dung |
| --- | --- |
| Phase liên quan | 0 → 2 |
| File / vị trí | `backend/app/main.py` — toàn tệp 26 dòng, không có `CORSMiddleware` |
| Nguyên nhân | Phase 0 chỉ làm `/health`, chưa có client trình duyệt nào |
| Mức độ ảnh hưởng | Live API Mode của Frontend **không thể hoạt động**, kể cả khi mọi endpoint khác đã sẵn sàng |
| Cách tái hiện | Bật `uvicorn backend.app.main:app --host 127.0.0.1 --port 8000`; mở Frontend ở `http://localhost:5173`; Settings → Live API Mode → "Kiểm tra kết nối (/health)". Console báo: `blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present` |
| Đề xuất sửa | Thêm `CORSMiddleware` với `allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"]`, chỉ bật ở cấu hình phát triển cục bộ, không dùng `allow_origins=["*"]` |
| Agent chịu trách nhiệm | **Codex** (Backend). Antigravity đã dự báo đúng tại [[PHASE_3_CONTRACT_PROPOSALS]] mục 3.4 |

### INT-002 — Thiếu tầng gom sự kiện (Cao)

| Mục | Nội dung |
| --- | --- |
| Phase liên quan | 1 → 2 |
| File / vị trí | `ai_engine/event_result.py` (chỉ có `SceneStatistics`); cần module mới ở `backend/` |
| Nguyên nhân | Phase 1 cố ý dừng ở quan sát theo frame; Phase 3 cố ý giả lập sự kiện bằng Mock |
| Mức độ ảnh hưởng | Không có sự kiện thì Event History, Reports và WebSocket đều không có dữ liệu thật. Đây là khoảng trống lớn nhất giữa hai phase |
| Cách tái hiện | So JSONL demo (không có `event_id`) với `ObservationEvent` trong `domain.ts:82-97` |
| Đề xuất sửa | Backend Phase 2 xây bộ gom: cửa sổ thời gian + ngưỡng + hysteresis + cooldown (đã mô tả ở [[DATA_FLOW]] bước 5), cấp `event_id` dạng UUID, khử trùng theo `event_id`, lưu vào bảng `events` của [[DATABASE]] rồi mới phát `event.created`. **Không** phát mỗi `PipelineResult` thành một sự kiện |
| Agent chịu trách nhiệm | **Codex**, hợp đồng do **ChatGPT** chốt |

### INT-003 — Bounding box khác định dạng, đơn vị và hệ quy chiếu (Cao)

| Mục | Nội dung |
| --- | --- |
| Phase liên quan | 1 ↔ 3 |
| File / vị trí | `ai_engine/detection_result.py:14`; `frontend/src/types/domain.ts:79` và `:104-114` |
| Nguyên nhân | Engine giữ pixel để phục vụ overlay OpenCV; Frontend cần chuẩn hoá để overlay HTML co giãn theo `ResizeObserver` |
| Mức độ ảnh hưởng | Nếu adapter sai, hộp sẽ lệch vị trí hoặc sai kích thước — lỗi hiển thị khó phát hiện vì vẫn "có hộp" |
| Cách tái hiện | JSON thật: `"bbox": [152.488, 16.312, 1080.633, 1236.748]` với `"frame_size": [1254, 1254]`. Frontend mong đợi 4 số trong `[0,1]` |
| Đề xuất sửa | Backend chuyển đổi và trả `bbox_normalized: [x, y, w, h]`. **Phải kiểm thử**: resize đổi kích thước, ảnh không vuông, hộp chạm biên. Ghi rõ trong [[API_CONTRACT]] rằng toạ độ công khai là xywh chuẩn hoá, không phải xyxy pixel |
| Agent chịu trách nhiệm | **Codex** (viết adapter), **Antigravity** (xác nhận quy ước xywh) |

### INT-004 — Đơn vị thời gian và mốc tuyệt đối (Trung bình)

Giây → mili giây, và Backend phải sinh `occurred_at` từ `session.started_at + offset_ms`.
Quy ước của [[API_CONTRACT]] (ISO-8601 UTC có hậu tố `Z`, `offset_ms` tính từ đầu video) đã đúng;
chỉ cần triển khai. Agent: **Codex**.

### INT-005 — Thiếu định danh phiên trong AI Engine (Trung bình)

Backend cấp `session_id` (UUID) và gắn vào mọi bản ghi. AI Engine giữ nguyên thiết kế không biết
phiên — đây là lựa chọn đúng, không cần sửa. Agent: **Codex**.

### INT-006 — Ánh xạ điểm khớp pose (Trung bình)

Engine trả `index` 0–32; Frontend cần `name`. Cần bảng ánh xạ 33 điểm của MediaPipe Pose và quyết
định có đưa `z` + `presence` vào hợp đồng công khai hay bỏ. Khuyến nghị: **bỏ `z`** ở lớp công khai
Phase 2 vì giao diện 2D không dùng, nhưng ghi rõ trong [[API_CONTRACT]] là đã lược bỏ có chủ ý.
Agent: **Codex** đề xuất, **ChatGPT** chốt.

### INT-007 — Bảng ánh xạ lỗi chưa tồn tại (Trung bình)

Ngoại lệ Python → mã lỗi HTTP + thân `{"error":{"code","message"}}`. Gợi ý tối thiểu:
`FileNotFoundError` → 404 `SOURCE_NOT_FOUND`; `ValueError` → 422 `VALIDATION_ERROR`;
`RuntimeError` (pipeline chưa mở) → 503 `PROCESSOR_NOT_READY`; nguồn không mở được → 409 `SOURCE_UNAVAILABLE`.
Frontend đã sẵn sàng tiêu thụ nhờ `ApiClientError`. Agent: **Codex**.

### INT-008 — Kiểm tra `video_source` phải chuyển về phía máy chủ (Trung bình)

Xem `P3R-002` trong [[PHASE_3_REVIEW]]. Agent: **Codex**.

### INT-009 — Worker AI không được chặn event loop (Trung bình)

`AIPipeline.process_frame` là đồng bộ và tốn 95–180 ms mỗi frame trên CPU (đo thật ở
[[PHASE_1_REVIEW]] mục 2). Gọi thẳng trong handler FastAPI sẽ chặn toàn bộ API. Phải chạy trong
tiến trình/luồng riêng với hàng đợi **hữu hạn**, đúng định hướng ở [[ARCHITECTURE]] dòng 26-27.
Codex đã tự nêu rủi ro này. Agent: **Codex**.

---

## 5. Danh sách API mà Backend cần triển khai

Gộp từ [[API_CONTRACT]] (dự thảo sẵn có), đề xuất Phase 3 và nhu cầu thực tế quan sát được khi
chạy giao diện. Cột "Nguồn" cho biết ai yêu cầu.

| # | Endpoint | Mục đích | Nguồn | Ưu tiên |
| --- | --- | --- | --- | --- |
| 1 | `GET /health` | Đã có. **Bổ sung CORS** | Hiện có | **Bắt buộc** |
| 2 | `POST /api/v1/sessions` | Tạo phiên; kiểm tra consent và allowlist nguồn | API_CONTRACT | **Bắt buộc** |
| 3 | `GET /api/v1/sessions` | Danh sách có `search`, `status`, `page`, `page_size` | Phase 3 | **Bắt buộc** |
| 4 | `GET /api/v1/sessions/{id}` | Chi tiết phiên | API_CONTRACT | **Bắt buộc** |
| 5 | `PATCH /api/v1/sessions/{id}` | Sửa tên, mô hình, ghi chú | Phase 3 | Cao |
| 6 | `POST /api/v1/sessions/{id}/stop` | Dừng và giải phóng tài nguyên | API_CONTRACT | **Bắt buộc** |
| 7 | `GET /api/v1/sessions/{id}/events` | Lịch sử sự kiện của một phiên | API_CONTRACT | **Bắt buộc** |
| 8 | `GET /api/v1/events` | Sự kiện toàn cục có lọc `session_id`, `event_type`, `review_status`, `search` | Phase 3 | Cao |
| 9 | `PATCH /api/v1/events/{id}/review` | Cập nhật 4 trạng thái xem xét + ghi chú | API_CONTRACT | **Bắt buộc** |
| 10 | `GET /api/v1/sessions/{id}/frame?offset_ms=` | Metadata detection/pose theo mốc, **toạ độ chuẩn hoá** | Phase 3 | Cao |
| 11 | `GET /api/v1/dashboard/summary` | KPI tổng quan | Phase 3 | Trung bình |
| 12 | `GET /api/v1/analytics/performance` | Chuỗi FPS/Latency/Inference, thống kê lớp, telemetry nullable, `real_evaluation_results` rỗng khi chưa có benchmark | Phase 3 | Trung bình |
| 13 | `GET /api/v1/reports` và `GET /api/v1/reports/{session_id}` | Báo cáo kỹ thuật theo phiên | Phase 3 | Trung bình |
| 14 | `GET /api/v1/models` | Danh sách mô hình **thật** kèm nhãn hiển thị | Phát sinh từ `P3R-001` | Trung bình |
| 15 | `WS /ws/v1/sessions/{session_id}` | `event.created`, `session.status`, `metrics.tick`; khử trùng theo `event_id` | API_CONTRACT + Phase 3 | Cao |
| 16 | `GET /api/v1/reports/{id}/pdf` | Xuất PDF phía máy chủ | Phase 3 (Phase 4) | Thấp |

Quy ước phân trang cần thống nhất một lần cho tất cả: Frontend dùng
`{ items, total, page, pageSize, totalPages }` (`types/api.ts:23-29`), [[API_CONTRACT]] đang nói
`limit 1..100, cursor`. **Hai kiểu này không tương thích** — phải chọn một trước khi viết endpoint.

---

## 6. Mức độ sẵn sàng tích hợp

| Thành phần | Sẵn sàng | Nhận định |
| --- | --- | --- |
| AI Engine → Backend | **Cao** | API Python rõ ràng, có context manager, JSON thuần metadata, đã đề xuất mapping. Backend chỉ cần gọi `AIPipeline` trong worker riêng |
| Backend → Frontend | **Thấp** | Mới có `/health`, thiếu 15 endpoint, thiếu CORS, thiếu DB, thiếu WS |
| Frontend → Backend | **Cao** | `ExamGuardApiClient` là interface thống nhất; `RealApiService` đã viết sẵn; chỉ cần đổi `VITE_USE_MOCK_API=false` và ánh xạ trường |
| AI Engine ↔ Frontend (trực tiếp) | **Không áp dụng** | Theo thiết kế, hai bên không nói chuyện trực tiếp |

**Kết luận:** nút thắt duy nhất là Backend Phase 2. Hai nhánh song song đều ở tư thế sẵn sàng, không
bên nào chặn bên nào, và không bên nào phải viết lại kiến trúc. Thứ tự hợp lý cho Phase 2:
CORS → mô hình dữ liệu + SQLite → bộ gom sự kiện → REST → WebSocket → adapter toạ độ/đơn vị.

---

## 7. Liên quan

[[PHASE_1_REVIEW]], [[PHASE_3_REVIEW]], [[PARALLEL_DEVELOPMENT_REVIEW]],
[[API_CONTRACT]], [[ARCHITECTURE]], [[DATA_FLOW]], [[DATABASE]], [[PHASE_3_CONTRACT_PROPOSALS]],
[[REQUIREMENTS]], [[ROADMAP]], [[BACKLOG]].

Tài liệu nguồn phía Phase 1 (worktree `feature/ai-engine`):
`docs/02_Architecture/PHASE_1_CONTRACT_PROPOSALS.md`, `docs/02_Architecture/AI_ENGINE_ARCHITECTURE.md`.
