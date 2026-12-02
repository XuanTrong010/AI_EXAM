---
title: "Phát hiện nhiều vật thể"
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

# Phát hiện nhiều vật thể

## Khái niệm
Một frame có danh sách nhiều bbox/class/confidence; không có danh tính xuyên frame.

## Nguyên lý
YOLO trả box theo metadata lớp, Backend đếm theo cảnh; pose nhiều người còn phụ thuộc model/cấu hình và kích thước.

## Ví dụ và code
CGI ghép10 bản sao có10person detection, nhưng0pose; không suy ra đạt10người ở cảnh thực tế.
Đoạn rút gọn minh họa, không phải script độc lập:
```python
counts = Counter(item.class_name for item in result.detections)
```

## Vai trò trong dự án
Được dùng ở Phase4 bước1, xem kiến trúc và bàn giao thực tế.

## Ưu điểm và hạn chế
Không phải tracker hoặc accuracy benchmark; che khuất/vật thể nhỏ có thể bỏ sót, cần tập nhãn độc lập.

## Tham khảo
[Tài liệu gốc](https://docs.ultralytics.com/modes/predict/), đối chiếu ngày2026-12-01.

## Liên quan
[[Object_Detection]], [[Bounding_Box]], [[MULTI_OBJECT_TEST]]
