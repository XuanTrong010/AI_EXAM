---
title: "Kết quả kiểm cấu hình quyền camera Phase 4"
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

# Kết quả kiểm cấu hình quyền camera Phase 4

## Lệnh, môi trường và kết quả
Windows/PowerShell7/Python3.11.9, branchintegration/phase-4; database kiểm thử riêng, camera giả/ảnh tổng hợp.
Không bật AI_ENGINE_REAL_MODELS hoặc BACKEND_REAL_AI trong lượt kiểm cấu hình này.
```powershell
.\.venv\Scripts\python.exe -X utf8 -m pytest -q -o faulthandler_timeout=20 --junitxml=.tools/camera-config-tests.xml
```
**129 PASS, 0 FAIL, 6 SKIP**, CLI17.76s,1warning Starlette/HTTPX đã có.
SKIP:3 modelPhase1 +1 Backend model +2 previewCPU/GPU; không kiểm lại inference hoặc capture vật lý.
JUnit/log tại .tools, bản tóm tắt/live evidence tại PHASE_4_CAMERA_CONFIG_EVIDENCE.json.

## Kiểm thử mới
12 case: defaultfalse/.env.example không đọc, .envtrue,4case process override (false/true/TRUE/rỗng),
ROOT khác cwd, snapshot trước/sau file đổi,3case lựa chọn camera giả laptop/USB/DroidCam giữ activation/token,
và API startup/inventory/consent/activation không mở camera ngầm.
Hồi quy bao gồm CORS/WSOrigin/privacy/path validation/queue/lifecycle/DB như trước.

## Xác minh live đã thực hiện
| Kiểm tra | Trước/sau | Kết quả |
| --- | --- | --- |
| Không .env và process flag chưa đặt | Config mới và live enabled=false | Nguyên nhân đã xác minh |
| Tạo .envtrue, chưa restart | Fresh configtrue nhưng livefalse | Snapshot đúng thiết kế |
| Ctrl+C/restart launcher | Configlogtrue, GET cameras enabled=true | PASS |
| Health/Frontend | HTTP200 cả hai | PASS |
| Inventory và chọn token Integrated Camera/DroidCam Video | Đối chiếu selection và verify không mở nguồn | PASS discovery/selection |
| Thiếu activateWebcam |403 cho cả hai thiết bị dù server enabled=true | PASS bảo vệ vẫn có |
| CORS | localhost5173 được phép, origin ngoài không có allow-origin | PASS |
| Phiên sau xác minh | ActiveSessions0, không POST mở nguồn | Không capture |
| USB/phone frames | Không mở thiết bị vật lý | NOT TESTED |

File .env được git check-ignore xác nhận ignore. Không in toàn bộ .env hoặc environment chứa bí mật.
Kiểm Vault/diff/parser/scope cuối tại PHASE_4_CAMERA_CONFIG_CHECKS.json sau khi đã chạy.
Kết quả kiểm cuối:147 ghi chú/1031 wikilink, Canvas9node/7cạnh, không lỗi; pip check/diff check/parser script đều PASS.
Graphify update exit1 do uv trampoline; không tính là PASS và không thay chính sách Windows.
[[PHASE_4_CAMERA_CONFIG_FIX]], [[PHASE_4_CAMERA_CONFIG_TASK]], [[MOBILE_CAMERA_TEST]].
