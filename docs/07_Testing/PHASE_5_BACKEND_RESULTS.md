---
title: "Kết quả Backend Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Kết quả Backend Phase 5

Hồi quy cuối: **157 PASS,0 FAIL,0 SKIP,21.36s**, XML evidence/phase5/phase5-final-tests.xml.
135 baseline +22 test mới gồm22 testcases parametrized, model/API/WS/dataset/metrics/queue/warmup.
1 cảnh báo Starlette về HTTPXdeprecated, giữ nguyên không che giấu/nâng dependencies.
`pip check`: No broken requirements found. Dependencies không đổi so Phase 4.
22 test mới nằm tests/research/test_research.py, tests/backend/test_phase5_api.py, tests/ai_engine/test_phase5_performance.py.
Model thật là smoke CGI, phần lớn test còn lại dùng dữ liệu tổng hợp/mock; không coi 157 bài là 157 kiểm thiết bị thật.

| Đo HTTP loopback,30 mẫu/route | mean ms | p95 ms |
| --- | ---: | ---: |
| /health | 1.300 | 1.603 |
| /api/v1/sessions | 2.375 | 3.024 |
| /api/v1/dashboard/summary | 3.784 | 4.336 |
| /api/v1/cameras | 4.191 | 4.574 |


Database count mean 0.204 ms/p95 0.328 ms gồm vòng đời database session,30 mẫu, database tạm.
JPEG roundtrip 3 mẫu mean 3.055 ms; WS heartbeat RTT 3 mẫu mean 1570.751 ms gồm backlog/rate 500 ms,
không one-way WS latency, không E2Ebrowser. Không báo số này là model inference.
StartPOST63.48/60.68/60.12ms; start→ready476.03/198.68/196.72ms;
pipeline691.21/109.69/81.04ms (mean3frame mỗi cycle, gồm cold initialization),
inference35.61/27.59/32.35ms. Worker692.49/110.50/81.62ms;
backend ingest1.81/1.99/0.94ms; queuewait0.48/0.97/0.21ms.
Warmup0 như legacy trong benchmark này; không đánh đồng start→ready với frame đầu render.

Frontend thực tại D:/AI-EXAM: `E2E_LIVE_BACKEND=1 npm.cmd run test:e2e` →4 PASS9.8s:
2 bài Phase 3 mock/responsive,2 bài Phase 4LiveBackend0.5/CGI/REST/WS/preview/responsive.
Vite tại127.0.0.1:5173, Backend127.0.0.1:8000, AEG_DATA_DIR=.tools/phase5-e2e-data,
AEG_SOURCE_ROOT=.tools/fixtures, AEG_WEBCAM_ENABLED=false trong process. Không sửa Frontend hoặc mở camera.
Các server này đã dừng, không đổi .env cục bộ. E2Ekhông phải đo hiển thị FPS hoặc sensorE2E.

Camera2openFAILnative, compatibility NOT_TESTED; researchtraining/evalBLOCKEDthiếu nhãn.
Graphify update . FAIL môi trường uv trampoline, graph NOT_UPDATED; không cài lại hoặc đổi Windowspolicy.
[[PHASE_5_BASELINE_RESULTS]], [[STABILITY_TEST_REPORT]], [[PHASE_5_CODEX_HANDOFF]].

## Kiểm tra bàn giao bổ sung

Sáu GET mới cùng hai định dạng JSON/CSV trả200 qua TCP loopback với SQLite tạm; kho có16 artifact
do benchmark CGI và trạng thái blocked tạo ra. Ba lệnh CLI validate/evaluate-actions/evaluate-detection
PASS trên oracle số học synthetic, không dùng kết quả toy làm accuracy thực tế.
Script register đã kiểm với snapshot --system-json và giữ hardware/notes trong schema.
Evidence: `evidence/phase5/phase5-delivery-check.json`.
Sáu smoke model thật thuộc test_real_models/test_real_integration/test_real_preview;
tổng phân nhóm pytest:55 AI Engine,85 Backend,15 research,2 health.
