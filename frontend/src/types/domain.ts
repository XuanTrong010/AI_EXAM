/**
 * Định nghĩa kiểu dữ liệu nghiệp vụ cho AI Exam Guard (Phase 3).
 * Mọi tên sự kiện và trạng thái giữ trung lập, chỉ mô tả quan sát, không kết luận gian lận.
 */

export type ApiMode = 'mock' | 'live';

export type ConnectionState = 'connected' | 'mock' | 'connecting' | 'disconnected' | 'error';

export type SessionStatus = 'active' | 'completed' | 'stopped' | 'error';

export type ReviewStatus =
  | 'unreviewed'
  | 'confirmed_observation'
  | 'dismissed'
  | 'uncertain';

export type ObservationEventType =
  | 'phone_visible'
  | 'object_near_desk'
  | 'head_turn_sustained'
  | 'hand_occlusion_region'
  | 'multiple_persons_in_frame'
  | 'unknown';

export type AiModelOption =
  | 'yolov8n-sim-demo'
  | 'yolov8s-sim-demo'
  | 'yolov8n-pose-sim-demo';

export type ComputeDevice = 'cpu' | 'gpu';

export type InputImageSize = 320 | 416 | 640 | 1280;

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'unavailable';
  service: string;
  aiProcessorStatus: 'mock_ready' | 'idle' | 'running' | 'unavailable';
  checkedAt: string;
  isMock: boolean;
  latencyMs?: number;
}

export interface Session {
  sessionId: string;
  name: string;
  videoSource: string;
  startedAt: string;
  endedAt: string | null;
  status: SessionStatus;
  modelName: AiModelOption | string;
  computeDevice: ComputeDevice;
  notes: string;
  totalFrames: number;
  observationCount: number;
  avgFps: number | null;
  avgLatencyMs: number | null;
  isMock: boolean;
}

export interface CreateSessionInput {
  name: string;
  videoSource: string;
  modelName: AiModelOption;
  computeDevice: ComputeDevice;
  notes: string;
  consentConfirmed: boolean;
}

export interface UpdateSessionInput {
  name?: string;
  notes?: string;
  modelName?: AiModelOption;
}

export interface DetectedObjectInfo {
  label: string;
  confidence: number;
  bboxNormalized: [number, number, number, number]; // [x, y, width, height] trong [0, 1]
}

export interface ObservationEvent {
  eventId: string;
  sessionId: string;
  sessionName: string;
  eventType: ObservationEventType;
  startOffsetMs: number;
  endOffsetMs: number;
  occurredAt: string;
  confidence: number;
  detectedObjects: DetectedObjectInfo[];
  reviewStatus: ReviewStatus;
  reviewerNote: string;
  reviewedAt: string | null;
  modelVersion: string;
  isMock: boolean;
}

export interface UpdateEventReviewInput {
  reviewStatus: ReviewStatus;
  reviewerNote: string;
}

export interface DetectionBox {
  id: string;
  label: string;
  displayLabel: string;
  confidence: number;
  x: number; // [0..1]
  y: number; // [0..1]
  width: number; // [0..1]
  height: number; // [0..1]
  category: 'device' | 'person' | 'object';
}

export interface PoseKeypoint {
  id: string;
  name: string;
  x: number; // [0..1]
  y: number; // [0..1]
  visibility: number; // [0..1]
}

export interface PoseSkeletonConnection {
  from: string;
  to: string;
}

export interface FrameAnalysisResult {
  frameIndex: number;
  offsetMs: number;
  fps: number;
  latencyMs: number;
  inferenceMs: number;
  processingStatus: 'running' | 'paused' | 'idle' | 'mock_simulation';
  detections: DetectionBox[];
  poseKeypoints: PoseKeypoint[];
  isMock: boolean;
}

export interface PerformancePoint {
  timestampLabel: string;
  offsetSec: number;
  fps: number;
  latencyMs: number;
  inferenceMs: number;
  eventCount: number;
  cpuPercent: number | null;
  gpuPercent: number | null;
}

export interface ObjectClassStat {
  className: string;
  displayLabel: string;
  count: number;
  avgConfidence: number;
}

export interface EvaluationMetricsSummary {
  configId: string;
  configName: string;
  modelName: string;
  inputSize: InputImageSize;
  device: ComputeDevice;
  precision: number;
  recall: number;
  f1Score: number;
  mAP50: number;
  avgFps: number;
  avgLatencyMs: number;
  datasetTag: string;
  isMock: boolean;
}

export interface AnalyticsOverview {
  totalFramesProcessed: number;
  avgFps: number;
  avgLatencyMs: number;
  avgInferenceMs: number;
  hardwareTelemetryAvailable: boolean;
  cpuUsageAvgPercent: number | null;
  gpuUsageAvgPercent: number | null;
  timeSeries: PerformancePoint[];
  objectClassStats: ObjectClassStat[];
  /**
   * Chỉ chứa dữ liệu thật khi Backend/Phase 1 trả kết quả đánh giá.
   * Ở Mock Mode mặc định rỗng để không bịa số liệu thực nghiệm.
   */
  realEvaluationResults: EvaluationMetricsSummary[];
  /**
   * Bố cục minh họa chỉ hiển thị khi người dùng chủ động bật chế độ xem mẫu giao diện.
   */
  demoEvaluationTemplates: EvaluationMetricsSummary[];
  isMock: boolean;
}

export interface DashboardSummary {
  totalSessions: number;
  activeSessions: number;
  totalObservations: number;
  unreviewedObservations: number;
  aiStatus: 'mock_ready' | 'running' | 'idle' | 'unavailable';
  avgFps: number;
  avgLatencyMs: number;
  performanceSeries: PerformancePoint[];
  recentSessions: Session[];
  isMock: boolean;
}

export interface ResearchReport {
  reportId: string;
  sessionId: string;
  sessionName: string;
  generatedAt: string;
  modelName: string;
  computeDevice: ComputeDevice;
  inputSize: InputImageSize;
  confidenceThreshold: number;
  videoSource: string;
  totalFrames: number;
  avgFps: number | null;
  avgLatencyMs: number | null;
  observationSummary: {
    total: number;
    byType: Record<ObservationEventType, number>;
    byReviewStatus: Record<ReviewStatus, number>;
  };
  researchNotes: string;
  events: ObservationEvent[];
  isMock: boolean;
}

export interface OverlaySettings {
  showBoundingBox: boolean;
  showLabelsAndConfidence: boolean;
  showPoseLandmark: boolean;
  showFps: boolean;
  showLatency: boolean;
}

export interface AppSettings {
  modelName: AiModelOption;
  computeDevice: ComputeDevice;
  confidenceThreshold: number;
  inputImageSize: InputImageSize;
  overlays: OverlaySettings;
  privacy: {
    storeVideoByDefault: false;
    externalUploadDisabled: true;
    identityRecognitionDisabled: true;
  };
  apiMode: ApiMode;
}

export interface WebSocketEventEnvelope {
  schema_version: number;
  type: 'event.created' | 'session.status' | 'metrics.tick';
  sequence: number;
  data: {
    event_id: string;
    session_id: string;
    event_type: ObservationEventType;
    start_offset_ms: number;
    end_offset_ms: number;
    confidence: number;
    review_status: ReviewStatus;
  };
}
