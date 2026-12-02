---
title: "Bàn giao mã nguồn lên GitHub"
type: operation
status: prepared
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - github
---

# Bàn giao mã nguồn lên GitHub

Người dùng yêu cầu đưa mã nguồn lên https://github.com/XuanTrong010/AI_EXAM.git và đã chỉ định URL đích.
Repository hiện Public và chưa có nhánh/commit; không đổi visibility hoặc tạo public tunnel.
Yêu cầu mới ủy quyền commit/push trong nhiệm vụ này, thay giới hạn không tự push của nhiệm vụ chuẩn bị trước.

Phạm vi: snapshot AI Engine/Backend/research/Colab/tài liệu ở main và phase-5/ai-performance-research;
snapshot Frontend cùng tài liệu của nó ở feature/frontend, giữ nguyên source, không tự merge các nhánh.
Không publish .env, token, venv, dữ liệu riêng tư, video, database, trọng số hoặc kết quả notebook có output.
Git Credential Manager dùng tài khoản XuanTrong010; credential chỉ dùng trong bộ nhớ, không lưu vào URL hoặc mã nguồn.

Đã kiểm: scanner363file hiện tại không issue theo heuristic; lịch sử198blob nền không phát hiện secret pattern;
Frontend207file không issue,23testPASS/buildPASS. Bộ Python166PASS từ nhiệm vụ Colab giữ nguyên;
phần notebook chỉ cập nhật URL repository và REPO_REF=main, không đổi logic model.
Build Frontend còn cảnh báo bundle>500kB; Graphify vẫn lỗi môi trường uv trampoline.
Colab thật/Drive và datasettraining thực chưa được kiểm; Phase5 vẫn PARTIAL.

Trạng thái ban đầu: PREPARED. Chưa xác nhận push trong ghi chú này; sau push phải đối chiếu SHA GitHub rồi cập nhật.
[[GITHUB_PUBLISH_RESULTS]], [[GITHUB_PUBLISH_TASK]], [[COLAB_SETUP_HANDOFF]].
