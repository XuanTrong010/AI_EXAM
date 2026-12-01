---
title: "Danh sách lỗi và vấn đề còn mở Phase 3 — Frontend"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-3
---

# Danh sách lỗi và vấn đề còn mở Phase 3 — Frontend

## Vấn đề đã phát hiện và khắc phục trong Phase 3
| ID | Mô tả | Cách xử lý | Trạng thái |
| --- | --- | --- | --- |
| P3-BUG-001 | `npm.ps1` bị chặn bởi PowerShell ExecutionPolicy trên Windows | Dùng `npm.cmd` theo đúng quy tắc không đổi cấu hình Windows; đã ghi rõ trong `frontend/README.md` | Đã xử lý |
| P3-BUG-002 | Biểu đồ Recharts vẽ dở đoạn khi chụp ảnh lúc animation chưa kết thúc | Thiết lập `isAnimationActive={false}` trên các biểu đồ để hiển thị đầy đủ tức thì | Đã xử lý |
| P3-BUG-003 | `tsc -b` báo lỗi thiếu type Node cho `tests/e2e/frontend-e2e.spec.ts` | Chuyển `tests/e2e` sang `tsconfig.node.json` và thêm `"DOM"` vào `lib` | Đã xử lý |

## Vấn đề còn mở / Giới hạn chờ Phase 4
| ID | Mức độ | Mô tả | Hướng xử lý dự kiến |
| --- | --- | --- | --- |
| P3-OPEN-001 | Thấp | Production bundle JS (`dist/assets/index-*.js`, ~869 kB chưa nén / ~250 kB gzip) vượt ngưỡng cảnh báo 500 kB của Vite do gói biểu đồ Recharts | Bổ sung lazy-loading (`React.lazy`) theo route hoặc `manualChunks` ở bước tối ưu Phase 4 |
| P3-OPEN-002 | Thấp | Trong môi trường test jsdom (`vitest`), Recharts `ResponsiveContainer` in cảnh báo stderr `width(0) and height(0)` do jsdom không tính layout thật (không làm fail test; trên Chrome thật render bình thường) | Chấp nhận ở jsdom; đã xác minh hiển thị thực tế trên Chrome bằng Playwright |
| P3-OPEN-003 | Thông tin | `webview_browser` tích hợp báo `BROWSER_HOST_UNSUPPORTED` trong môi trường hiện tại | Đã kiểm thử thay thế đầy đủ trên Chrome thật bằng Playwright E2E (`npm.cmd run test:e2e`) |
| P3-OPEN-004 | Thông tin | Các chức năng cần Backend thật (xuất PDF phía máy chủ, telemetry CPU/GPU thật, suy luận YOLO thật, lưu SQLite bền vững) đang ở trạng thái chờ tích hợp | Triển khai và nối hợp đồng ở Phase 4 sau khi thống nhất [[PHASE_3_CONTRACT_PROPOSALS]] |

## Liên quan
[[BUGS]], [[PHASE_3_RESULTS]], [[PHASE_3_HANDOFF]], [[PHASE_3_CONTRACT_PROPOSALS]]
