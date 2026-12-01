# AI Exam Guard — Frontend (Phase 3)

Giao diện nghiên cứu và xem xét sự kiện cho dự án tiểu luận đại học **AI Exam Guard**, phát triển độc lập ở Phase 3 bằng React, TypeScript, Vite và Tailwind CSS với lớp dịch vụ Mock API tách biệt hoàn toàn khỏi giao diện.

> Lưu ý ranh giới sản phẩm: Giao diện chỉ hỗ trợ con người xem xét các quan sát kỹ thuật trong video diễn tập phòng thi. Không nhận dạng danh tính, không suy luận cảm xúc, không chấm điểm hay kết luận sinh viên gian lận.

## Yêu cầu môi trường trên Windows

- Node.js (đã kiểm chứng trên `v26.13.0`) và npm (`v11.20.0`).
- Nếu PowerShell chặn chạy `npm.ps1` do ExecutionPolicy, dùng trực tiếp `npm.cmd` mà **không cần** thay đổi cấu hình ExecutionPolicy của Windows.

## Cài đặt và khởi chạy

```powershell
Set-Location D:\AI-EXAM\frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Mở trình duyệt tại: `http://127.0.0.1:5173`.

## Biến môi trường (`.env.example`)

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_USE_MOCK_API=true
```

- Mặc định `VITE_USE_MOCK_API=true` để chạy đầy đủ các trang ở chế độ Mock API.
- Khi tích hợp Backend hoàn chỉnh (Phase 4), cập nhật `VITE_USE_MOCK_API=false` hoặc chuyển sang **Live API Mode** trong trang **Cài đặt** sau khi Backend đã triển khai các endpoint trong `docs/02_Architecture/API_CONTRACT.md` và thống nhất các đề xuất trong `docs/02_Architecture/PHASE_3_CONTRACT_PROPOSALS.md`.

## Các lệnh kiểm thử và dựng bản sản xuất

```powershell
Set-Location D:\AI-EXAM\frontend
npm.cmd run typecheck   # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm.cmd run lint        # Kiểm tra ESLint
npm.cmd run test        # Chạy unit/component/integration test bằng Vitest + RTL
npm.cmd run build       # Kiểm tra build sản xuất (tsc -b && vite build)
```

## Các trang đã triển khai

1. **Tổng quan (`/`)**: Chỉ số phiên, sự kiện quan sát, trạng thái AI/Backend, biểu đồ hiệu năng & sự kiện, bảng phiên gần đây.
2. **Giám sát trực tiếp (`/monitoring`)**: Cảnh diễn tập tổng hợp + chọn video cục bộ (không tự bật webcam, không tải lên ngoài), `VideoOverlay` độc lập co giãn chuẩn xác với Bounding Box, Pose Skeleton, HUD FPS/Latency và luồng sự kiện WebSocket mô phỏng.
3. **Phiên thử nghiệm (`/sessions`)**: Danh sách, tìm kiếm, lọc trạng thái, phân trang, tạo mới có kiểm tra hợp lệ, xem chi tiết, chỉnh sửa và dừng phiên.
4. **Lịch sử sự kiện (`/events`)**: Lọc đa tiêu chí, tìm kiếm, phân trang và modal xem xét thủ công theo các trạng thái trung lập (`Chưa xem xét`, `Đã xem xét`, `Bỏ qua`, `Cần kiểm tra thêm`).
5. **Phân tích mô hình (`/analytics`)**: Biểu đồ FPS/Latency/Inference, thống kê lớp vật thể, trạng thái trung thực chưa có dữ liệu đánh giá thực nghiệm thật (Precision/Recall/F1/mAP) cùng tùy chọn xem mẫu bố cục UI minh họa.
6. **Báo cáo (`/reports`)**: Xem trước báo cáo, in báo cáo (`@media print`), xuất CSV cục bộ an toàn (UTF-8 BOM), nút Xuất PDF gắn nhãn rõ ràng chờ tích hợp Backend.
7. **Cài đặt (`/settings`)**: Dark/Light Mode, tham số mô hình, lớp hiển thị overlay, chính sách quyền riêng tư bắt buộc và chuyển đổi Mock/Live API Mode.
8. **Giới thiệu (`/about`)**: Mục tiêu nghiên cứu, kiến trúc, công nghệ, vai trò 4 AI, giới hạn kỹ thuật và giải thích nhận diện vật thể ≠ kết luận gian lận.
