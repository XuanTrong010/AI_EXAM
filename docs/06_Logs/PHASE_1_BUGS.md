---
title: "Lỗi và hạn chế Phase 1"
type: log
status: active
created: 2026-12-01
updated: 2026-12-01
phase: 1
owner: Codex
tags:
  - ai-exam-guard
  - phase-1
---

# Lỗi và hạn chế Phase 1

## Đã phát hiện và xử lý
| ID | Hiện tượng | Cách xử lý / bằng chứng |
| --- | --- | --- |
| P1-ENV-001 | Graphify trên PATH không có; exe ở .local/bin lỗi uv trampoline | Query đã thử cả sandbox và ngoài sandbox, cùng lỗi; tiếp tục đọc file trực tiếp, `graphify update .` cũng đã thử và cùng lỗi; graph chưa cập nhật, không phải lỗi AI runtime |
| P1-COMPAT-001 | YOLO và MediaPipe mới kéo hai distribution cv2 | Chọn MediaPipe0.10.31 không yêu cầu contrib; pip check không lỗi; import và inference CPU/CUDA đã pass |
| P1-TEST-001 | Smoke test suy ra fixture path cao hơn gốc một cấp | Sửa parents[2]; lượt lỗi ban đầu 3 FAIL/44 PASS; lượt cuối50 PASS,0FAIL/0SKIP |

## Giới hạn đã biết
- Chưa kiểm thử webcam thật hoặc tương tác cửa sổ OpenCV; không mở camera tự động.
- Video timestamp giả định CFR, nguồn FPS lỗi dùng fallback; VFR cần PTS riêng.
- OpenCV read=False không phân biệt EOF với decoder lỗi giữa video.
- Pose Lite IMAGE mode CPU; chưa đo GPU pose hoặc chất lượng nhiều người/che khuất.
- Dữ liệu tổng hợp chưa đại diện phòng thi; chưa có nhãn để tính accuracy/mAP.
- Cảnh báo deprecation Starlette/HTTPX của Backend Phase0 giữ nguyên, ngoài phạm vi thay Backend.

Kết quả cuối và lỗi mới cập nhật tại [[PHASE_1_RESULTS]], [[PHASE_1_HANDOFF]].

## Đã sửa trong review cuối
P1-STATE-001: trả current_counts trước đây có thể bị caller mutate và ảnh hưởng mẫu temporal kế tiếp; đã copy nội bộ, có regression PASS.
P1-VIS-001: chữ metrics trắng khó đọc trên nền sáng; thêm panel nền tối và tránh chồng nhãn hộp, có regression và ảnh render xác minh.
P1-MODEL-001: download manager kiểm checksum bản đã chốt trước rename hoặc dùng lại; file cục bộ bị đổi bị từ chối, không tự ghi đè.
P1-WARN-001: MediaPipe feedback/NORM_RECT warning còn được giữ; không có assertion fail, chưa đánh giá hình học trên nhiều góc máy.
