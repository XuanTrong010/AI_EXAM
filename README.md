# AI Exam Guard — Phase 0

Tiểu luận đại học về AI hỗ trợ xem xét sự kiện quan sát được trong video mô phỏng phòng thi.
Kết quả dành cho con người xem xét; không tự kết luận gian lận hoặc xử phạt.

Workspace `D:\AI-EXAM` là thư mục gốc dự án, không tạo thêm thư mục lồng `AI-Exam-Guard`.
Tài liệu chính thức bằng tiếng Việt nằm trong `docs/`. Bắt đầu với
[trang chủ Vault](docs/00_Dashboard/HOME.md) và [quy tắc AI](AGENTS.md).

## Mở Obsidian
Chọn **Open folder as vault**, chọn `D:\AI-EXAM\docs`, mở `00_Dashboard/HOME.md`.
Canvas ở `02_Architecture/SYSTEM_ARCHITECTURE.canvas`; bật core plugin Canvas nếu cần.
Dashboard, checklist và Kanban Markdown dùng được ngay. Dataview là tùy chọn,
chỉ cài thủ công nếu muốn chạy truy vấn. Không cần plugin Kanban.

## Chạy Backend trên PowerShell
Môi trường hiện tại đã có `.venv` dùng CPython 3.11.9 cục bộ trong `.tools`.
Không cần kích hoạt môi trường hay thay đổi ExecutionPolicy:

```powershell
Set-Location D:\AI-EXAM
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Mở http://127.0.0.1:8000/health → `{"status":"ok","service":"ai-exam-guard"}`.
Tài liệu API tự sinh: http://127.0.0.1:8000/docs. Dừng bằng Ctrl+C.
Đây là kiểm tra tiến trình API, chưa đo trạng thái mô hình hoặc cơ sở dữ liệu.

## Cài lại trên máy mới
Cài Python 3.11 x64 từ nguồn Python chính thức; kiểm tra `py -3.11 --version`.
Bản 3.11.9 là bản 3.11 có bộ cài Windows truyền thống; xem giới hạn bảo trì trong TECH_STACK.
Sau đó:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-lock.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m pip check
```

`requirements.txt` chứa dependency chạy; `requirements-dev.txt` thêm công cụ test;
`requirements-lock.txt` ghi toàn bộ phiên bản môi trường đã kiểm tra trên Windows Python 3.11.
Không cài AI hoặc Frontend trong Phase 0. Hướng dẫn môi trường tại
[ENVIRONMENT.md](docs/01_Project/ENVIRONMENT.md).

## Cấu trúc chính
```text
D:\AI-EXAM/
├── ai_engine/          # Chưa triển khai
├── backend/app/        # FastAPI và GET /health
├── frontend/          # Chưa triển khai
├── datasets/          # Chỉ tài liệu quy tắc dữ liệu
├── tests/             # Kiểm thử Backend
├── scripts/           # Kiểm tra Vault và smoke test
├── docs/              # Obsidian Vault, 00_Dashboard đến 11_Templates
├── AGENTS.md
├── CLAUDE.md
└── .gitignore
```

## Git và bàn giao
Repo cục bộ, nhánh `main`; chưa có remote, commit hoặc push.
Nhánh công việc đề xuất `feat/<task-id>-<mo-ta>`, `fix/<task-id>-<mo-ta>`, `docs/<mo-ta>`.
Quy trình worktree tại [COLLABORATION_RULES.md](docs/04_Agents/COLLABORATION_RULES.md).
Kết quả thật và trạng thái nghiệm thu tại [TEST_RESULTS.md](docs/07_Testing/TEST_RESULTS.md)
và [PROGRESS.md](docs/00_Dashboard/PROGRESS.md). Claude Code nhận bàn giao tại
[HANDOFF.md](docs/06_Logs/HANDOFF.md). Phase 1 chỉ là đề xuất trong ROADMAP.
