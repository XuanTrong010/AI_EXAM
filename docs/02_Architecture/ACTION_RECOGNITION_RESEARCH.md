---
title: "Nghiên cứu hành động độc lập"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Nghiên cứu hành động độc lập

Module research/ không được gọi từ worker, AIAdapter hoặc luồng giám sát. API chỉ đọc trạng thái và aggregate.
Object Detection cho box/class/confidence từng ảnh; Pose Estimation cho khớp; TemporalAnalyzer hiện chỉ tổng hợp cảnh theo thời gian.
Cả ba không phải mô hình Action Recognition đã huấn luyện.

| Phương pháp | Triển khai | Tình trạng và giới hạn |
| --- | --- | --- |
| Luật hình học theo frame | Chuẩn hóa 6 khớp vai/cổ tay/hông | Prototype số học, thiếu visibility hợp lệ thì abstain |
| Luật theo chuỗi pose | ≥3 frame hợp lệ, ≥80% cổ tay cao hơn vai0.25 đơn vị vai | Chỉ raising_hand/unknown, chưa kiểm chứng dữ liệu thật |
| Pose feature + classifier | Hợp đồng feature và evaluator chuẩn bị | Chưa fit classifier, BLOCKED thiếu nhãn |
| Pose + LSTM | Đã so sánh kiến trúc trong protocol | Chưa triển khai huấn luyện hoặc checkpoint |
| Pose + GRU | Đã so sánh kiến trúc trong protocol | Chưa triển khai huấn luyện hoặc checkpoint |

Feature x/y trừ tâm hai vai và chia khoảng cách vai; không nhận dạng danh tính/ghép người giữa frame.
Chuỗi chỉ nhận pose của một mẫu offline do người vận hành chuẩn bị; không có tracking nhiều người hoặc nhãn ý định.
Các nhãn mục tiêu trung lập sitting/standing/walking/raising_hand/bending/posture_transition/unknown là kế hoạch,
không phải các lớp model đang nhận biết. Không suy luận gian lận, cảm xúc hoặc đánh giá cá nhân.

Luồng chuẩn bị: kiểm quyền/manifest → group split → feature offline → fit chỉ train → chọn tham số bằng validation
→ khóa protocol → evaluate test độc lập → aggregate. Hiện dừng ở validator/prototype/metrics unit test.
[[DATASET_CARD]], [[EXPERIMENT_PROTOCOL]], [[ACTION_RECOGNITION_EVALUATION]], [[LSTM]], [[GRU]].

## Google Colab setup — 2026-12-02

Thêm research.colab_workflow cho GRU offline có điều kiện: normalizationtrain/validationselection/testcuối. Mới kiểm numericfixture, chưa model đã train bằng dataset thực. Không import liveworker/WS. [[COLAB_COMPATIBILITY]], [[COLAB_SETUP_RESULTS]].
