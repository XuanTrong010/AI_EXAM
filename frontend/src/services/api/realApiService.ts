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
  CamerasInventory,
  CreateSessionInput,
  DashboardSummary,
  FrameAnalysisResult,
  HealthStatus,
  MetricSample,
  ModelsCatalog,
  ObservationEvent,
  PreviewFrameData,
  PreviewState,
  ProcessingSettings,
  ResearchReport,
  Session,
  SettingsPatchInput,
  SourceCheckResult,
  SourceItem,
  SourceRequestInput,
  StartSessionInput,
  UpdateEventReviewInput,
  UpdateSessionInput,
  WebSocketMessage,
} from '../../types/domain';
import { fetchJpegFrame, fetchJson } from './httpClient';

/**
 * Triển khai kết nối Backend 0.4.0 thật theo API_CONTRACT.md và OpenAPI schema (33 REST operations + WebSocket).
 * Không tự chuyển sang Mock Mode khi Backend gặp lỗi.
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

  async getModels(options?: RequestOptions): Promise<ModelsCatalog> {
    return fetchJson<ModelsCatalog>(this.baseUrl, '/api/v1/models', { method: 'GET' }, options);
  }

  async getSettings(options?: RequestOptions): Promise<ProcessingSettings> {
    return fetchJson<ProcessingSettings>(
      this.baseUrl,
      '/api/v1/settings',
      { method: 'GET' },
      options,
    );
  }

  async updateSettings(
    patch: SettingsPatchInput,
    options?: RequestOptions,
  ): Promise<ProcessingSettings> {
    return fetchJson<ProcessingSettings>(
      this.baseUrl,
      '/api/v1/settings',
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
      options,
    );
  }

  async listSources(options?: RequestOptions): Promise<SourceItem[]> {
    return fetchJson<SourceItem[]>(this.baseUrl, '/api/v1/sources', { method: 'GET' }, options);
  }

  async listCameras(options?: RequestOptions): Promise<CamerasInventory> {
    return fetchJson<CamerasInventory>(
      this.baseUrl,
      '/api/v1/cameras',
      { method: 'GET' },
      options,
    );
  }

  async checkSource(
    input: SourceRequestInput,
    options?: RequestOptions,
  ): Promise<SourceCheckResult> {
    return fetchJson<SourceCheckResult>(
      this.baseUrl,
      '/api/v1/sources/check',
      {
        method: 'POST',
        body: JSON.stringify({
          videoSource: input.videoSource,
          sourceType: input.sourceType,
          consentConfirmed: input.consentConfirmed,
          activateWebcam: input.activateWebcam,
          ...(input.cameraToken ? { cameraToken: input.cameraToken } : {}),
        }),
      },
      options,
    );
  }

  async startPreview(input: SourceRequestInput, options?: RequestOptions): Promise<PreviewState> {
    return fetchJson<PreviewState>(
      this.baseUrl,
      '/api/v1/previews',
      {
        method: 'POST',
        body: JSON.stringify({
          videoSource: input.videoSource,
          sourceType: input.sourceType,
          consentConfirmed: input.consentConfirmed,
          activateWebcam: input.activateWebcam,
          ...(input.cameraToken ? { cameraToken: input.cameraToken } : {}),
        }),
      },
      options,
    );
  }

  async getPreviewStatus(previewId: string, options?: RequestOptions): Promise<PreviewState> {
    return fetchJson<PreviewState>(
      this.baseUrl,
      `/api/v1/previews/${encodeURIComponent(previewId)}`,
      { method: 'GET' },
      options,
    );
  }

  async stopPreview(previewId: string, options?: RequestOptions): Promise<PreviewState> {
    return fetchJson<PreviewState>(
      this.baseUrl,
      `/api/v1/previews/${encodeURIComponent(previewId)}/stop`,
      { method: 'POST' },
      options,
    );
  }

  async fetchPreviewFrame(
    previewId: string,
    frameIndex?: number,
    options?: RequestOptions,
  ): Promise<PreviewFrameData> {
    const qs = frameIndex !== undefined ? `?frame_index=${Math.max(0, Math.round(frameIndex))}` : '';
    return fetchJpegFrame(
      this.baseUrl,
      `/api/v1/previews/${encodeURIComponent(previewId)}/frame.jpg${qs}`,
      options,
    );
  }

  getPreviewStreamUrl(previewId: string): string {
    return `${this.baseUrl}/api/v1/previews/${encodeURIComponent(previewId)}/stream.mjpeg`;
  }

  async fetchSessionPreviewFrame(
    sessionId: string,
    frameIndex?: number,
    options?: RequestOptions,
  ): Promise<PreviewFrameData> {
    const qs = frameIndex !== undefined ? `?frame_index=${Math.max(0, Math.round(frameIndex))}` : '';
    return fetchJpegFrame(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/preview.jpg${qs}`,
      options,
    );
  }

  getSessionPreviewStreamUrl(sessionId: string): string {
    return `${this.baseUrl}/api/v1/sessions/${encodeURIComponent(sessionId)}/preview.mjpeg`;
  }

  async getDashboardSummary(options?: RequestOptions): Promise<DashboardSummary> {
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
        body: JSON.stringify({
          name: input.name,
          videoSource: input.videoSource,
          sourceType: input.sourceType,
          ...(input.modelName ? { modelName: input.modelName } : {}),
          ...(input.computeDevice ? { computeDevice: input.computeDevice } : {}),
          notes: input.notes,
          consentConfirmed: input.consentConfirmed,
          ...(input.config ? { config: input.config } : {}),
        }),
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

  async startSession(
    sessionId: string,
    input?: StartSessionInput,
    options?: RequestOptions,
  ): Promise<Session> {
    const payload: Record<string, unknown> = {
      activateWebcam: Boolean(input?.activateWebcam),
    };
    if (input?.cameraToken) {
      payload.cameraToken = input.cameraToken;
    }
    return fetchJson<Session>(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/start`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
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
    if (params?.pageSize) query.set('page_size', String(params.pageSize));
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

  async getEvent(eventId: string, options?: RequestOptions): Promise<ObservationEvent> {
    return fetchJson<ObservationEvent>(
      this.baseUrl,
      `/api/v1/events/${encodeURIComponent(eventId)}`,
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
    offsetMs?: number,
    options?: RequestOptions,
  ): Promise<FrameAnalysisResult> {
    const qs = offsetMs !== undefined ? `?offset_ms=${Math.max(0, Math.round(offsetMs))}` : '';
    return fetchJson<FrameAnalysisResult>(
      this.baseUrl,
      `/api/v1/sessions/${encodeURIComponent(sessionId)}/frame${qs}`,
      { method: 'GET' },
      options,
    );
  }

  async listMetrics(
    params?: { sessionId?: string; page?: number; pageSize?: number },
    options?: RequestOptions,
  ): Promise<PaginatedResult<MetricSample>> {
    const query = new URLSearchParams();
    if (params?.sessionId && params.sessionId !== 'all') {
      query.set('session_id', params.sessionId);
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('page_size', String(params.pageSize));
    const qs = query.toString();
    return fetchJson<PaginatedResult<MetricSample>>(
      this.baseUrl,
      `/api/v1/metrics${qs ? `?${qs}` : ''}`,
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

  async listReports(
    params?: { limit?: number; offset?: number },
    options?: RequestOptions,
  ): Promise<ResearchReport[]> {
    const query = new URLSearchParams();
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));
    const qs = query.toString();
    return fetchJson<ResearchReport[]>(
      this.baseUrl,
      `/api/v1/reports${qs ? `?${qs}` : ''}`,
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

  async createReportSnapshot(
    sessionId: string,
    options?: RequestOptions,
  ): Promise<ResearchReport> {
    return fetchJson<ResearchReport>(
      this.baseUrl,
      `/api/v1/reports/${encodeURIComponent(sessionId)}/snapshots`,
      { method: 'POST' },
      options,
    );
  }

  getReportExportUrl(sessionId: string, format: 'csv' | 'json'): string {
    return `${this.baseUrl}/api/v1/reports/${encodeURIComponent(sessionId)}/export?format=${format}`;
  }
}

/**
 * WebSocket Client thật cho /ws/v1/sessions/{session_id} theo WEBSOCKET_PROTOCOL.md:
 * - Chỉ gửi text "ping" (không gửi JSON tùy ý hay >1024 byte).
 * - Backoff giới hạn; không reconnect vô ích khi 4403/4404/4429.
 * - Khử trùng event_id và báo onGapDetected khi reconnect hoặc delivery.dropped_messages > 0.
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
      onMessage: (envelope: WebSocketMessage) => void;
      onStateChange?: (state: 'connecting' | 'open' | 'reconnecting' | 'closed' | 'error') => void;
      onGapDetected?: (reason: 'reconnect' | 'dropped_messages') => void;
      onCloseCode?: (code: number, reason: string) => void;
    },
  ): RealtimeSubscription {
    let socket: WebSocket | null = null;
    let retries = 0;
    let hasConnectedOnce = false;
    let closedByUser = false;
    let retryTimer: number | null = null;
    const seenEventIds = new Set<string>();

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
        const wasReconnect = hasConnectedOnce;
        hasConnectedOnce = true;
        retries = 0;
        handlers.onStateChange?.('open');
        if (wasReconnect) {
          handlers.onGapDetected?.('reconnect');
        }
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data)) as WebSocketMessage;
          if (parsed.delivery && parsed.delivery.dropped_messages > 0) {
            handlers.onGapDetected?.('dropped_messages');
          }
          if (parsed.type === 'event.created') {
            const eventId = parsed.data?.event_id;
            if (eventId && seenEventIds.has(eventId)) return;
            if (eventId) seenEventIds.add(eventId);
          }
          handlers.onMessage(parsed);
        } catch {
          // Bỏ qua thông điệp sai định dạng
        }
      };

      socket.onerror = () => {
        handlers.onStateChange?.('error');
      };

      socket.onclose = (closeEvent) => {
        handlers.onCloseCode?.(closeEvent.code, closeEvent.reason);
        if (closedByUser) {
          handlers.onStateChange?.('closed');
          return;
        }
        // Không reconnect nếu phiên không tồn tại (4404), Origin bị từ chối (4403), hoặc vượt giới hạn client (4429)
        if ([4403, 4404, 4429, 1009].includes(closeEvent.code)) {
          handlers.onStateChange?.('error');
          return;
        }
        if (retries < this.maxRetries) {
          retries += 1;
          const delay = Math.min(1000 * 2 ** (retries - 1), 8000);
          handlers.onStateChange?.('reconnecting');
          retryTimer = window.setTimeout(connect, delay);
        } else {
          handlers.onStateChange?.('error');
        }
      };
    };

    connect();

    return {
      sendPing() {
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send('ping');
        }
      },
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
