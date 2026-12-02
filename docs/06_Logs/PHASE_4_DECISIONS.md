---
title: "Quyết định tích hợp Phase4"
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

# Quyết định tích hợp Phase4

| ID | Quyết định | Lý do và ảnh hưởng |
| --- | --- | --- |
| P4-D01 | Nhánh integration/phase-4 từ checkout có Phase1/2, snapshot221file | Không reset/stage hộ phần việc có trước; Frontend nhánh khác chỉ đọc |
| P4-D02 | DirectShow discovery không BindToObject, index/token, verify trước mở | Không bật camera ngầm, không chọn sai khi danh sách thay đổi; MF-only có thể chưa hỗ trợ |
| P4-D03 | Một quyền sở hữu nguồn cho AI/probe/preview trong process | Không mở nguồn trùng; không tạo camera process mới hoặc auto reconnect |
| P4-D04 | Preview JPEG/MJPEG chủ động, ảnh đã có overlay, latest RAM/TTL/clientcap | Đơn giản cho local Windows, cùng pixel/frame; không cần UI ghép hộp WS khác frame |
| P4-D05 | Giữ RESTcore/WSv1/event.created, thêm nguồn/preview/frame.available | Tương thích lõi, migration TS/model/status/nullability ghi rõ; không coi UI đã chấp thuận |
| P4-D06 | Config previewEnabled defaultfalse, schemaDBv1 giữ nguyên | JSON default cho snapshot cũ, không xóa/migrate dữ liệu; không mediaDB |
| P4-D07 | Serialize terminal/start/stop cùng RLock trong Service | Sửa lost update: stopping ghi đè completed; lock acquisition releaseclaim offload khỏi event loop |
| P4-D08 | Closing Event bên cạnh cancel và timeout close WS | Tác vụ gửi không tiếp tục vô hạn sau disconnect; có test tái hiện gather chờ |
| P4-D09 | Consumer không chết khi cả persist fail-status lỗi | Vẫn rút queue/đóng nguồn, DB chưa phục hồi được thì cần startup recovery, không giả dữ liệu lưu thành công |
| P4-D10 | Không đổi AIdependencies/Windows policy; PowerShell7 và Pythonmanual | Giữ bộ đã chạy, PS5.1 bị policy chặn được ghi riêng, không dùng bypass |
| P4-D11 | Physicalcamera/browser/accuracy NOTTESTED riêng | Discovery/model CGI không thay nghiệm thu thiết bị/E2E hoặc dữ liệu gán nhãn |
| P4-D12 | Đo ngắnCPU/GPU thật, sampler tài nguyên và raw | Ghi cold/warm và phạm vi đo, không tự tạo số, không tối ưu Phase5 |

Người phụ trách đã giao kiến trúc tích hợp/streaming và cập nhậtAPI ở Phase4; đây là quyết định triển khai bướcCodex,
không tự phê duyệt Frontend hoặc review độc lập. [[DECISIONS]], [[PHASE_4_API_COMPATIBILITY]], [[API_CONTRACT]].
