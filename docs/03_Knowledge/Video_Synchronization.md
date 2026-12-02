---
title: "Đồng bộ ảnh và kết quả"
type: knowledge
status: reference
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Đồng bộ ảnh và kết quả

## Khái niệm
Hộp chỉ đúng khi thuộc cùng frame, cùng hệ tọa độ và tỉ lệ hiển thị.

## Nguyên lý
Backend vẽ hộp lên chính PipelineOutput.image rồi resize/encode cùng ảnh; index/offset đi trong headers.

## Ví dụ và code
Không lấy detection WS mới nhất để vẽ lên img MJPEG cũ; thẻimg không cung cấp index của part đang render.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
index = int(response.headers["X-Frame-Index"])
offset_ms = int(response.headers["X-Offset-Ms"])
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Overlay cùng JPEG được kiểm CPU/GPU; chưa đo đồng bộ browser E2E hoặc timestamp camera phần cứng.

## Tham khảo
[Tài liệu gốc](https://developer.mozilla.org/en-US/docs/Web/API/Response/headers), đối chiếu ngày2026-12-01.

## Liên quan
[[Camera_Streaming]], [[Bounding_Box]], [[API_CONTRACT]]
