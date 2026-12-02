import type {
  AnalyticsOverview,
  CamerasInventory,
  CreateSessionInput,
  DashboardSummary,
  FrameAnalysisResult,
  HealthStatus,
  MetricSample,
  ModelsCatalog,
  ObservationEvent,
  ObservationEventType,
  PreviewFrameData,
  PreviewState,
  ProcessingSettings,
  ResearchReport,
  ReviewStatus,
  Session,
  SessionStatus,
  SettingsPatchInput,
  SourceCheckResult,
  SourceItem,
  SourceRequestInput,
  StartSessionInput,
  UpdateEventReviewInput,
  UpdateSessionInput,
  WebSocketMessage,
} from './domain';

/**
 * Giao diện dịch vụ API thống nhất cho cả Mock API và Real Backend 0.4.0 API.
 * Các component React chỉ phụ thuộc vào interface này, không phụ thuộc dữ liệu hardcode.
 */

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  nextCursor?: string | null;
}

export interface SessionQueryParams {
  search?: string;
  status?: SessionStatus | 'all';
  page?: number;
  pageSize?: number;
}

export interface EventQueryParams {
  search?: string;
  sessionId?: string | 'all';
  eventType?: ObservationEventType | string | 'all';
  reviewStatus?: ReviewStatus | 'all';
  page?: number;
  pageSize?: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly isTimeout: boolean;
  readonly isAborted: boolean;

  constructor(
    message: string,
    options?: {
      code?: string;
      status?: number;
      isTimeout?: boolean;
      isAborted?: boolean;
    },
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.code = options?.code ?? 'API_ERROR';
    this.status = options?.status;
    this.isTimeout = options?.isTimeout ?? false;
    this.isAborted = options?.isAborted ?? false;
  }
}

export interface ExamGuardApiClient {
  readonly mode: 'mock' | 'live';
  getHealth(options?: RequestOptions): Promise<HealthStatus>;
  getModels(options?: RequestOptions): Promise<ModelsCatalog>;
  getSettings(options?: RequestOptions): Promise<ProcessingSettings>;
  updateSettings(
    patch: SettingsPatchInput,
    options?: RequestOptions,
  ): Promise<ProcessingSettings>;

  // Nguồn video & camera (Backend 0.4.0)
  listSources(options?: RequestOptions): Promise<SourceItem[]>;
  listCameras(options?: RequestOptions): Promise<CamerasInventory>;
  checkSource(
    input: SourceRequestInput,
    options?: RequestOptions,
  ): Promise<SourceCheckResult>;

  // Source Preview không AI
  startPreview(input: SourceRequestInput, options?: RequestOptions): Promise<PreviewState>;
  getPreviewStatus(previewId: string, options?: RequestOptions): Promise<PreviewState>;
  stopPreview(previewId: string, options?: RequestOptions): Promise<PreviewState>;
  fetchPreviewFrame(
    previewId: string,
    frameIndex?: number,
    options?: RequestOptions,
  ): Promise<PreviewFrameData>;
  getPreviewStreamUrl(previewId: string): string;

  // Session Preview có AI
  fetchSessionPreviewFrame(
    sessionId: string,
    frameIndex?: number,
    options?: RequestOptions,
  ): Promise<PreviewFrameData>;
  getSessionPreviewStreamUrl(sessionId: string): string;

  // Dashboard & Sessions
  getDashboardSummary(options?: RequestOptions): Promise<DashboardSummary>;
  listSessions(
    params?: SessionQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<Session>>;
  getSession(sessionId: string, options?: RequestOptions): Promise<Session>;
  createSession(input: CreateSessionInput, options?: RequestOptions): Promise<Session>;
  updateSession(
    sessionId: string,
    input: UpdateSessionInput,
    options?: RequestOptions,
  ): Promise<Session>;
  startSession(
    sessionId: string,
    input?: StartSessionInput,
    options?: RequestOptions,
  ): Promise<Session>;
  stopSession(sessionId: string, options?: RequestOptions): Promise<Session>;

  // Events & Frames
  listEvents(
    params?: EventQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<ObservationEvent>>;
  getEvent(eventId: string, options?: RequestOptions): Promise<ObservationEvent>;
  updateEventReview(
    eventId: string,
    input: UpdateEventReviewInput,
    options?: RequestOptions,
  ): Promise<ObservationEvent>;
  getFrameAnalysis(
    sessionId: string,
    offsetMs?: number,
    options?: RequestOptions,
  ): Promise<FrameAnalysisResult>;

  // Metrics, Analytics & Reports
  listMetrics(
    params?: { sessionId?: string; page?: number; pageSize?: number },
    options?: RequestOptions,
  ): Promise<PaginatedResult<MetricSample>>;
  getAnalytics(sessionId?: string | 'all', options?: RequestOptions): Promise<AnalyticsOverview>;
  listReports(
    params?: { limit?: number; offset?: number },
    options?: RequestOptions,
  ): Promise<ResearchReport[]>;
  getReport(sessionId: string, options?: RequestOptions): Promise<ResearchReport>;
  createReportSnapshot(sessionId: string, options?: RequestOptions): Promise<ResearchReport>;
  getReportExportUrl(sessionId: string, format: 'csv' | 'json'): string;
}

export interface RealtimeSubscription {
  close(): void;
  sendPing(): void;
}

export interface RealtimeClient {
  subscribeSessionEvents(
    sessionId: string,
    handlers: {
      onMessage: (envelope: WebSocketMessage) => void;
      onStateChange?: (state: 'connecting' | 'open' | 'reconnecting' | 'closed' | 'error') => void;
      onGapDetected?: (reason: 'reconnect' | 'dropped_messages') => void;
      onCloseCode?: (code: number, reason: string) => void;
    },
  ): RealtimeSubscription;
}
