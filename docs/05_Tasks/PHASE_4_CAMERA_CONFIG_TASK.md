---
title: "Nhiệm vụ sửa cấu hình camera Phase 4"
type: phase-plan
status: done
phase: 4
owner: Codex
created: 2026-12-01
updated: 2026-12-01
tags:
  - ai-exam-guard
  - phase-4
---

# Nhiệm vụ sửa cấu hình camera Phase 4

OwnerCodex, chỉ xử lý AEG_WEBCAM_ENABLED và hướng dẫn/diagnostic/test. Không đổi kiến trúc/Frontend.
- [x] Xác minh .env thiếu, process flag thiếu, defaultfalse; .env.example không tự nạp.
- [x] Kiểm thứ tự process>.env>default và ROOT thay vì cwd; giữ nguyên logic.
- [x] Tạo .envtrue cục bộ bị ignore, giữ mặc định an toàn của repo.
- [x] Script startup hiển thị flag/root, restart live có enabled=true.
- [x] Discovery/selection laptop và DroidCam thật không capture; USB selection qua fake.
- [x] Kiểm consent/activation/token/CORS/privacy và hồi quy129PASS/6SKIP.
- [x] Đồng bộ Obsidian và báo cáo giới hạn vật lý.

Không còn việc triển khai cho nhiệm vụ cấu hình này. Physicalcapture chỉ sau yêu cầu chủ động của người vận hành;
USB/phone frames chưa kiểm, không đóng các mục NOTTESTED của Phase4 chung.
[[PHASE_4_CAMERA_CONFIG_FIX]], [[PHASE_4_CAMERA_CONFIG_RESULTS]], [[PHASE_4_PROGRESS]].
