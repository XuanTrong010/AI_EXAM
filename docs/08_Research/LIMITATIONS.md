---
title: "Hạn chế và rủi ro nghiên cứu"
type: research
status: draft
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - research
---

# Hạn chế và rủi ro nghiên cứu

## Hạn chế mô hình
Điện thoại nhỏ/che khuất, góc máy và ánh sáng làm thay đổi detector. Pose có thể thiếu khớp hoặc gán sai
trong cảnh nhiều người. Một quan sát không đủ xác định sở hữu vật thể, ý định hoặc gian lận.
Confidence không được dùng làm điểm gian lận cá nhân.

## Hạn chế dữ liệu và đánh giá
Video diễn tập không đại diện đầy đủ phòng thi thật. Dataset nhỏ, nhãn chủ quan và các frame tương quan
có thể làm metric lạc quan. Chưa có dữ liệu hoặc kết quả để khẳng định tính tổng quát.

## Hạn chế kỹ thuật hiện tại
Phase 0 chỉ health Backend. Chưa xác minh inference CPU/GPU, chưa chốt bộ AI vì hai gói OpenCV trùng cv2.
Node có sẵn chưa chứng minh toolchain frontend tương thích. Socket loopback trong sandbox đã cản test;
kiểm thử ngoài sandbox có bằng chứng riêng.

## Giảm thiểu dự kiến
Định nghĩa nhãn quan sát rõ; có trạng thái unknown; con người xem xét; báo lỗi theo điều kiện;
giới hạn queue và lưu dữ liệu; công bố protocol và biến thiên. Không tuyên bố thay giám thị.
Xem [[PROJECT_SCOPE]], [[EVALUATION]], [[BUGS]].
