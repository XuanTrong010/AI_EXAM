---
title: "Đưa mã nguồn dự án lên GitHub"
type: operation
status: published
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - github
---

# Đưa mã nguồn dự án lên GitHub

- [x] Xác nhận URL repository do người dùng cung cấp và tài khoản đã đăng nhập.
- [x] Kiểm repository Public đang trống; không đổi visibility.
- [x] Rà ignore/secret/file size/notebook outputs và lịch sử nền.
- [x] Kiểm Frontend23test/build; giữ source riêng, không merge vào Backend.
- [x] Commit snapshot đã rà và push main/phase-5/feature/frontend không force.
- [x] Đối chiếu SHA GitHub, cập nhật bàn giao và xác nhận working tree.
[[GITHUB_PUBLISH_HANDOFF]], [[GITHUB_PUBLISH_RESULTS]].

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
