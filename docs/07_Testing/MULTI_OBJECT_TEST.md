---
title: "Kết quả nhận diện nhiều đối tượng"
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

# Kết quả nhận diện nhiều đối tượng

## Môi trường và phương pháp thật
YOLO26n + MediaPipePoseLite CPU, imgsz640, confidence0.25, pose detection/presence0.5, num_poses4, IMAGE mode.
Ghép các bản sao ảnh CGI Phase1 thành tile320px, không dùng dữ liệu người thật hoặc dataset độc lập.
Script không xuất ảnh/landmark, chỉ JSON metadata/bbox/classID/classname/confidence/index/offset.
```powershell
.\.venv\Scripts\python.exe -X utf8 scripts/check_multi_object.py --source .tools/fixtures/synthetic_person.png --output .tools/multi-new.json
```
Đã chạy đủ7scenario; bảng là số quan sát được, không coi số tile là dự đoán trước.

| Scenario | Bản sao CGI đặt vào ảnh | Person detection | Pose | Pipeline ms |
| --- | --- | --- | --- | --- |
| cgi_copies_1 | 1 | 1 | 1 | 1041.020 |
| cgi_copies_3 | 3 | 3 | 3 | 68.688 |
| cgi_copies_5 | 5 | 5 | 0 | 52.404 |
| cgi_copies_10 | 10 | 10 | 0 | 46.330 |
| empty | 0 | 0 | 0 | 45.961 |
| partial_occlusion | — | 1 | 1 | 55.841 |
| small_person | — | 1 | 0 | 44.802 |

## Metadata và giới hạn
Các lớp nghiên cứu thực sự tồn tại trong metadata: {"0": "person", "24": "backpack", "39": "bottle", "63": "laptop", "67": "cell phone", "73": "book"}.
DetectionResult chứa nhiều boxxyxy pixel, class_id/name/confidence/frame_index/timestamp, JSON allow_nan=false;
Backend chuyển box thành xywh normalized. Không gán danh tính hoặc tracking hồ sơ.
MediaPipe được cấu hình tối đa4pose, đã thấy3pose trong ảnh3bản sao; ảnh5/10bản sao trả0pose,
không ghi hỗ trợ5/10pose. Ảnh trống rỗng là kết quả thật; người nhỏ/che khuất chỉ một fixture, không chứng minh độ chính xác.
Chưa có fixture thật phù hợp cho điện thoại/sách/laptop/backpack/bottle nhỏ hoặc che khuất: NOT TESTED về detection các trường hợp đó;
metadata có lớp không đồng nghĩa đã kiểm phát hiện lớp ấy. Không có Precision/Recall/F1/mAP hoặc cảnh10người vật lý đã nghiệm thu.
Chi tiết `MULTI_OBJECT_RAW.json`. [[Multi_Object_Detection]], [[Pose_Estimation]], [[PHASE_4_BACKEND_RESULTS]].
