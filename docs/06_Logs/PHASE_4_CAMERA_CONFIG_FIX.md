---
title: "Sửa quyền camera cục bộ Phase 4"
type: phase-4
status: done
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Sửa quyền camera cục bộ Phase 4

## Nguyên nhân thực tế
Backend đang chạy trong worktree integration/phase-4. Trước sửa, gốc checkout Backend chưa có .env,
biến tiến trình AEG_WEBCAM_ENABLED chưa đặt; AppConfig dùng defaultfalse. .env.example cófalse nhưng chỉ là mẫu,
không được nạp tự động. Checkout Frontend riêng cũng không có .env Backend; sửa nhầm checkout không tác động process này.
GET /api/v1/cameras trước sửa trả enabled=false. Đây là chốt bảo vệ mặc định, không phải driver camera bị hỏng.

## Thứ tự ưu tiên và thời điểm áp dụng
1. Biến môi trường của tiến trình đang chạy Python, bao gồm biến kế thừa từ shell/user/system.
2. File .env ở ROOT của module backend/app/config.py, tức gốc checkout Backend thực tế.
3. Mặc định trong AppConfig: webcam_enabled=False.

config.py ghép dotenv_values(ROOT/'.env') rồi os.environ; thứ tự này đã đúng và được giữ nguyên.
Chỉ giá trị true (không phân biệt hoa/thường) bật cờ; false hoặc rỗng ở process vẫn thắng .env true.
.env.example và .env trong thư mục làm việc khác không tự được đọc. Không dùng cờ VITE_* để mở quyền trên server.
App factory giữ snapshot cấu hình; sửa file không hot-reload cờ trong process đã chạy. Cần restart Backend.

## Cách khắc phục đã thực hiện
- Tạo .env cục bộ tại đúng gốc Backend với AEG_WEBCAM_ENABLED=true. Tệp được Git ignore, không commit.
- Giữ defaultfalse trong config.py và .env.example; thêm giải thích vào docstring/mẫu cấu hình.
- start_backend.ps1 in gốc cấu hình và cờ hiệu lực, giúp phát hiện nhầm checkout hoặc environment override.
- Đã kiểm start_dev/setup/check_environment: không tự bật cờ hoặc mở camera; Python đọc .env.
  start_dev gọi lại start_backend, setup không tự biến .env.example thành cấu hình đang dùng.
- Dừng phiên dev do Codex tạo bằng Ctrl+C, quan sát shutdown complete, khởi động lại cùng launcher.
  Launcher cũ quản lý cả Frontend nên hai dịch vụ được khởi động lại; không sửa file Frontend hoặc reset DB.

## Hướng dẫn bật/tắt quyền tại máy cục bộ
Từ đúng gốc checkout Backend, tạo .env từ mẫu chỉ nếu chưa có, sau đó sửa đúng một khóa:
```powershell
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
notepad .env
# Trong .env: AEG_WEBCAM_ENABLED=true
Get-Item Env:\AEG_WEBCAM_ENABLED -ErrorAction SilentlyContinue
```
Nếu shell đang có overridefalse, chỉnh .env sẽ không thắng. Khi chủ động muốn bật bằng override chỉ trong shell hiện tại:
```powershell
$env:AEG_WEBCAM_ENABLED='true'
.\scripts\start_backend.ps1
```
Không dùng setx, không sửa biến toàn Windows hoặc ExecutionPolicy. Muốn dùng .env thay override,
có thể xóa riêng biến trong shell hiện tại trước khi chạy, không xóa các biến khác.
Muốn khóa lại: đặtfalse ở nguồn ưu tiên cao đang dùng rồi restart.

Sau sửa, Ctrl+C dịch vụ đang chạy rồi mở lại từ cùng checkout; không mở thêm Backend thứ hai trên cổng8000.
PowerShell7 có thể dùng scripts/start_backend.ps1; nếu policy chặn ps1, dùng lệnh Python trực tiếp:
```powershell
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
Invoke-RestMethod http://127.0.0.1:8000/api/v1/cameras
```
Đợi enabled=true, tải lại trangweb nếu giao diện còn cache cũ. Chọn sourceId và token từ record hiện tại;
không hardcode index0. Chỉ bấm kiểm tra/preview/start sau khi chuẩn bị dữ liệu có đồng ý và muốn mở thiết bị.

## Kết quả sau restart và ranh giới an toàn
GET cameras: enabled=true, enumerationSupported=true; health và Frontend đềuHTTP200.
Liệt kê/chọn token thật cho Integrated Camera và DroidCam Video thành công mà không gọi VideoCapture.open.
POST sources/check thiếu activateWebcam vẫn403; test thiếu consent vẫn422, token sai vẫn409.
CORS allowlist, privacy, source allowlist, một worker và localhost giữ nguyên. Active sessions=0 sau xác minh.
Không có thao tác mở/capture camera trong nhiệm vụ này. Camera USB vật lý chưa có trong inventory riêng;
khả năng chọn USB được kiểm bằng camera giả. Driver DroidCam có mặt không chứng minh điện thoại đang truyền hình.
Không xác nhận PASS webcam/USB/điện thoại capture thật.

## Kiểm thử, file và bàn giao
12 test cấu hình mới; toàn hồi quy mặc định129PASS/0FAIL/6SKIP. Sáu smoke model thật được skip theo opt-in,
không đánh đồng với kiểm model/camera thật. Chi tiết [[PHASE_4_CAMERA_CONFIG_RESULTS]].
File sửa: .env.example, config.py (docstring), start_backend.ps1 (diagnostic), tests/backend/test_camera_config.py,
README Backend, các note liên quan và nhật ký/chỉ mục. .env là cấu hình cục bộ bị ignore, không đưa vào manifest Git.
Không sửa logic ưu tiên, kiến trúc, API contract, Frontend hoặc dependencies. Chưa commit/push.
Graphify query bị Application Control chặn ở lần thử đầu; update sau đó lỗi uv trampoline canonicalize script path.
Không đổi policy hoặc bypass; graph chưa cập nhật.
[[PHASE_4_CAMERA_CONFIG_TASK]], [[CAMERA_ARCHITECTURE]], [[MOBILE_CAMERA_TEST]], [[PHASE_4_BACKEND_HANDOFF]].
