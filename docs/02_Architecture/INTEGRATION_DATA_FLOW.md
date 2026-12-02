---
title: "Luồng dữ liệu tích hợp"
type: phase-4
status: implemented
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Luồng dữ liệu tích hợp

```mermaid
flowchart LR
    U[Người vận hành: consent/chọn nguồn] --> API[REST local]
    API --> G[VideoSourceManager: một quyền mở nguồn]
    G --> C[VideoCapture ảnh/video/camera]
    C --> AI[Worker AI: YOLO và Pose]
    AI --> O[Overlay cùng frame rồi JPEG]
    AI --> Q[Queue hữu hạn 8]
    O --> Q
    Q --> S[Consumer và Services]
    S --> DB[(SQLite metadata)]
    S --> W[WebSocket metadata]
    S --> RAM[Latest JPEG RAM TTL5s]
    RAM --> HTTP[JPEG hoặc MJPEG]
    W --> FE[Frontend: bước Antigravity, chưa tích hợp]
    HTTP --> FE
    G --> P[Preview không AI, không tạo session DB]
    P --> RAM
```

Start claim trạng thái trong lock/transaction rồi tạo một producer thread. Ready chỉ xác nhận model đã mở;
frame.available hoặc metrics.tick mới là bằng chứng đã có frame. Read/model/JPEG không chạy trong event loop.
Mỗi operation dùng DB Session riêng; ảnh chỉ công bố sau transaction metadata commit, không có media trong DB.
Stop yêu cầu cooperative, flush event cảnh quay, đóng nguồn/model rồi terminal status. Đứt WS/MJPEG không dừng AI.
Probe/preview không AI bị409 nếu AI đang giữ nguồn, và ngược lại; kiểm tra camera bị chiếm ngoài ứng dụng trả lỗi khi đọc/mở.
File CFR offset=index/FPS nguồn, webcam offset monotonic từ lúc mở; UTC là giờ xử lý, không giả giờ quay của file.
[[Video_Synchronization]], [[WEBSOCKET_PROTOCOL]], [[DATABASE_ERD]], [[Video_Source_Manager]].
