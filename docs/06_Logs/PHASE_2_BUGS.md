---
title: "Lỗi và giới hạn Phase 2"
type: phase-2
status: ready_for_review
phase: 2
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-2
---

# Lỗi và giới hạn Phase 2

## Đã sửa và có test
P2-F01 namespace test che package Backend; P2-F02 cancellation khi WS disconnect nhanh;
P2-F03 bucket analytics eventCount chưa truy vấn; P2-F04 mode và module flag mâu thuẫn;
P2-F05 CLI Windows mã hóa stdout tiếng Việt. Chi tiết [[PHASE_2_RESULTS]].

## Vấn đề mở và điều kiện tái hiện
| ID | Trạng thái | Tái hiện / tác động / bước tiếp |
| --- | --- | --- |
| P2-O01 | Giới hạn đã biết | Native inference/camera call không trả về: stop chỉ cooperative, server không báo cleanup thành công; cần process worker nếu thật sự cần hard cancel |
| P2-O02 | Phase4 | RealApiService dùng mock model/status/sim-sess-001/synthetic frame; cần chốt proposal rồi đổi TS/start/monitoring; chưa E2E |
| P2-O03 | Chưa đo | Webcam/GPU Backend/VFR/soak test dài/ground truth model chưa chạy; không có độ chính xác hay cam latency |
| P2-O04 | Tooling môi trường | graphify executable lỗi uv trampoline canonicalize script path; shell hiện tại không PATH graphify; graph chưa cập nhật trong phiên này |
| P2-O05 | Cảnh báo dependency | Starlette TestClient/HTTPX deprecation khi pytest;95 test vẫn pass; giữ tương thích AI hiện tại |
| P2-O06 | Sản phẩm cục bộ | Chưa auth/RBAC; một Uvicorn worker, không public Internet; mở mạng cần nhiệm vụ bảo mật riêng |
| P2-O07 | Thiết kế pagination | Cursor là offset bound theo filter/size, không snapshot; chèn dữ liệu đồng thời có thể đổi trang |
| P2-O08 | Thiết kế frame | Latest metadata RAM60s, không lịch sử pose/image; polling offset cũ404; Frontend phải chấp nhận |
| P2-O09 | Review chờ | Chưa có review độc lập Backend Phase2 của Claude; không mượn CONDITIONAL PASS Phase1/3 làm phê duyệt Phase2 |

P1R001 dropped_frames của AI Engine không sửa trong phạm vi này; Backend có sampling counters độc lập.
Không còn lỗi FAIL trong suite cuối; điều này không đóng các giới hạn/chưa kiểm chứng trên.
[[PHASE_2_HANDOFF]], [[PHASE_2_CONTRACT_PROPOSALS]].
