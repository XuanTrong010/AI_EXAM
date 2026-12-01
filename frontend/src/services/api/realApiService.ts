import { ENV } from '../../config/env';
import type {
  EventQueryParams,
  ExamGuardApiClient,
  PaginatedResult,
  RealtimeClient,
  RealtimeSubscription,
  RequestOptions,
  SessionQueryParams,
} from '../../types/api';
import { ApiClientError } from '../../types/api';
import type {
  AnalyticsOverview,
  CreateSessionInput,
  DashboardSummary,
  FrameAnalysisResult,
  HealthStatus,
  ObservationEvent,
  ResearchReport,
  Session,
  UpdateEventReviewInput,
  UpdateSessionInput,
  WebSocketEventEnvelope,
} from '../../types/domain';
import { fetchJson } from './httpClient';

/**
 * Triển khai kết nối Backend thật theo docs/02_Architecture/API_CONTRACT.md
 * và các endpoint đề xuất trong docs/02_Architecture/PHASE_3_CONTRACT_PROPOSALS.md.
 *
 * Lưu ý: Phase 0 mới chỉ triển khai GET /health; các endpoint /api/v1/* chờ Backend Phase 2/4.
 */
export class RealApiService implements ExamGuardApiClient {
  readonly mode = 'live' as const;
  private readonly baseUrl: string;

  constructor(baseUrl = ENV.apiBaseUrl) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  async getHealth(options?: RequestOptions): Promise<HealthStatus> {
    const start = performance.now();
    const raw = await fetchJson<{ status: string; service: string }>(
      this.baseUrl,
      '/health',
      { method: 'GET' },
      options,
    );
    const elapsed = Math.round(performance.now() - start);
    return {
      status: raw.status === 'ok' ? 'ok' : 'degraded',
      service: raw.service ?? 'ai-exam-guard',
      aiProcessorStatus: 'idle',
      checkedAt: new Date().toISOString(),
      isMock: false,
      latencyMs: elapsed,
    };
  }

  async getDashboardSummary(options?: RequestOptions): Promise<DashboardSummary> {
    // Đề xuất bổ sung tại PHASE_3_CONTRACT_PROPOSALS.md (chưa phê duyệt chính thức)
    return fetchJson<DashboardSummary>(
      this.baseUrl,
      '/api/v1/dashboard/summary',
      { method: 'GET' },
      options,
    );
  }

  async listSessions(
    params?: SessionQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<Session>> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('page_size', String(params.pageSize));
    const qs = query.toString();
    return fetchJson<PaginatedResult<Session>>(
      this.baseUrl,
      `/api/v1/sessions${qs ? `?${qs}` : ''}`,
      { method: 'GET' },
      options,
    );
  }

  async getSession(sessionId: string, options?: RequestOptions): Promise<Session> {
    return fetchJson<Session>(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}`,
      { method: 'GET' },
      options,
    );
  }

  async createSession(input: CreateSessionInput, options?: RequestOptions): Promise<Session> {
    return fetchJson<Session>(
      this.baseUrl,
      '/api/v1/sessions',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      options,
    );
  }

  async updateSession(
    sessionId: string,
    input: UpdateSessionInput,
    options?: RequestOptions,
  ): Promise<Session> {
    return fetchJson<Session>(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
      options,
    );
  }

  async stopSession(sessionId: string, options?: RequestOptions): Promise<Session> {
    return fetchJson<Session>(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/stop`,
      { method: 'POST' },
      options,
    );
  }

  async listEvents(
    params?: EventQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<ObservationEvent>> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.eventType && params.eventType !== 'all') query.set('event_type', params.eventType);
    if (params?.reviewStatus && params.reviewStatus !== 'all') {
      query.set('review_status', params.reviewStatus);
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('limit', String(params.pageSize));
    const qs = query.toString();

    const path =
      params?.sessionId && params.sessionId !== 'all'
        ? `/api/v1/sessions/${encodeURIComponent(params.sessionId)}/events${qs ? `?${qs}` : ''}`
        : `/api/v1/events${qs ? `?${qs}` : ''}`;

    return fetchJson<PaginatedResult<ObservationEvent>>(
      this.baseUrl,
      path,
      { method: 'GET' },
      options,
    );
  }

  async updateEventReview(
    eventId: string,
    input: UpdateEventReviewInput,
    options?: RequestOptions,
  ): Promise<ObservationEvent> {
    return fetchJson<ObservationEvent>(
      this.baseUrl,
      `/api/v1/events/${encodeURIComponent(eventId)}/review`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          review_status: input.reviewStatus,
          reviewer_note: input.reviewerNote,
        }),
      },
      options,
    );
  }

  async getFrameAnalysis(
    sessionId: string,
    offsetMs: number,
    options?: RequestOptions,
  ): Promise<FrameAnalysisResult> {
    return fetchJson<FrameAnalysisResult>(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/frame?offset_ms=${Math.round(offsetMs)}`,
      { method: 'GET' },
      options,
    );
  }

  async getAnalytics(
    sessionId: string | 'all' = 'all',
    options?: RequestOptions,
  ): Promise<AnalyticsOverview> {
    const qs = sessionId !== 'all' ? `?session_id=${encodeURIComponent(sessionId)}` : '';
    return fetchJson<AnalyticsOverview>(
      this.baseUrl,
      `/api/v1/analytics/performance${qs}`,
      { method: 'GET' },
      options,
    );
  }

  async listReports(options?: RequestOptions): Promise<ResearchReport[]> {
    return fetchJson<ResearchReport[]>(
      this.baseUrl,
      '/api/v1/reports',
      { method: 'GET' },
      options,
    );
  }

  async getReport(sessionId: string, options?: RequestOptions): Promise<ResearchReport> {
    return fetchJson<ResearchReport>(
      this.baseUrl,
      `/api/v1/reports/${encodeURIComponent(sessionId)}`,
      { method: 'GET' },
      options,
    );
  }
}

/**
 * WebSocket Client thật cho /ws/v1/sessions/{session_id} với backoff có giới hạn và khử trùng event_id.
 */
export class RealWebSocketClient implements RealtimeClient {
  private readonly wsUrl: string;
  private readonly maxRetries = 4;

  constructor(wsUrl = ENV.wsUrl) {
    this.wsUrl = wsUrl.replace(/\/+$/, '');
  }

  subscribeSessionEvents(
    sessionId: string,
    handlers: {
      onMessage: (envelope: WebSocketEventEnvelope) => void;
      onStateChange?: (state: 'connecting' | 'open' | 'reconnecting' | 'closed' | 'error') => void;
    },
  ): RealtimeSubscription {
    let socket: WebSocket | null = null;
    let retries = 0;
    let closedByUser = false;
    let retryTimer: number | null = null;
    const seenIds = new Set<string>();

    const connect = () => {
      if (closedByUser) return;
      handlers.onStateChange?.(retries === 0 ? 'connecting' : 'reconnecting');

      try {
        socket = new WebSocket(`${this.wsUrl}/ws/v1/sessions/${encodeURIComponent(sessionId)}`);
      } catch {
        handlers.onStateChange?.('error');
        return;
      }

      socket.onopen = () => {
        retries = 0;
        handlers.onStateChange?.('open');
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data)) as WebSocketEventEnvelope;
          const eventId = parsed.data?.event_id;
          if (eventId && seenIds.has(eventId)) return;
          if (eventId) seenIds.add(eventId);
          handlers.onMessage(parsed);
        } catch {
          // Bỏ qua thông điệp sai định dạng
        }
      };

      socket.onerror = () => {
        handlers.onStateChange?.('error');
      };

      socket.onclose = () => {
        if (closedByUser) {
          handlers.onStateChange?.('closed');
          return;
        }
        if (retries < this.maxRetries) {
          retries += 1;
          const delay = Math.min(1000 * 2 ** (retries - 1), 10000);
          handlers.onStateChange?.('reconnecting');
          retryTimer = window.setTimeout(connect, delay);
        } else {
          handlers.onStateChange?.('error');
        }
      };
    };

    connect();

    return {
      close() {
        closedByUser = true;
        if (retryTimer !== null) {
          window.clearTimeout(retryTimer);
        }
        if (socket && socket.readyState <= WebSocket.OPEN) {
          socket.close();
        }
        handlers.onStateChange?.('closed');
      },
    };
  }
}

export function isApiNotImplementedError(error: unknown): boolean {
  return error instanceof ApiClientError && (error.status === 404 || error.status === 501);
}
