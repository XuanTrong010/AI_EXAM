---
title: "Kiểm tra độ bền Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Kiểm tra độ bền Phase 5

## Adapter metadata giả, TCP/SQLite thật
Lệnh `python scripts/stability_phase5.py --cycles 30 --hold-seconds 1 --output <file-moi.json>`.
30 chu kỳ, elapsed33.031s, WS disconnect/reconnect2lần/chu kỳ; disconnect không dừng worker.
Adapter created=closed=30, active_sessionnull, worker_alivefalse, websocket_clients0, queue max2/cap8,
server_stoppedtrue. Nguồn marker chỉ dùng mock; không gọi0inference là tốc độ mô hình.

## AI thật, ba chu kỳ ngắn riêng
combinedGPUFP32/PoseCPU/CGI:3 frame/chu kỳ, tổng9frame, JPEG/MJPEG và WS cùng hoạt động.
Workerfalse, active_sessionnull, metadata_clients0, preview_clients0, queue max1/cap8, server_stoppedtrue.
RSS110.99→1502.96MiB sau load/cache native, không kết luận memoryleak từ hai điểm.
Stop→completed49.25/35.01/48.18ms; startupcold/processing xem [[PHASE_5_BACKEND_RESULTS]].

## Camera/latest
Fake100frame xác minh queue1/drop99/release, không thay kiểm thiết bị thật. Camera native chưa mở được,
không test stall/readblocking hoặc chạy dài. Thử33giây/3chu kỳ thật không chứng minh ổn định hàng giờ.
Không còn server thử nghiệm8000/5173 sau dừng. Bằng chứng evidence/phase5/*stability* và *full-backend*.
[[PHASE_5_BUGS]], [[PHASE_5_BACKEND_RESULTS]].
