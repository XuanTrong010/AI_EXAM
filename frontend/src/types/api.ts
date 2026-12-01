import type {
  AnalyticsOverview,
  CreateSessionInput,
  DashboardSummary,
  FrameAnalysisResult,
  HealthStatus,
  ObservationEvent,
  ObservationEventType,
  ResearchReport,
  ReviewStatus,
  Session,
  SessionStatus,
  UpdateEventReviewInput,
  UpdateSessionInput,
  WebSocketEventEnvelope,
} from './domain';

/**
 * Giao diện dịch vụ API thống nhất cho cả Mock API và Real Backend API.
 * Các component React chỉ phụ thuộc vào interface này, không phụ thuộc dữ liệu hardcode.
 */

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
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
  eventType?: ObservationEventType | 'all';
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
  stopSession(sessionId: string, options?: RequestOptions): Promise<Session>;
  listEvents(
    params?: EventQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<ObservationEvent>>;
  updateEventReview(
    eventId: string,
    input: UpdateEventReviewInput,
    options?: RequestOptions,
  ): Promise<ObservationEvent>;
  getFrameAnalysis(
    sessionId: string,
    offsetMs: number,
    options?: RequestOptions,
  ): Promise<FrameAnalysisResult>;
  getAnalytics(sessionId?: string | 'all', options?: RequestOptions): Promise<AnalyticsOverview>;
  listReports(options?: RequestOptions): Promise<ResearchReport[]>;
  getReport(sessionId: string, options?: RequestOptions): Promise<ResearchReport>;
}

export interface RealtimeSubscription {
  close(): void;
}

export interface RealtimeClient {
  subscribeSessionEvents(
    sessionId: string,
    handlers: {
      onMessage: (envelope: WebSocketEventEnvelope) => void;
      onStateChange?: (state: 'connecting' | 'open' | 'reconnecting' | 'closed' | 'error') => void;
    },
  ): RealtimeSubscription;
}
