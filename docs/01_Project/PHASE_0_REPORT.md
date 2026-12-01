---
title: "Báo cáo bàn giao Phase 0"
type: project
status: done
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-0
---

# Báo cáo bàn giao Phase 0

## 1. Tổng quan
Đã trực tiếp tạo dự án tại `D:\AI-EXAM`: cấu trúc module, Vault `docs`, quy trình phối hợp,
Git cục bộ và Backend FastAPI tối giản. Chỉ thực hiện Phase 0. Đã hoàn thành nghiệm thu: kiểm tra kỹ thuật đạt và người dùng xác nhận HOME/Canvas hiển thị bình thường. Chi tiết [[PROGRESS]].

## 2. Kiểm tra môi trường
Python hệ thống 3.14 ngoài PATH; alias `python` không chạy. Đã tạo CPython 3.11.9 x64 và `.venv`
cục bộ, pip 24.0. Git 2.56.0.windows.4; Node 26.13.0; npm 11.20.0.
CPU i7-14650HX, 24 luồng logic, RAM khoảng 15.73 GiB; RTX 5060 Laptop 8151 MiB,
driver 610.62. Chưa kiểm chứng inference GPU. Chi tiết, lệnh và hướng dẫn tại [[ENVIRONMENT]].

## 3. Cấu trúc thực tế
```text
D:\AI-EXAM/
├── ai_engine/README.md
├── backend/
│   ├── app/main.py
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── requirements-lock.txt
├── frontend/README.md
├── datasets/README.md
├── tests/test_health.py
├── scripts/
│   ├── validate_vault.py
│   └── smoke_health.py
├── docs/
│   ├── 00_Dashboard/
│   ├── 01_Project/
│   ├── 02_Architecture/
│   ├── 03_Knowledge/
│   ├── 04_Agents/
│   ├── 05_Tasks/
│   ├── 06_Logs/
│   ├── 07_Testing/
│   ├── 08_Research/
│   ├── 09_Report/
│   ├── 10_Prompts/
│   └── 11_Templates/
├── AGENTS.md
├── CLAUDE.md
├── README.md
├── .gitignore
└── pytest.ini
```
`.tools`, `.venv` và cache là tài nguyên cục bộ được Git bỏ qua, không phải mã nguồn cần chia sẻ.

## 4. File đã tạo/chỉnh sửa
Workspace ban đầu trống; không ghi đè dữ liệu có sẵn. Danh sách đầy đủ nằm ở [[FILE_MANIFEST]],
bao gồm toàn bộ tài liệu người dùng yêu cầu, Canvas, 7 task note có metadata, báo cáo môi trường và các file Backend/test.
Các tài liệu trạng thái được cập nhật sau kiểm chứng để khớp bằng chứng thực tế.

## 5. Quyết định kỹ thuật
Giữ stack đã yêu cầu, dùng Python 3.11 cục bộ không sửa Windows, `docs` là nguồn tri thức chính thức.
Dashboard/Kanban dùng Markdown; Dataview tùy chọn. Pin bộ Backend đã chạy; chưa chốt AI vì
YOLO/MediaPipe kéo hai gói OpenCV dùng chung `cv2`. Nhãn sự kiện trung lập và không lưu video mặc định.
Git main cục bộ, không commit/remote/push. Chi tiết [[DECISIONS]], [[TECH_STACK]].

## 6. Kết quả kiểm thử thực tế
TestClient: 2 passed, 1 cảnh báo deprecation. `pip check`: không lỗi.
Smoke Uvicorn: HTTP 200 và đúng schema; server tạm đã dừng.
Vault tự động: 71 note, 429 Wikilink, 7 task, Canvas 8 node/5 edge, không lỗi. Người dùng xác nhận HOME và Canvas hiển thị bình thường trong Obsidian; công cụ UI không tự thu được ảnh xác minh. Bằng chứng chi tiết ở [[TEST_RESULTS]].

## 7. Mở Obsidian Vault
Chọn **Open folder as vault** → `D:\AI-EXAM\docs` → `00_Dashboard/HOME.md`.
Mở `02_Architecture/SYSTEM_ARCHITECTURE.canvas`; Canvas là core plugin.
Graph view hiển thị các Wikilink. Templates chọn `11_Templates` nếu muốn chèn mẫu.
Không cần plugin cộng đồng để đọc tài liệu cơ bản; Dataview là truy vấn tùy chọn tại [[PROGRESS]].
Không commit `.obsidian` hoặc cấu hình cá nhân.

## 8. Chạy Backend
```powershell
Set-Location D:\AI-EXAM
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```
GET `http://127.0.0.1:8000/health` trả `{"status":"ok","service":"ai-exam-guard"}`.
Tài liệu API tại `/docs`; Ctrl+C để dừng. Không cần activate venv hoặc sửa ExecutionPolicy.
Máy mới: Python 3.11 x64 → venv → pip install -r backend/requirements-lock.txt.

## 9. Vấn đề còn tồn tại
Python alias hệ thống chưa sửa (có cách chạy cục bộ); môi trường sandbox giới hạn DNS/loopback;
Starlette cảnh báo HTTPX deprecated; AI runtime và GPU chưa kiểm chứng; bộ AI có xung đột gói cv2.
Đây không phải các tính năng Phase 1 đã thực hiện. Xem [[BUGS]], [[LIMITATIONS]].

## 10. Đề xuất nhiệm vụ Phase 1
Sau khi được giao: chốt bộ dependency AI có một biến thể `cv2`, thử import và inference CPU,
lập protocol dữ liệu mô phỏng/có đồng ý rồi chạy baseline điện thoại. Chỉ đo GPU khi CPU baseline ổn.
Không triển khai các đề xuất này trong Phase 0. Xem [[BACKLOG]], [[ROADMAP]].

## 11. Bàn giao Claude Code
Đọc AGENTS.md, [[HOME]], [[PRD]], [[ARCHITECTURE]], [[CURRENT_TASK]], [[HANDOFF]], [[DECISIONS]].
Review độc lập contract health, dependency lock/cảnh báo HTTPX, Git ignore, Vault/Canvas và tính nhất quán nhật ký.
Tái chạy lệnh trong [[HANDOFF]], ghi bằng chứng và issue có bước tái hiện.
Chưa có xác nhận Claude đã nhận việc; không mô tả tài liệu vai trò như một lần review thực tế.
