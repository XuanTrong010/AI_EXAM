# AI Exam Guard — Frontend (Phase 4 — Tích hợp Backend thật)

Giao diện nghiên cứu và xem xét sự kiện cho dự án tiểu luận đại học **AI Exam Guard**, được phát triển bằng React 19, TypeScript, Vite 8 và Tailwind CSS v4, tích hợp trực tiếp với **Backend FastAPI 0.4.0** (33 REST operations, WebSocket metadata, quản lý nguồn video/camera DirectShow và preview JPEG/MJPEG).

> Lưu ý ranh giới sản phẩm: Giao diện chỉ hỗ trợ con người xem xét các quan sát kỹ thuật trong video diễn tập phòng thi. Không tự kích hoạt camera, không nhận dạng danh tính, không suy luận cảm xúc, không chấm điểm hay kết luận sinh viên gian lận.

## Yêu cầu môi trường trên Windows

- Node.js (đã kiểm chứng trên `v26.13.0`) và npm (`v11.20.0`).
- Trên Windows PowerShell 5.1, chạy trực tiếp qua `npm.cmd` mà **không cần** thay đổi ExecutionPolicy của Windows.

## Khởi chạy cùng Backend thật (Phase 4)

1. Khởi động Backend 0.4.0 (từ worktree chứa Backend/AI Engine ở cổng `127.0.0.1:8000`):
```powershell
.\.venv\Scripts\python.exe -X utf8 -m backend.init_db
.\.venv\Scripts\python.exe -X utf8 -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-access-log --ws-max-size 1024
```

2. Khởi chạy Frontend:
```powershell
Set-Location D:\AI-EXAM\frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Mở trình duyệt tại: `http://127.0.0.1:5173`.

## Biến môi trường (`.env.example`)

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_WS_URL=ws://127.0.0.1:8000
VITE_USE_MOCK_API=false
```

- Mặc định `VITE_USE_MOCK_API=false` (Live API Mode — kết nối trực tiếp Backend 0.4.0).
- **Không tự động chuyển sang Mock Mode** khi Backend lỗi hoặc mất kết nối.
- Vẫn giữ **Mock Mode** dành riêng cho kiểm thử ngoại tuyến (bật chủ động bằng `VITE_USE_MOCK_API=true` hoặc trong trang **Cài đặt**).

## Các lệnh kiểm thử và dựng bản sản xuất

```powershell
Set-Location D:\AI-EXAM\frontend
npm.cmd run typecheck   # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm.cmd run lint        # Kiểm tra ESLint
npm.cmd run test        # Chạy unit/component/integration test (Vitest + RTL)
npm.cmd run build       # Kiểm tra build sản xuất (tsc -b && vite build)
npm.cmd run test:e2e    # Chạy kiểm thử trình duyệt thật bằng Playwright (Chrome)
```
