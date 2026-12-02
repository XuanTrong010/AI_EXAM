/**
 * Định nghĩa kiểu dữ liệu nghiệp vụ cho AI Exam Guard (Phase 4 — đồng bộ Backend 0.4.0 OpenAPI).
 * Mọi tên sự kiện và trạng thái giữ trung lập, chỉ mô tả quan sát, không kết luận gian lận.
 */

export type ApiMode = 'mock' | 'live';

export type ConnectionState = 'connected' | 'mock' | 'connecting' | 'disconnected' | 'error';

/**
 * Trạng thái vòng đời phiên chính thức từ Backend 0.4.0 (không ánh xạ trung gian sang active/stopped).
 */
export type SessionStatus =
  | 'created'
  | 'starting'
  | 'running'
  | 'stopping'
  | 'completed'
  | 'failed';

export type PreviewStatus = 'starting' | 'running' | 'stopping' | 'completed' | 'failed';

export type ReviewStatus =
  | 'unreviewed'
  | 'confirmed_observation'
  | 'dismissed'
  | 'uncertain';

export type ObservationEventType =
  | 'phone_visible'
  | 'multiple_persons_in_frame'
  | 'object_near_desk'
  | 'head_turn_sustained'
  | 'hand_occlusion_region'
  | 'unknown';

export type SourceType = 'image' | 'video' | 'webcam';

export type AiModelOption = 'yolo26n' | 'pose-lite' | 'combined';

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

export interface PrivacySettings {
  storeVideoByDefault: false;
  externalUploadDisabled: true;
  identityRecognitionDisabled: true;
  storePoseLandmarks: false;
}

export interface OverlaySettings {
  showBoundingBox: boolean;
  showLabelsAndConfidence: boolean;
  showPoseLandmark: boolean;
  showFps: boolean;
  showLatency: boolean;
}

export interface ProcessingSettings {
  modelName: AiModelOption;
  computeDevice: ComputeDevice;
  confidenceThreshold: number;
  inputImageSize: InputImageSize;
  detectionEnabled: boolean;
  poseEnabled: boolean;
  frameStep: number;
  previewEnabled: boolean;
  maxGapMs: number;
  eventMinDurationMs: number;
  eventCooldownMs: number;
  overlays: OverlaySettings;
  privacy: PrivacySettings;
}

export type SettingsPatchInput = Partial<Omit<ProcessingSettings, 'overlays' | 'privacy'>> & {
  overlays?: OverlaySettings;
};

export interface ModelInfo {
  modelId: AiModelOption | string;
  name: string;
  available: boolean;
  detectionEnabled: boolean;
  poseEnabled: boolean;
  devices: ComputeDevice[];
  classes: string[];
}

export interface ModelsCatalog {
  models: ModelInfo[];
  cpuAvailable: boolean;
  gpuAvailable: boolean;
}

export interface SourceItem {
  sourceId: string;
  sourceType: 'image' | 'video';
  bytes: number;
}

export interface CameraDevice {
  sourceId: string;
  index: number;
  name: string;
  deviceToken: string;
  backend: 'dshow';
  captureStatus: 'not_tested';
}

export interface CamerasInventory {
  enabled: boolean;
  enumerationSupported: boolean;
  devices: CameraDevice[];
  errorCode: string | null;
}

export interface SourceRequestInput {
  videoSource: string;
  sourceType: SourceType;
  consentConfirmed: true;
  activateWebcam: boolean;
  cameraToken?: string | null;
}

export interface SourceCheckResult {
  readable: boolean;
  width: number;
  height: number;
  sourceFps: number;
  fpsIsEstimated: boolean;
  frameIndex: number;
  offsetMs: number;
}

export interface PreviewState {
  previewId: string;
  status: PreviewStatus;
  sourceType: SourceType;
  errorCode: string | null;
  frameIndex: number | null;
  offsetMs: number | null;
  width: number | null;
  height: number | null;
  overlayRendered: boolean;
  expiresInSeconds: number;
}

export interface PreviewFrameData {
  objectUrl: string;
  frameIndex: number | null;
  offsetMs: number | null;
  width: number | null;
  height: number | null;
  overlayRendered: boolean;
}

export interface Session {
  sessionId: string;
  name: string;
  videoSource: string;
  sourceType: SourceType | string;
  status: SessionStatus;
  createdAt: string;
  startedAt: string | null;
  endedAt: string | null;
  modelName: AiModelOption | string;
  computeDevice: ComputeDevice | string;
  notes: string;
  config?: ProcessingSettings;
  modelVersions?: Record<string, string>;
  totalFrames: number;
  observationCount: number;
  avgFps: number | null;
  avgLatencyMs: number | null;
  isMock: boolean;
  stopReason?: string | null;
}

export interface CreateSessionInput {
  name: string;
  videoSource: string;
  sourceType: SourceType;
  modelName?: AiModelOption;
  computeDevice?: ComputeDevice;
  notes: string;
  consentConfirmed: boolean;
  config?: ProcessingSettings;
}

export interface UpdateSessionInput {
  name?: string;
  notes?: string;
  modelName?: AiModelOption;
  config?: ProcessingSettings;
}

export interface StartSessionInput {
  activateWebcam?: boolean;
  cameraToken?: string | null;
}

export interface DetectedObjectInfo {
  label: string;
  confidence: number;
  bboxNormalized?: [number, number, number, number];
}

export interface ObservationEvent {
  eventId: string;
  sessionId: string;
  sessionName: string;
  eventType: ObservationEventType | string;
  startOffsetMs: number;
  endOffsetMs: number;
  occurredAt: string;
  confidence: number;
  detectedObjects: DetectedObjectInfo[];
  sceneStatistics?: Record<string, unknown>;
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
  sampling?: Record<string, number>;
  detectionEnabled?: boolean;
  poseEnabled?: boolean;
  width?: number;
  height?: number;
  previewAvailable?: boolean;
}

export interface MetricSample {
  metricId: string;
  sessionId: string;
  timestamp: string;
  offsetMs: number;
  fps: number;
  latencyMs: number;
  inferenceMs: number;
  processedFrames: number;
  processingTime: Record<string, number>;
  classCounts: Record<string, number>;
  classConfidences: Record<string, number>;
  backendProcessingMs: number;
  workerProcessingMs: number;
  queueWaitMs: number;
  isMock: boolean;
  sampling: Record<string, number>;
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
  avgFps: number | null;
  avgLatencyMs: number | null;
  avgInferenceMs: number | null;
  hardwareTelemetryAvailable: boolean;
  cpuUsageAvgPercent: number | null;
  gpuUsageAvgPercent: number | null;
  timeSeries: PerformancePoint[];
  objectClassStats: ObjectClassStat[];
  realEvaluationResults: EvaluationMetricsSummary[];
  demoEvaluationTemplates: EvaluationMetricsSummary[];
  hasData?: boolean;
  isMock: boolean;
}

export interface DashboardSummary {
  totalSessions: number;
  activeSessions: number;
  totalObservations: number;
  unreviewedObservations: number;
  aiStatus: 'mock_ready' | 'running' | 'idle' | 'unavailable';
  avgFps: number | null;
  avgLatencyMs: number | null;
  performanceSeries: PerformancePoint[];
  recentSessions: Session[];
  hasData?: boolean;
  isMock: boolean;
}

export interface ResearchReport {
  reportId: string;
  sessionId: string;
  sessionName: string;
  generatedAt: string;
  modelName: string;
  computeDevice: ComputeDevice | string;
  inputSize: InputImageSize | number;
  confidenceThreshold: number;
  videoSource: string;
  totalFrames: number;
  avgFps: number | null;
  avgLatencyMs: number | null;
  observationSummary: {
    total: number;
    byType: Record<string, number>;
    byReviewStatus: Record<ReviewStatus, number>;
  };
  researchNotes: string;
  events: ObservationEvent[];
  config?: ProcessingSettings;
  modelVersions?: Record<string, string>;
  eventsTruncated?: boolean;
  evaluationResults?: EvaluationMetricsSummary[];
  limitations?: string[];
  isMock: boolean;
}

export interface AppSettings extends ProcessingSettings {
  apiMode: ApiMode;
}

export interface WsDeliveryMeta {
  queue_wait_ms: number;
  dropped_messages: number;
}

interface BaseWsEnvelope {
  schema_version: number;
  sequence: number;
  session_id?: string;
  timestamp?: string;
  delivery?: WsDeliveryMeta;
}

export interface WsConnectionStatusMessage extends BaseWsEnvelope {
  type: 'connection.status';
  data: {
    state: string;
    metadata_only: boolean;
  };
}

export interface WsSessionStatusMessage extends BaseWsEnvelope {
  type: 'session.status';
  data: {
    session_id: string;
    status: SessionStatus;
    stop_reason?: string | null;
  };
}

export interface WsEventCreatedMessage extends BaseWsEnvelope {
  type: 'event.created';
  data: {
    event_id: string;
    session_id: string;
    event_type: ObservationEventType | string;
    start_offset_ms: number;
    end_offset_ms: number;
    confidence: number;
    review_status: ReviewStatus;
  };
}

export interface WsMetricsTickMessage extends BaseWsEnvelope {
  type: 'metrics.tick';
  data: MetricSample;
}

export interface WsFrameAvailableMessage extends BaseWsEnvelope {
  type: 'frame.available';
  data: {
    frame_index: number;
    offset_ms: number;
    width: number;
    height: number;
    overlay_rendered: boolean;
  };
}

export interface WsErrorMessage extends BaseWsEnvelope {
  type: 'error';
  data: {
    code: string;
    message: string;
  };
}

export interface WsHeartbeatMessage extends BaseWsEnvelope {
  type: 'heartbeat';
  data: {
    state: string;
  };
}

export type WebSocketMessage =
  | WsConnectionStatusMessage
  | WsSessionStatusMessage
  | WsEventCreatedMessage
  | WsMetricsTickMessage
  | WsFrameAvailableMessage
  | WsErrorMessage
  | WsHeartbeatMessage;

/** Giữ alias tương thích ngược cho bài test Phase 3 */
export type WebSocketEventEnvelope = WsEventCreatedMessage;
