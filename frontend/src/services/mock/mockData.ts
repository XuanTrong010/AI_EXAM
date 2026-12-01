import type {
  DetectionBox,
  EvaluationMetricsSummary,
  FrameAnalysisResult,
  ObjectClassStat,
  ObservationEvent,
  PerformancePoint,
  PoseKeypoint,
  PoseSkeletonConnection,
  Session,
} from '../../types/domain';

/**
 * Dữ liệu tổng hợp (Mock / Demo) dùng cho phát triển giao diện độc lập ở Phase 3.
 * Tuyệt đối không chứa thông tin cá nhân thật hay kết luận gian lận.
 */

export const INITIAL_MOCK_SESSIONS: Session[] = [
  {
    sessionId: 'sim-sess-001',
    name: 'Diễn tập góc chính diện — Kịch bản đặt điện thoại trên bàn',
    videoSource: 'synthetic://exam-room-sim-front-01.demo',
    startedAt: '2026-12-01T07:15:00Z',
    endedAt: null,
    status: 'active',
    modelName: 'yolov8n-sim-demo',
    computeDevice: 'cpu',
    notes: 'Video mô phỏng ánh sáng chuẩn phòng học, không chứa dữ liệu cá nhân thật.',
    totalFrames: 4320,
    observationCount: 5,
    avgFps: 24.4,
    avgLatencyMs: 41.2,
    isMock: true,
  },
  {
    sessionId: 'sim-sess-002',
    name: 'Diễn tập góc nghiêng 30° — Kiểm tra che khuất vùng tay',
    videoSource: 'synthetic://exam-room-sim-angle-02.demo',
    startedAt: '2026-12-01T06:10:00Z',
    endedAt: '2026-12-01T06:24:30Z',
    status: 'completed',
    modelName: 'yolov8n-pose-sim-demo',
    computeDevice: 'cpu',
    notes: 'Đánh giá ổn định ước lượng tư thế khi có vật cản trên mặt bàn.',
    totalFrames: 20880,
    observationCount: 4,
    avgFps: 19.8,
    avgLatencyMs: 50.6,
    isMock: true,
  },
  {
    sessionId: 'sim-sess-003',
    name: 'Diễn tập ánh sáng yếu — Kiểm tra độ nhạy confidence 0.45',
    videoSource: 'synthetic://exam-room-sim-lowlight-03.demo',
    startedAt: '2026-11-30T14:20:00Z',
    endedAt: '2026-11-30T14:32:10Z',
    status: 'completed',
    modelName: 'yolov8s-sim-demo',
    computeDevice: 'cpu',
    notes: 'Thử nghiệm độ nhiễu khung hình khi đèn phòng giảm cường độ.',
    totalFrames: 17520,
    observationCount: 3,
    avgFps: 14.6,
    avgLatencyMs: 68.4,
    isMock: true,
  },
  {
    sessionId: 'sim-sess-004',
    name: 'Diễn tập nhiều người di chuyển qua nền phòng',
    videoSource: 'synthetic://exam-room-sim-multi-04.demo',
    startedAt: '2026-11-30T09:00:00Z',
    endedAt: '2026-11-30T09:08:45Z',
    status: 'stopped',
    modelName: 'yolov8n-sim-demo',
    computeDevice: 'cpu',
    notes: 'Dừng thủ công sau khi kiểm tra kịch bản có người đi ngang nền.',
    totalFrames: 12600,
    observationCount: 2,
    avgFps: 23.1,
    avgLatencyMs: 43.3,
    isMock: true,
  },
  {
    sessionId: 'sim-sess-005',
    name: 'Kiểm tra nguồn cục bộ lỗi định dạng giả lập',
    videoSource: 'synthetic://exam-room-sim-corrupt-05.demo',
    startedAt: '2026-11-29T16:40:00Z',
    endedAt: '2026-11-29T16:40:12Z',
    status: 'error',
    modelName: 'yolov8n-sim-demo',
    computeDevice: 'cpu',
    notes: 'Mô phỏng trạng thái lỗi đọc nguồn video để kiểm thử xử lý lỗi UI.',
    totalFrames: 0,
    observationCount: 0,
    avgFps: null,
    avgLatencyMs: null,
    isMock: true,
  },
];

export const INITIAL_MOCK_EVENTS: ObservationEvent[] = [
  {
    eventId: 'evt-sim-1001',
    sessionId: 'sim-sess-001',
    sessionName: 'Diễn tập góc chính diện — Kịch bản đặt điện thoại trên bàn',
    eventType: 'phone_visible',
    startOffsetMs: 4200,
    endOffsetMs: 7800,
    occurredAt: '2026-12-01T07:15:04Z',
    confidence: 0.86,
    detectedObjects: [
      { label: 'cell phone', confidence: 0.86, bboxNormalized: [0.62, 0.58, 0.08, 0.14] },
      { label: 'person', confidence: 0.94, bboxNormalized: [0.28, 0.14, 0.42, 0.72] },
    ],
    reviewStatus: 'unreviewed',
    reviewerNote: '',
    reviewedAt: null,
    modelVersion: 'mock-yolov8n-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1002',
    sessionId: 'sim-sess-001',
    sessionName: 'Diễn tập góc chính diện — Kịch bản đặt điện thoại trên bàn',
    eventType: 'head_turn_sustained',
    startOffsetMs: 12400,
    endOffsetMs: 16900,
    occurredAt: '2026-12-01T07:15:12Z',
    confidence: 0.74,
    detectedObjects: [
      { label: 'person', confidence: 0.92, bboxNormalized: [0.29, 0.15, 0.41, 0.71] },
    ],
    reviewStatus: 'confirmed_observation',
    reviewerNote: 'Xác nhận góc đầu xoay sang trái trong kịch bản diễn tập số 2.',
    reviewedAt: '2026-12-01T07:18:10Z',
    modelVersion: 'mock-yolov8n-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1003',
    sessionId: 'sim-sess-001',
    sessionName: 'Diễn tập góc chính diện — Kịch bản đặt điện thoại trên bàn',
    eventType: 'object_near_desk',
    startOffsetMs: 21500,
    endOffsetMs: 25100,
    occurredAt: '2026-12-01T07:15:21Z',
    confidence: 0.67,
    detectedObjects: [
      { label: 'book', confidence: 0.67, bboxNormalized: [0.16, 0.62, 0.14, 0.12] },
    ],
    reviewStatus: 'dismissed',
    reviewerNote: 'Vật thể là giấy nháp hợp lệ đặt sẵn trong cảnh mô phỏng.',
    reviewedAt: '2026-12-01T07:19:02Z',
    modelVersion: 'mock-yolov8n-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1004',
    sessionId: 'sim-sess-001',
    sessionName: 'Diễn tập góc chính diện — Kịch bản đặt điện thoại trên bàn',
    eventType: 'phone_visible',
    startOffsetMs: 31200,
    endOffsetMs: 35600,
    occurredAt: '2026-12-01T07:15:31Z',
    confidence: 0.81,
    detectedObjects: [
      { label: 'cell phone', confidence: 0.81, bboxNormalized: [0.58, 0.55, 0.09, 0.15] },
    ],
    reviewStatus: 'uncertain',
    reviewerNote: 'Ánh sáng phản chiếu vào vỏ máy tính cầm tay, cần đối chiếu lại đoạn clip.',
    reviewedAt: '2026-12-01T07:20:45Z',
    modelVersion: 'mock-yolov8n-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1005',
    sessionId: 'sim-sess-001',
    sessionName: 'Diễn tập góc chính diện — Kịch bản đặt điện thoại trên bàn',
    eventType: 'hand_occlusion_region',
    startOffsetMs: 42000,
    endOffsetMs: 45200,
    occurredAt: '2026-12-01T07:15:42Z',
    confidence: 0.62,
    detectedObjects: [
      { label: 'person', confidence: 0.91, bboxNormalized: [0.28, 0.14, 0.42, 0.72] },
    ],
    reviewStatus: 'unreviewed',
    reviewerNote: '',
    reviewedAt: null,
    modelVersion: 'mock-yolov8n-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1006',
    sessionId: 'sim-sess-002',
    sessionName: 'Diễn tập góc nghiêng 30° — Kiểm tra che khuất vùng tay',
    eventType: 'hand_occlusion_region',
    startOffsetMs: 18400,
    endOffsetMs: 22900,
    occurredAt: '2026-12-01T06:10:18Z',
    confidence: 0.71,
    detectedObjects: [
      { label: 'person', confidence: 0.89, bboxNormalized: [0.31, 0.16, 0.38, 0.7] },
    ],
    reviewStatus: 'confirmed_observation',
    reviewerNote: 'Điểm khớp cổ tay phải bị khuất bởi mép bàn diễn tập.',
    reviewedAt: '2026-12-01T06:26:00Z',
    modelVersion: 'mock-yolov8n-pose-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1007',
    sessionId: 'sim-sess-002',
    sessionName: 'Diễn tập góc nghiêng 30° — Kiểm tra che khuất vùng tay',
    eventType: 'head_turn_sustained',
    startOffsetMs: 54000,
    endOffsetMs: 59100,
    occurredAt: '2026-12-01T06:10:54Z',
    confidence: 0.78,
    detectedObjects: [
      { label: 'person', confidence: 0.93, bboxNormalized: [0.3, 0.15, 0.39, 0.71] },
    ],
    reviewStatus: 'unreviewed',
    reviewerNote: '',
    reviewedAt: null,
    modelVersion: 'mock-yolov8n-pose-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1008',
    sessionId: 'sim-sess-002',
    sessionName: 'Diễn tập góc nghiêng 30° — Kiểm tra che khuất vùng tay',
    eventType: 'unknown',
    startOffsetMs: 88200,
    endOffsetMs: 90400,
    occurredAt: '2026-12-01T06:11:28Z',
    confidence: 0.42,
    detectedObjects: [],
    reviewStatus: 'dismissed',
    reviewerNote: 'Mất điểm khớp ngắn do chuyển động nhanh; không xem là sự kiện đáng chú ý.',
    reviewedAt: '2026-12-01T06:28:15Z',
    modelVersion: 'mock-yolov8n-pose-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1009',
    sessionId: 'sim-sess-002',
    sessionName: 'Diễn tập góc nghiêng 30° — Kiểm tra che khuất vùng tay',
    eventType: 'phone_visible',
    startOffsetMs: 112000,
    endOffsetMs: 116500,
    occurredAt: '2026-12-01T06:11:52Z',
    confidence: 0.84,
    detectedObjects: [
      { label: 'cell phone', confidence: 0.84, bboxNormalized: [0.64, 0.61, 0.08, 0.13] },
    ],
    reviewStatus: 'confirmed_observation',
    reviewerNote: 'Thiết bị mô phỏng đặt cạnh cạnh bàn phía phải.',
    reviewedAt: '2026-12-01T06:29:40Z',
    modelVersion: 'mock-yolov8n-pose-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1010',
    sessionId: 'sim-sess-003',
    sessionName: 'Diễn tập ánh sáng yếu — Kiểm tra độ nhạy confidence 0.45',
    eventType: 'phone_visible',
    startOffsetMs: 36500,
    endOffsetMs: 41000,
    occurredAt: '2026-11-30T14:20:36Z',
    confidence: 0.59,
    detectedObjects: [
      { label: 'cell phone', confidence: 0.59, bboxNormalized: [0.52, 0.64, 0.07, 0.11] },
    ],
    reviewStatus: 'uncertain',
    reviewerNote: 'Độ sáng thấp khiến confidence giảm dưới 0.65.',
    reviewedAt: '2026-11-30T14:40:00Z',
    modelVersion: 'mock-yolov8s-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1011',
    sessionId: 'sim-sess-003',
    sessionName: 'Diễn tập ánh sáng yếu — Kiểm tra độ nhạy confidence 0.45',
    eventType: 'object_near_desk',
    startOffsetMs: 74200,
    endOffsetMs: 77800,
    occurredAt: '2026-11-30T14:21:14Z',
    confidence: 0.63,
    detectedObjects: [
      { label: 'notebook', confidence: 0.63, bboxNormalized: [0.22, 0.67, 0.15, 0.11] },
    ],
    reviewStatus: 'unreviewed',
    reviewerNote: '',
    reviewedAt: null,
    modelVersion: 'mock-yolov8s-v0',
    isMock: true,
  },
  {
    eventId: 'evt-sim-1012',
    sessionId: 'sim-sess-004',
    sessionName: 'Diễn tập nhiều người di chuyển qua nền phòng',
    eventType: 'multiple_persons_in_frame',
    startOffsetMs: 14500,
    endOffsetMs: 21300,
    occurredAt: '2026-11-30T09:00:14Z',
    confidence: 0.91,
    detectedObjects: [
      { label: 'person', confidence: 0.95, bboxNormalized: [0.26, 0.15, 0.36, 0.72] },
      { label: 'person', confidence: 0.88, bboxNormalized: [0.71, 0.12, 0.22, 0.64] },
    ],
    reviewStatus: 'confirmed_observation',
    reviewerNote: 'Người hỗ trợ diễn tập đi ngang phía sau bàn để kiểm thử phát hiện đa đối tượng.',
    reviewedAt: '2026-11-30T09:15:00Z',
    modelVersion: 'mock-yolov8n-v0',
    isMock: true,
  },
];

export const MOCK_PERFORMANCE_SERIES: PerformancePoint[] = [
  { timestampLabel: '00:00', offsetSec: 0, fps: 23.8, latencyMs: 42.1, inferenceMs: 31.4, eventCount: 1, cpuPercent: 48, gpuPercent: null },
  { timestampLabel: '00:10', offsetSec: 10, fps: 24.5, latencyMs: 40.8, inferenceMs: 30.1, eventCount: 2, cpuPercent: 52, gpuPercent: null },
  { timestampLabel: '00:20', offsetSec: 20, fps: 24.1, latencyMs: 41.5, inferenceMs: 30.9, eventCount: 1, cpuPercent: 50, gpuPercent: null },
  { timestampLabel: '00:30', offsetSec: 30, fps: 22.9, latencyMs: 43.7, inferenceMs: 32.8, eventCount: 3, cpuPercent: 56, gpuPercent: null },
  { timestampLabel: '00:40', offsetSec: 40, fps: 24.8, latencyMs: 40.3, inferenceMs: 29.7, eventCount: 2, cpuPercent: 49, gpuPercent: null },
  { timestampLabel: '00:50', offsetSec: 50, fps: 25.1, latencyMs: 39.8, inferenceMs: 29.2, eventCount: 1, cpuPercent: 47, gpuPercent: null },
  { timestampLabel: '01:00', offsetSec: 60, fps: 23.6, latencyMs: 42.4, inferenceMs: 31.6, eventCount: 2, cpuPercent: 53, gpuPercent: null },
  { timestampLabel: '01:10', offsetSec: 70, fps: 24.2, latencyMs: 41.3, inferenceMs: 30.5, eventCount: 0, cpuPercent: 46, gpuPercent: null },
  { timestampLabel: '01:20', offsetSec: 80, fps: 24.9, latencyMs: 40.1, inferenceMs: 29.5, eventCount: 2, cpuPercent: 51, gpuPercent: null },
  { timestampLabel: '01:30', offsetSec: 90, fps: 24.4, latencyMs: 41.0, inferenceMs: 30.4, eventCount: 1, cpuPercent: 49, gpuPercent: null },
];

export const MOCK_OBJECT_CLASS_STATS: ObjectClassStat[] = [
  { className: 'person', displayLabel: 'Người (diễn tập)', count: 428, avgConfidence: 0.93 },
  { className: 'cell phone', displayLabel: 'Điện thoại (vật thể mẫu)', count: 47, avgConfidence: 0.79 },
  { className: 'book', displayLabel: 'Tài liệu / Sổ tay', count: 31, avgConfidence: 0.68 },
  { className: 'laptop', displayLabel: 'Thiết bị màn hình', count: 18, avgConfidence: 0.74 },
  { className: 'cup', displayLabel: 'Vật dụng bàn học', count: 24, avgConfidence: 0.71 },
];

/**
 * Mẫu cấu hình minh họa UI (chỉ hiện khi người dùng bật công tắc xem mẫu bố cục).
 * Ghi nhãn rõ ràng không phải kết quả thực nghiệm thật.
 */
export const DEMO_EVALUATION_TEMPLATES: EvaluationMetricsSummary[] = [
  {
    configId: 'demo-cfg-1',
    configName: '[Minh họa UI] Baseline CPU 640px',
    modelName: 'yolov8n-sim-demo',
    inputSize: 640,
    device: 'cpu',
    precision: 0.84,
    recall: 0.78,
    f1Score: 0.81,
    mAP50: 0.82,
    avgFps: 24.4,
    avgLatencyMs: 41.2,
    datasetTag: 'MOCK_TEMPLATE_ONLY',
    isMock: true,
  },
  {
    configId: 'demo-cfg-2',
    configName: '[Minh họa UI] Cấu hình nhỏ 416px',
    modelName: 'yolov8n-sim-demo',
    inputSize: 416,
    device: 'cpu',
    precision: 0.79,
    recall: 0.74,
    f1Score: 0.76,
    mAP50: 0.77,
    avgFps: 31.2,
    avgLatencyMs: 32.1,
    datasetTag: 'MOCK_TEMPLATE_ONLY',
    isMock: true,
  },
  {
    configId: 'demo-cfg-3',
    configName: '[Minh họa UI] Mô hình lớn hơn 640px',
    modelName: 'yolov8s-sim-demo',
    inputSize: 640,
    device: 'cpu',
    precision: 0.88,
    recall: 0.83,
    f1Score: 0.85,
    mAP50: 0.86,
    avgFps: 14.6,
    avgLatencyMs: 68.4,
    datasetTag: 'MOCK_TEMPLATE_ONLY',
    isMock: true,
  },
];

export const POSE_SKELETON_CONNECTIONS: PoseSkeletonConnection[] = [
  { from: 'nose', to: 'left_shoulder' },
  { from: 'nose', to: 'right_shoulder' },
  { from: 'left_shoulder', to: 'right_shoulder' },
  { from: 'left_shoulder', to: 'left_elbow' },
  { from: 'left_elbow', to: 'left_wrist' },
  { from: 'right_shoulder', to: 'right_elbow' },
  { from: 'right_elbow', to: 'right_wrist' },
  { from: 'left_shoulder', to: 'left_hip' },
  { from: 'right_shoulder', to: 'right_hip' },
  { from: 'left_hip', to: 'right_hip' },
];

/**
 * Tạo khung kết quả phân tích mô phỏng đồng bộ với offsetMs của cảnh diễn tập tổng hợp.
 * Mọi tọa độ được chuẩn hóa trong [0..1] để VideoOverlay tự co giãn chính xác.
 */
export function buildSyntheticFrameAnalysis(offsetMs: number): FrameAnalysisResult {
  const sec = (offsetMs % 60000) / 1000;
  const swayX = Math.sin(sec * 0.7) * 0.025;
  const headTurnX = Math.sin(sec * 0.45) * 0.032;
  const phoneVisible = (sec >= 4 && sec <= 12) || (sec >= 24 && sec <= 36) || (sec >= 44 && sec <= 54);
  const deskObjectVisible = sec >= 14 && sec <= 28;

  const detections: DetectionBox[] = [
    {
      id: 'det-person-1',
      label: 'person',
      displayLabel: 'person (diễn tập)',
      confidence: 0.93 + Math.sin(sec) * 0.02,
      x: 0.31 + swayX,
      y: 0.14,
      width: 0.38,
      height: 0.72,
      category: 'person',
    },
  ];

  if (phoneVisible) {
    detections.push({
      id: 'det-phone-1',
      label: 'cell phone',
      displayLabel: 'cell phone (mẫu)',
      confidence: 0.82 + Math.cos(sec * 1.2) * 0.05,
      x: 0.64 + Math.sin(sec * 0.9) * 0.015,
      y: 0.62,
      width: 0.11,
      height: 0.16,
      category: 'device',
    });
  }

  if (deskObjectVisible) {
    detections.push({
      id: 'det-book-1',
      label: 'notebook',
      displayLabel: 'notebook (bàn học)',
      confidence: 0.72,
      x: 0.18,
      y: 0.66,
      width: 0.14,
      height: 0.13,
      category: 'object',
    });
  }

  const centerX = 0.5 + swayX;
  const poseKeypoints: PoseKeypoint[] = [
    { id: 'nose', name: 'Mũi', x: centerX + headTurnX, y: 0.27, visibility: 0.95 },
    { id: 'left_shoulder', name: 'Vai trái', x: centerX - 0.11, y: 0.42, visibility: 0.96 },
    { id: 'right_shoulder', name: 'Vai phải', x: centerX + 0.11, y: 0.42, visibility: 0.96 },
    { id: 'left_elbow', name: 'Khuỷu trái', x: centerX - 0.15, y: 0.56, visibility: 0.91 },
    { id: 'right_elbow', name: 'Khuỷu phải', x: centerX + 0.15, y: 0.56, visibility: 0.9 },
    {
      id: 'left_wrist',
      name: 'Cổ tay trái',
      x: centerX - 0.09,
      y: 0.66 + Math.sin(sec * 1.1) * 0.02,
      visibility: 0.88,
    },
    {
      id: 'right_wrist',
      name: 'Cổ tay phải',
      x: phoneVisible ? 0.67 : centerX + 0.09,
      y: phoneVisible ? 0.68 : 0.66 + Math.cos(sec * 1.1) * 0.02,
      visibility: 0.87,
    },
    { id: 'left_hip', name: 'Hông trái', x: centerX - 0.08, y: 0.72, visibility: 0.82 },
    { id: 'right_hip', name: 'Hông phải', x: centerX + 0.08, y: 0.72, visibility: 0.82 },
  ];

  const fps = Number((24.2 + Math.sin(sec * 1.4) * 1.1).toFixed(1));
  const inferenceMs = Number((30.4 + Math.cos(sec * 1.1) * 2.1).toFixed(1));
  const latencyMs = Number((inferenceMs + 10.6).toFixed(1));

  return {
    frameIndex: Math.floor((offsetMs / 1000) * 24),
    offsetMs,
    fps,
    latencyMs,
    inferenceMs,
    processingStatus: 'mock_simulation',
    detections,
    poseKeypoints,
    isMock: true,
  };
}
