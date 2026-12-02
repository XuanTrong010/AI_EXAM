# Backend — Phase 2

FastAPI + SQLAlchemy/SQLite + WebSocket, dành cho nghiên cứu **cục bộ một máy**.
Chưa có xác thực/phân quyền; chỉ bind loopback, một process Uvicorn và một phiên AI đang xử lý.
Không triển khai công khai. Không nhận dạng danh tính, cảm xúc, ý định hay điểm gian lận.

## Cài và khởi tạo trên Windows

Chạy tại gốc checkout hiện tại. Python 3.11 là phiên bản đã kiểm tra.

```powershell
# Máy mới: py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-lock.txt
.\.venv\Scripts\python.exe -m pip check
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
.\.venv\Scripts\python.exe -X utf8 -m backend.init_db
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log
```

Lock Backend gồm 26 dependency Backend/test, **không gồm AI**. Môi trường worktree hiện tại đã có AI.
Máy mới muốn xử lý thật: cài AI theo `ai_engine/README.md` và tải model bằng lệnh chủ động của Phase 1.
Không nâng cấp tùy ý thư viện AI hoặc cài OpenCV contrib chồng lên OpenCV đang chạy.

Startup tự khởi tạo schema v1 nếu database mới, giữ dữ liệu tương thích. Lệnh init riêng cũng làm được điều đó.
Database có bảng không quản lý/version khác sẽ bị từ chối; không tự drop, migrate hay xóa file.
Chỉ một Backend được giữ process lock database; không bật nhiều Uvicorn worker hoặc reload trong khi xử lý AI.
Ctrl+C dừng server, yêu cầu worker dừng sau lượt inference hiện tại và đóng tài nguyên.

Cấu hình `.env.example`: `AEG_DATA_DIR`, `AEG_SOURCE_ROOT`, `AEG_MODEL_ROOT`, `AEG_CORS_ORIGINS`,
`AEG_WEBCAM_ENABLED`, `AEG_MAX_SOURCE_BYTES`. Đường dẫn tương đối tính từ gốc repository, không phụ thuộc cwd.
Mặc định DB ở `.tools/backend`, nguồn ở `.tools/sources`, model ở `ai_engine/models`.
CORS chỉ cho localhost/127.0.0.1:5173, không wildcard, không credentials.
Không bật access log chứa URL/query nghiên cứu; logger ứng dụng chỉ ghi loại lỗi, không body/nguồn/ghi chú/traceback.

## Swagger và kiểm tra nhanh

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
- OpenAPI: http://127.0.0.1:8000/openapi.json
- Health: http://127.0.0.1:8000/health → `{"status":"ok","service":"ai-exam-guard"}`.

Health chỉ kiểm tra tiến trình, không chứng minh model hoặc dữ liệu đã sẵn sàng. Xem `/api/v1/models`.
`backend/openapi.json` là bản xuất schema của phiên bản bàn giao; `/openapi.json` phản ánh app đang chạy.

## Chuẩn bị nguồn và tạo phiên

Server không nhận đường dẫn hệ thống tùy ý hoặc URL. Người vận hành tự đặt video mô phỏng/có đồng ý
trong thư mục nguồn cấu hình; API chỉ nhận định danh tương đối và kiểm tra resolve/đuôi/kích thước.
Không có endpoint upload hoặc tải model từ URL người dùng. Ví dụ fixture CGI cục bộ từ Phase 1:

```powershell
New-Item -ItemType Directory -Path .tools/sources -Force | Out-Null
# Chỉ làm nếu fixture CGI có sẵn; không ghi đè nguồn có cùng tên.
if (-not (Test-Path .tools/sources/demo.avi)) {
    Copy-Item .tools/fixtures/synthetic_person.avi .tools/sources/demo.avi
}
Invoke-RestMethod http://127.0.0.1:8000/api/v1/sources
Invoke-RestMethod http://127.0.0.1:8000/api/v1/models
$body = @{
    name = 'Diễn tập CGI'; videoSource = 'demo.avi'; consentConfirmed = $true
    modelName = 'combined'; computeDevice = 'cpu'
    config = @{ modelName = 'combined'; detectionEnabled = $true; poseEnabled = $true; inputImageSize = 320 }
} | ConvertTo-Json -Depth 5
$session = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/v1/sessions -ContentType application/json -Body $body
$session.sessionId
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/v1/sessions/$($session.sessionId)/start" -ContentType application/json -Body '{}'
Invoke-RestMethod "http://127.0.0.1:8000/api/v1/sessions/$($session.sessionId)"
Invoke-RestMethod -Method Post "http://127.0.0.1:8000/api/v1/sessions/$($session.sessionId)/stop"
```

Tạo phiên trả 201 với `created`, chưa mở nguồn/model. Start trả 202 với `starting`; sau nạp model là `running`.
Stop trả 200, có thể còn `stopping`; chờ REST/WS xác nhận `completed` trước bắt đầu phiên khác.
EOF cũng completed; `stopReason` phân biệt user/eof; lỗi AI là failed. Phiên đã kết thúc không chạy lại;
tạo phiên mới để giữ cấu hình/thí nghiệm riêng. Không tự bật webcam: cần cấu hình server bật,
`sourceType=webcam`, `videoSource=webcam:0` và body start `{ "activateWebcam": true }`.
Webcam thật chưa được kiểm thử trong lượt này.

## API và quy ước dữ liệu

Các schema chính thức của bản triển khai được sinh từ Pydantic trong OpenAPI. `/health` và WS
`event.created` giữ hợp đồng cũ. Các bổ sung nằm trong tài liệu proposal Phase 2, chưa thay API_CONTRACT chung.
REST dùng camelCase để phù hợp RealApiService; request cũng chấp nhận tên snake_case của field.
Review nhận `review_status/reviewer_note` đúng adapter hiện có. Query dùng snake_case.

- Danh sách phiên: `search`, `status`, `page`, `page_size`, `sort=created_at|name|status`, `order=asc|desc`, `since`, `until`.
- Sự kiện: `/api/v1/events` hoặc `/api/v1/sessions/{id}/events`, lọc `session_id/event_type/review_status/search`, sort theo `occurred_at/start_offset_ms/confidence`.
- Sự kiện chấp nhận `limit` hoặc `page_size` trong1..100, có page và cursor; khác nhau khi cùng truyền thì422.
  Cursor buộc giữ nguyên bộ lọc/size; là tiếp trang theo offset, không là snapshot bất biến khi dữ liệu đang tăng.
- Pagination: `{items,total,page,pageSize,totalPages}`, sự kiện thêm `nextCursor`; trang vượt cuối trả items rỗng.
- Timestamp tuyệt đối là UTC có `Z`; `since/until` phải có múi giờ. Offset là mili giây từ đầu nguồn.
  `occurredAt` là lúc Backend chốt quan sát theo đồng hồ xử lý, không suy ra giờ quay gốc của video.
- `/api/v1/metrics`: dữ liệu thật đã thu, có processingTime/queueWaitMs/backendProcessingMs/workerProcessingMs và sampling.
- `/api/v1/dashboard/summary`, `/api/v1/analytics/performance`: chỉ tổng hợp dữ liệu DB; không có dữ liệu thì null/mảng rỗng/hasData=false.
- `/api/v1/settings` GET/PATCH: mặc định cho phiên mới; snapshot phiên đã tạo không đổi. Chặn đổi khi có phiên hoạt động.
  Cờ privacy chỉ chấp nhận không lưu video/không upload/không nhận dạng/không lưu landmark.
- `/api/v1/reports`, `/api/v1/reports/{sessionId}`, `.../{sessionId}/export?format=csv|json`.
  List report dùng limit/offset; chi tiết tối đa2000 event và có eventsTruncated. Snapshot báo cáo chỉ chốt khi phiên kết thúc,
  POST `.../{sessionId}/snapshots`; đọc lại bằng `/api/v1/report-snapshots/{snapshotId}`. Chưa có PDF server.

Không tạo `/api/v1/dashboard` hay PATCH `/events/{id}` trùng chức năng; dùng đường dẫn RealApiService/contract hiện có.
Mọi lỗi API nghiệp vụ có `{ "error": { "code": "...", "message": "..." } }`.
Mã thường gặp: 404 NOT_FOUND/FRAME_NOT_RETAINED, 409 SESSION_ACTIVE/INVALID_TRANSITION/CONFIG_LOCKED,
422 VALIDATION_ERROR/INVALID_SOURCE/GPU_UNAVAILABLE, 503 MODEL_UNAVAILABLE, lỗi worker chuyển trạng thái failed và phát WS error.
Các HTTP preflight/Host validation do middleware có thể dùng phản hồi giao thức riêng.

## Metadata frame và quan sát

Frame metadata chỉ giữ **một frame mới nhất trong RAM**, TTL60giây; không giữ ảnh hoặc landmark.
GET `/api/v1/sessions/{id}/frame` trả mới nhất; thêm `offset_ms` chỉ thành công nếu khớp cache.
Không dựng frame quá khứ. Detection trả xywh normalized theo frame_size sau resize; poseKeypoints mặc định rỗng,
cờ detectionEnabled/poseEnabled phân biệt module tắt với không có quan sát.

Chỉ tự gom `phone_visible` và `multiple_persons_in_frame` từ số lượng lớp toàn cảnh.
Mặc định eventMinDurationMs100, eventCooldownMs200, maxGapMs500; endOffsetMs là lần thấy cuối,
không cộng khoảng chờ cooldown. Gap nguồn lớn tách sự kiện; EOF/stop chốt khoảng còn mở.
event.created được phát sau khi lưu khoảng đã chốt, không phải mỗi frame. Không suy luận hướng nhìn, ý định
hoặc gian lận từ pose. Bbox/landmark không vào bảng observations; event detectedObjects=[] theo chính sách tối thiểu dữ liệu.

Không đưa `SceneStatistics.dropped_frames` của Phase1 lên API vì nó gộp cả lấy mẫu.
Sampling Backend tách frame_step, intentional_skipped_frames và unexpected_index_gaps.
Index gap không chứng minh mất frame camera/decoder; Backend không có bằng chứng cho phần nguồn chưa quan sát được.
ObjectClassStats.count là số lượt detection theo frame đã xử lý, không là số vật thể/người duy nhất.

## WebSocket

```powershell
.\.venv\Scripts\python.exe -X utf8 scripts/watch_session.py <SESSION_UUID> --seconds 15
```

Đường dẫn `/ws/v1/sessions/{id}`. Message có schema_version/type/sequence/data, thêm session_id/timestamp.
Các loại: connection.status, session.status, event.created, metrics.tick, error, heartbeat.
Client có thể gửi text `ping`; không điều khiển model qua WS. Sequence bắt đầu1 mỗi kết nối.
Mỗi client queue16, tối đa16 client; client chậm drop-oldest và nhận dropped_messages trong delivery;
send timeout2giây, nhịp tối đa khoảng2message/s theo cấu hình mặc định, heartbeat10giây.
Client mất kết nối không dừng worker; reconnect đọc REST bù sự kiện, không bảo đảm exactly-once qua WS.
Không gửi video, ảnh, pose landmark hay danh tính.

## Kiểm thử và benchmark

```powershell
.\.venv\Scripts\python.exe -X utf8 -m pytest tests/backend tests/test_health.py -q
# Chỉ bật khi đã có model/fixture tổng hợp Phase1
$env:AI_ENGINE_REAL_MODELS='1'
$env:BACKEND_REAL_AI='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -q
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_backend.py --cycles 8 --output .tools/backend-benchmark-new.json
.\.venv\Scripts\python.exe -X utf8 scripts/benchmark_backend.py --real-ai --source .tools/fixtures/synthetic_person.avi --cycles 2 --output .tools/backend-real-new.json
```

Tests dùng database tạm; cờ real-model mặc định tắt và có SKIP rõ. Ngoài sandbox có thể cần quyền loopback.
Benchmark khởi chạy Uvicorn/HTTP/WS thật trên127.0.0.1 với database tạm; file output phải mới.
Profile metadata_mock không đo model inference; profile real_ai riêng mới có số đo pipeline thật.
Không báo end-to-end latency của Frontend vì chưa tích hợp. Xem docs/07_Testing/PHASE_2_RESULTS.md và PHASE_2_BENCHMARK.md.

## Giới hạn và bàn giao

Frontend vẫn Mock Mode. Tên model demo, status union, startedAt nullable, Live Monitoring hard-code sessionID,
phân loại WS message và hiển thị metric null cần sửa trong Phase4; không sửa Frontend ở Phase2.
Native inference không thể bị thread cưỡng bức hủy; stop chờ frame hiện tại. Nếu native call treo quá timeout,
không xác nhận đã giải phóng worker, không bắt đầu phiên mới trong process đó.
Chưa thử webcam thật, VFR, video hỏng giữa luồng hay accuracy có nhãn. Cảnh báo MediaPipe/Starlette được ghi giữ nguyên.
Graphify lỗi launcher trong shell Codex; báo cáo review ở shell Claude chạy được, cần kiểm tra lại theo môi trường.
Không xóa DB để sửa lỗi version/lock. Đọc docs/06_Logs/PHASE_2_HANDOFF.md trước review/tích hợp.

## Phase 4 bước 1 — 2026-12-01

### Backend0.4.0 và Phase4 bước1
Runbook Phase2 phía trên vẫn dùng được cho REST cũ. Hợp đồng hiện tại: docs/02_Architecture/API_CONTRACT.md,
bàn giao mới docs/06_Logs/PHASE_4_BACKEND_HANDOFF.md. Thêm /api/v1/cameras, POST /sources/check,
/previews và ảnh/stream của preview/session; không tự mở camera hoặc preview ở startup.
Session config previewEnabled=false mặc định; bật trước start mới có JPEG/MJPEG. AI ảnh đã vẽ overlay,
không ghép hộp từ WS lên ảnh khác. SourceRequest/start camera nhận cameraToken từ inventory và activateWebcam=true,
cùng AEG_WEBCAM_ENABLED=true. Không truyền index0 ngầm. Mất nguồn fail, không auto reconnect.
Cache metadata /frame vẫnTTL60s, JPEG riêngTTL5s; width/height metadata theo frame xử lý, JPEG có thể resize960px ngang.
WS bổ sung frame.available và INVALID_MESSAGE/1009 khi input sai/quá1024byte; launcher --ws-max-size1024.
OpenAPI0.4.0 đã mô tả ErrorRead và media JPEG/MJPEG. Không thay schemaDBv1 hoặc dependencies đang dùng.

## Sửa cấu hình camera Phase 4 — 2026-12-01

[Hướng dẫn riêng về quyền camera](../docs/06_Logs/PHASE_4_CAMERA_CONFIG_FIX.md): .env phải ở gốc checkout Backend đang chạy.
Thứ tự process environment > ROOT/.env > defaultfalse; .env.example không nạp tự động.
Đặt AEG_WEBCAM_ENABLED=true trong .env cục bộ, restart, kiểm GET /api/v1/cameras enabled=true.
start_backend.ps1 hiện in gốc cấu hình và cờ hiệu lực. Bật cờ không mở camera;
consent/activateWebcam/token vẫn bắt buộc, CORS/localhost/privacy không đổi. Không ghi đè .env có sẵn.

## Phase 5 — 2026-12-02

Backend0.5.0 thêm6GETread-only, ProcessingSettingsprecision/warmup/liveLatest/cameraproperties/jpegQuality.
[Contract](../docs/02_Architecture/PHASE_5_API_COMPATIBILITY.md), [kết quả157pytest/4Playwright](../docs/07_Testing/PHASE_5_BACKEND_RESULTS.md).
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
