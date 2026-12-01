---
title: "Phương pháp nghiên cứu"
type: research
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - research
---

# Phương pháp nghiên cứu

## Thiết kế dự kiến
Nghiên cứu thực nghiệm trên dữ liệu mô phỏng/có đồng ý: detector baseline → gom sự kiện thời gian →
so sánh điều kiện che khuất/góc máy → đánh giá hiệu năng thiết bị. Chỉ mô tả quan sát cần xem xét.

## Dữ liệu và nhãn
Lập manifest mã clip, quyền dùng, phiên quay, độ phân giải/FPS và nhãn hộp/khoảng sự kiện.
Không dùng tên sinh viên làm ID. Tách train/validation/test theo phiên/người diễn khi phù hợp;
không dùng test để chọn ngưỡng. Chốt thời hạn lưu và người được truy cập trước thu dữ liệu.

## Biến và kiểm soát
Biến độc lập: kích thước model, độ phân giải, ngưỡng, cửa sổ thời gian, CPU/GPU.
Biến phụ thuộc: precision/recall sự kiện, độ trễ, FPS và bộ nhớ.
Giữ nguồn video và protocol cố định khi so sánh; tách warm-up khỏi thời gian đo và ghi frame drop.

## Tái lập
Ghi commit, dependency lock, cấu hình, hash dữ liệu được phép, model/version, seed khi có,
thiết bị và lệnh chạy. Không đưa video cá nhân lên Git hay dịch vụ ngoài.
Chưa thực hiện thí nghiệm. Xem [[EXPERIMENTS]], [[EVALUATION]], [[LIMITATIONS]].
