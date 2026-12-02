---
title: "Kết quả Backend Phase 4 bước1"
type: phase-4
status: verified
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Kết quả Backend Phase 4 bước1

## Kết quả cuối và lệnh đã chạy
**123 PASS, 0 FAIL, 0 SKIP, 0 ERROR**, JUnit 24.926s (CLI làm tròn 24.93s), 1 warning Starlette/HTTPX.
Python3.11.9, Windowsbuild26200;51testAI/70testBackend/2healthPhase0.
Sáu test mô hình thật: YOLO/pose/combined Phase1, Backend combined+SQLite+WS Phase2,
preview CPU và YOLO GPU/Pose CPU Phase4. Không thay model thật bằng fake trong sáu bài này.
28test mới so với95test Phase2, cùng các assertion hồi quy hiện có.

```powershell
$env:AI_ENGINE_REAL_MODELS='1'
$env:BACKEND_REAL_AI='1'
.\.venv\Scripts\python.exe -X utf8 -m pytest -vv -o faulthandler_timeout=20 --junitxml=.tools/phase4-final-tests.xml
```

Bằng chứng `PHASE_4_TEST_SUMMARY.json`; log/JUnit đầy đủ ở .tools/phase4-final-pytest.txt và phase4-final-tests.xml.
Test dùng tmp_path/TemporaryDirectory, không reset DB người dùng. Mô hình/CGI cục bộ đã có, không tự tải/camera.
Thiếu hai biến opt-in thì6test thật được SKIP có lý do; không dùng lượt mặc định để báo đã kiểm model.

## Các nhóm đã thực thi
| Nhóm | Phạm vi | Kết quả |
| --- | --- | --- |
| Hồi quy | Phase0/1/2, validation/services/repository/DB/adapter/settings/report | PASS |
| Source | Inventory không mở camera, lỗi enumerator, token đổi trước mở, camera giả mất nguồn/release | PASS |
| Probe | Ảnh thật kích thước/FPS, file hỏng, traversal/URL, consent/camera flags | PASS |
| Preview | JPEG/MJPEG thật từ ảnh tổng hợp, sourcebusy, stop/expiry, TTL/byte/client cap/disconnect | PASS |
| AI+preview thật | CPU/GPU combined, JPG dimensions/offset/index trùng WS/frameAPI, SQLite không media | PASS |
| WS | Metadata/error/invalid input/1009, rate/drop/timeout/reconnect, close handshake không trả về | PASS |
| State race | Producer kết thúc khi stop chưa commit, không để stopping ghi đè completed | PASS |
| Backend lỗi | Consume lỗi và fail_session cũng lỗi, vẫn rút queue/đóng worker và terminal failed khi DB phục hồi | PASS |
| Backend core chưa cài AI | Subprocess chặn import cv2/numpy/torch/YOLO/MediaPipe: health200, mở nguồn503 rõ ràng | PASS |
| Overlay | FPS/latency bật tắt độc lập, ảnh đầu vào không bị mutate, bbox resize | PASS |
| Launcher thực tế | start_backend.ps1 PowerShell7→health/docs200→Ctrl+C, shutdown complete, port18004 đã đóng | PASS |
| Script môi trường | check_environment, setup/startBackend CheckOnly, frontend/dev CheckOnly ở checkout riêng | PASS PowerShell7 |
| WindowsPowerShell5.1 | Policy hiện có chặn ps1, không thay đổi chính sách | BLOCKED, có lệnh Python thay thế |
| TCP | Profile CPU3/GPU2 và smokeCPU1 sau sửa cuối, source CGI+DB tạm+HTTP/WS/MJPEG thật | PASS |
| Thiết bị vật lý/Frontend | Camera laptop/USB/mobile và browser tích hợp | NOT TESTED |

## Lịch sử lỗi trung gian, không ghi thành PASS
Baseline đầu94PASS/1FAIL vì ApplicationControl chặn lần tải DLL MediaPipe(WinError4551).
Không đổi policy hoặc thay thư viện; recheck ba model thật3PASS, các lượt cuối sáu model test đều PASS.
Script multiobject ban đầu dùng class_names sai, sửa names đúng adapter rồi chạy7scenario thành công.
Một lượt suite bị chờ, đã dừng đúng pytest do phiên tạo. Test mới tái hiện sender tiếp tục sau cancel,
gather chờ trước close: sửa closing Event + timeout close, không chỉ tăng thời hạn test.
Lượt kế120PASS/1FAIL: lost update transaction stop/terminal, serialize consume/fail với lock start/stop,
thêm test trì hoãn stop để cưỡng bức tranh chấp; lượt cuối123PASS.
Không sửa test để nới timeout hoặc bỏ assertion phát hiện các lỗi trên.

## Phạm vi chưa xác minh
Không capture điện thoại/laptop/USB, không browserLiveE2E/đồng bộ render, VFRPTS/soak dài, accuracy gán nhãn.
MediaPipe native in cảnh báo feedback tensor/NORM_RECT trong CLI; không diễn giải là độ sâu hiệu chuẩn.
Graphify query/update còn lỗi uv trampoline trong shell này, graph NOT_UPDATED, không tính PASS.
Validator Vault/pipcheck/diff/scope cuối ghi riêng tại PHASE_4_FINAL_CHECKS.json sau khi thực thi.
[[PHASE_4_BACKEND_BENCHMARK]], [[MOBILE_CAMERA_TEST]], [[MULTI_OBJECT_TEST]], [[PHASE_4_BUGS]], [[PHASE_4_BACKEND_HANDOFF]].

## Kiểm tra cuối đã thực thi

Vault: 144 ghi chú, 997 wikilink, Canvas 9 node/7 cạnh, errors=[].
Pip check không có xung đột; git diff --check và compileall PASS. Parser PowerShell 7 kiểm cả 6 script không lỗi.
Worktree Frontend vẫn sạch tại 4f55053; không đổi dependencies, không xóa file.
Danh sách/SHA256 riêng Phase 4 tại PHASE_4_FILE_MANIFEST.json; kết quả máy đọc được PHASE_4_FINAL_CHECKS.json.
