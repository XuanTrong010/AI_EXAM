---
title: "Kiểm tra trước khi đưa lên GitHub"
type: operation
status: published
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - github
---

# Kiểm tra trước khi đưa lên GitHub

Phạm vi kiểm: current working tree, snapshot Frontend và commit nền trước khi publish.
Scanner chỉ là heuristic, không chứng nhận tuyệt đối không có dữ liệu cá nhân hoặc mọi loại secret.
Giữ các kiểm thử166pytestPASS/9cell offlineWindows của Colab setup, không coi đã chạy Colab.
Frontend chạy lại npm run test:23PASS; npm run build:PASS, cảnh báo bundle>500kB.
Không mở camera hoặc chạy E2E có thể ngắt phiên người dùng trong nhiệm vụ publish.
GitHub hiện chưa có nhánh; phải dùng push không force và kiểm refs sau khi đẩy.
[[GITHUB_PUBLISH_HANDOFF]], [[COLAB_SETUP_RESULTS]].

## Đã xác minh trên GitHub

Repository: [XuanTrong010/AI_EXAM](https://github.com/XuanTrong010/AI_EXAM), Public như khi người dùng chỉ định; không đổi visibility.
Main và phase-5/ai-performance-research đã nhận code snapshot `00772c0a9b412a91eda32961b12c4e1a2c09e6d4`.
Frontend ở feature/frontend có snapshot `1ef93cb4349c6f76a0669469c57401019f5a56b9`; source giữ nguyên, không merge vào main.
Commit ghi nhận bàn giao sau đó chỉ cập nhật tài liệu/proof; không sửa logic AI/Frontend.
Notebook đã đọc từ GitHub:27cell, URLrepo và REPO_REFmain đúng. [Mở Colab](https://colab.research.google.com/github/XuanTrong010/AI_EXAM/blob/main/notebooks/AI_Exam_Guard_Colab.ipynb).
Colab chưa thực thi thật; kiểm API notebook không phải kiểm runtimeGPU/Drive.
Stage trước commit:288file AI/Backend/Colab và37fileFrontend đã qua scanner không issue; không force-push.
Sau cập nhật URL notebook:3test deliveryPASS0.17s;166pytest trước đó giữ bằng chứng riêng. Frontend23tests/buildPASS.
Snapshot Frontend207file đối chiếu bytehash trước/sau commit, không sửa nguồn.
