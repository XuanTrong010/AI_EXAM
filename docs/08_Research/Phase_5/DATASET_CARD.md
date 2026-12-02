---
title: "Dataset thực tế Phase 5"
type: phase-report
status: blocked
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Dataset thực tế Phase 5

Trạng thái: **BLOCKED cho huấn luyện/đánh giá có nhãn**. Người dùng xác nhận chưa có dataset gán nhãn.
Không tải dataset bên ngoài hoặc ghi video camera. Không có train/validation/test thực tế, số mẫu gán nhãn0,
phân bố lớp/đối tượng/người/góc nhìn chưa có để báo cáo. Không tự khai báo annotations_complete cho CGI.

Nguồn benchmark duy nhất: .tools/fixtures/synthetic_person.avi, CGI 24 frame640x640, metadata12FPS.
Fixture từ Phase1, hình diễn họa không danh tính;20 frame đầu dùng cho mỗi run tốc độ, không phải20mẫu test độc lập.
Hash SHA256 được lưu trong evidence/phase5/manifest.json. Không coi model prediction là ground truth.
Hai lần thử DroidCam không đọc được frame; không sinh dataset. Không có nhãn action hoặc boundingbox verified.

Manifest tương lai cần name/version/origin/license/permission_verified=true/annotations_complete=true/task/samples;
mỗi mẫu sample_id/group_id/file/label/split/content_sha256 tùy chọn. Định dạng [[EXPERIMENT_PROTOCOL]].
Phải xác minh quyền sử dụng, phạm vi đồng ý, hạn chế phân phối, thời gian lưu/xóa, người gán nhãn và kiểm nhãn.
group_id ẩn danh liên kết cùng người/phiên/camera có nguy cơ leakage; không lưu tên sinh viên.
Tắt lưu pose/video mặc định; chỉ chuẩn bị mẫu offline có đồng ý bằng quy trình riêng.
[[Dataset_Preparation]], [[Data_Leakage]], [[PHASE_5_LIMITATIONS]].
