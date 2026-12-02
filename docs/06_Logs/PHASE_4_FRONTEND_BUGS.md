---
title: "Lỗi và vấn đề còn mở Frontend Phase 4"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - log
  - phase-4
---

# Lỗi và vấn đề còn mở Frontend Phase 4

## Lỗi Frontend đã phát hiện và khắc phục trong Phase 4
| ID | Mô tả | Nguyên nhân & Cách xử lý | Trạng thái |
| --- | --- | --- | --- |
| P4-FE-BUG-001 | Ảnh JPEG xem trước nguồn không AI chưa hiển thị dù `status=running` và `Frame #9` đã có | `useEffect` trong `SourceSelector.tsx` phụ thuộc nguyên object `previewState`, khiến mỗi lần `setPreviewState(latest)` hủy ngang Promise `fetchPreviewFrame`. Đã đổi dependency sang `previewId` + `previewRunningOrStarting` và xác minh bằng E2E (`rawWidth > 0`) + ảnh chụp | Đã khắc phục |
| P4-FE-BUG-002 | Mở modal Tạo phiên quá nhanh trước khi `listSources` xong khiến `formSource` bị rỗng | Bổ sung `useEffect` trong `SessionsPage.tsx` tự chọn nguồn đầu tiên khi danh sách tải xong | Đã khắc phục |

## Vấn đề còn mở / Giới hạn cần lưu ý cho QA và Codex
| ID | Mức độ | Mô tả | Hướng xử lý |
| --- | --- | --- | --- |
| P4-FE-OPEN-001 | Thông tin | Camera vật lý (webcam laptop, USB, điện thoại DroidCam/Connected Camera) chưa được capture thật (`NOT TESTED`) do `AEG_WEBCAM_ENABLED=false` và chưa có thiết bị diễn tập được phép | Người vận hành / Claude QA thực hiện thủ công khi có thiết bị và sự đồng ý |
| P4-FE-OPEN-002 | Thấp | Chunk JS sau build (`dist/assets/index-*.js`, ~924 kB / 263 kB gzip) vượt ngưỡng cảnh báo 500 kB của Vite do Recharts | Tối ưu route-level `React.lazy` ở bước tối ưu hóa sau |
| P4-FE-OPEN-003 | Thông tin | Xuất PDF phía máy chủ và telemetry CPU/GPU chưa có trong Backend 0.4.0 | Giao diện đã vô hiệu hóa nút PDF có giải thích rõ và hiển thị trung thực `Chưa có dữ liệu` cho CPU/GPU Usage |
| P4-FE-OPEN-004 | Phối hợp Git | Mã Backend 0.4.0 của Codex đang nằm trên worktree `integration/phase-4` (chưa commit), còn Frontend Phase 4 nằm trên nhánh `feature/frontend` | Người phụ trách / Claude Code phối hợp merge sau khi nghiệm thu cả hai nhánh; không tự ý reset hay commit hộ nhánh khác |

Không phát hiện lỗi Backend nghiêm trọng nào làm chặn luồng tích hợp Frontend ↔ Backend 0.4.0.

## Liên quan
[[PHASE_3_BUGS]], [[PHASE_4_FRONTEND_RESULTS]], [[PHASE_4_E2E_RESULTS]], [[PHASE_4_FRONTEND_HANDOFF]]
