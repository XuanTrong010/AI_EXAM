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
