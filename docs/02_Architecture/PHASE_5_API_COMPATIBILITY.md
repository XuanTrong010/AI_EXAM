---
title: "Tương thích API Phase 5"
type: phase-report
status: reference
created: 2026-12-02
updated: 2026-12-02
tags:
  - ai-exam-guard
  - phase-5
---

# Tương thích API Phase 5

Backend0.5.0 giữ REST camelCase, WS envelope schema_version1/snake_case như Phase 4. Không sửa Frontend.
Thay đổi cộng thêm theo nhiệm vụ Phase 5; owner Frontend chưa xác nhận nhận bàn giao, không coi là đã nghiệm thu UI mới.

| Endpoint mới | Response / query |
| --- | --- |
| GET /api/v1/performance/profiles | ProfileRead[]: profileId/name/config/eligibleDevices/cameraResolutionVerified/limitations |
| GET /api/v1/system | python/platform/cpu/logicalProcessors/ramBytes/gpuAvailable/gpuName/cudaRuntime/versions |
| GET /api/v1/research/status | status=BLOCKED/datasetAvailable=false/trainedModelAvailable=false/prototypeLabels/intendedLabels/reason/liveSessionActionClassification=false |
| GET /api/v1/experiments | ExperimentRecord[], limit1..100 default20, offset0..10000 default0; [] nếu chưa có artifact |
| GET /api/v1/experiments/{identifier} | ExperimentRecord; UUID không hợp lệ/không có →404 EXPERIMENT_NOT_FOUND |
| GET /api/v1/experiments/{identifier}/export | format=json hoặc csv; attachment; query khác422 |

ExperimentRecord: experimentId(UUID)/timestamp(UTC)/kind(benchmark,detection_evaluation,action_evaluation,synthetic_validation)/
status(completed,blocked)/dataKind(synthetic,simulated_video,consented_rehearsal,public_licensed,not_available)/
modelName/modelVersion/datasetVersion/hardware/seed/configuration/metrics/counts/labels/confusionMatrix/limitations.
metrics là số hoặc null, counts số nguyên không âm; confusionMatrix hàng=nhãn thật, cột=dự đoán theo labels.
Không có artifact không có nghĩa chất lượng model bằng0. Blocked có metrics rỗng/null; không vẽ thành zero accuracy.

ProcessingSettings và SettingsPatch thêm:
| Trường camelCase | Mặc định | Ràng buộc / hiệu lực |
| --- | --- | --- |
| precision | fp32 | fp32 hoặc fp16; fp16 cần GPU khả dụng và detectionEnabled |
| warmupFrames | 0 | integer0..5, trước xử lý; không publish frame warmup |
| liveLatest | false | chỉ camera; file không bỏ frame ngầm |
| cameraWidth/cameraHeight | null | integer160..3840 /120..2160; requested, chưa verified |
| cameraFps/cameraBufferSize | null | integer1..120 /1..8; driver có thể bỏ qua |
| jpegQuality | 75 | integer50..95; chỉ khi preview đã bật chủ động |

Session config là snapshot áp dụng lần start của phiên; PATCH settings mặc định áp dụng phiên tiếp theo,
không đổi cấu hình phiên đang chạy. Các kiểm tra model/device/consent/privacy/source cũ giữ nguyên.
Ví dụ cấu hình mới (mẫu schema, không phải kết quả):
```json
{"modelName":"yolo26n","computeDevice":"cpu","inputImageSize":320,"poseEnabled":false,"precision":"fp32","warmupFrames":1,"liveLatest":false,"jpegQuality":60,"previewEnabled":false}
```
Đọc profile rồi gửi config đầy đủ vào create session; không có global auto-switch profile.
Profile performance=YOLO320/JPEG60/latest; balanced=YOLO640/JPEG75/latest;
quality=combined640/JPEG90/latest; research=combined640/JPEG75/sequential.
Các profile mặc định CPU FP32, previewEnabled=false, request camera640x480@30/buffer1 chỉ ba profile live.
Tên quality không chứng minh accuracy. precision GPU là lựa chọn chủ động, không tự bật.

WS không thêm action event hoặc đổi discriminator. processingTime bổ sung monitor_ms/jpeg_encode_ms/frame_age_ms;
sampling chỉ thêm live_capture_dropped_frames khi latest. metrics FPS là xử lý, không camera/hiển thị.
Không cộng yolo_* vào detection_ms lần nữa, không gọi frame_age_ms là E2E.
Frontend hiện có vẫn dùng schema cũ và được kiểm bằng4Playwright PASS; UI profiles/system/experiments dành Antigravity triển khai.
Không vẽ action cá nhân hoặc toy metric thành dữ liệu thật. Chi tiết machine-readable tại backend/openapi.json.
[[API_CONTRACT]], [[WEBSOCKET_PROTOCOL]], [[PHASE_5_CODEX_HANDOFF]].

ExperimentRecord bổ sung `notes` (string, default rỗng, tối đa2000 ký tự), chỉ ghi chú nghiên cứu tổng hợp. Hardware của bản ghi benchmark lấy từ profile hoặc snapshot /system cùng máy qua --system-json; không suy ra khi chưa có bằng chứng.
