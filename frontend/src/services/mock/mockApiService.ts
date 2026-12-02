import type {
  ApiClientError as ApiClientErrorType,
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
  ObservationEventType,
  PreviewFrameData,
  PreviewState,
  ProcessingSettings,
  ResearchReport,
  ReviewStatus,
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
import { DEFAULT_APP_SETTINGS } from '../../utils/storage';
import {
  buildSyntheticFrameAnalysis,
  DEMO_EVALUATION_TEMPLATES,
  INITIAL_MOCK_EVENTS,
  INITIAL_MOCK_SESSIONS,
  MOCK_CAMERAS,
  MOCK_MODELS_CATALOG,
  MOCK_OBJECT_CLASS_STATS,
  MOCK_PERFORMANCE_SERIES,
  MOCK_SOURCES,
} from './mockData';

function cloneSessions(items: Session[]): Session[] {
  return items.map((item) => ({ ...item }));
}

function cloneEvents(items: ObservationEvent[]): ObservationEvent[] {
  return items.map((item) => ({
    ...item,
    detectedObjects: item.detectedObjects.map((obj) => ({
      ...obj,
      ...(obj.bboxNormalized
        ? { bboxNormalized: [...obj.bboxNormalized] as [number, number, number, number] }
        : {}),
    })),
  }));
}

function paginate<T>(items: T[], page = 1, pageSize = 6): PaginatedResult<T> {
  const safeSize = Math.max(1, pageSize);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    total,
    page: safePage,
    pageSize: safeSize,
    totalPages,
  };
}

export class MockApiService implements ExamGuardApiClient {
  readonly mode = 'mock' as const;
  private sessions: Session[];
  private events: ObservationEvent[];
  private mockSettings: ProcessingSettings;
  private activePreview: PreviewState | null = null;
  private readonly delayMs: number;
  private forceFailureMessage: string | null = null;

  constructor(options?: { delayMs?: number }) {
    this.delayMs = options?.delayMs ?? 80;
    this.sessions = cloneSessions(INITIAL_MOCK_SESSIONS);
    this.events = cloneEvents(INITIAL_MOCK_EVENTS);
    this.mockSettings = {
      modelName: DEFAULT_APP_SETTINGS.modelName,
      computeDevice: DEFAULT_APP_SETTINGS.computeDevice,
      confidenceThreshold: DEFAULT_APP_SETTINGS.confidenceThreshold,
      inputImageSize: DEFAULT_APP_SETTINGS.inputImageSize,
      detectionEnabled: DEFAULT_APP_SETTINGS.detectionEnabled,
      poseEnabled: DEFAULT_APP_SETTINGS.poseEnabled,
      frameStep: DEFAULT_APP_SETTINGS.frameStep,
      previewEnabled: DEFAULT_APP_SETTINGS.previewEnabled,
      maxGapMs: DEFAULT_APP_SETTINGS.maxGapMs,
      eventMinDurationMs: DEFAULT_APP_SETTINGS.eventMinDurationMs,
      eventCooldownMs: DEFAULT_APP_SETTINGS.eventCooldownMs,
      overlays: { ...DEFAULT_APP_SETTINGS.overlays },
      privacy: { ...DEFAULT_APP_SETTINGS.privacy },
    };
  }

  setSimulatedError(message: string | null): void {
    this.forceFailureMessage = message;
  }

  resetData(): void {
    this.sessions = cloneSessions(INITIAL_MOCK_SESSIONS);
    this.events = cloneEvents(INITIAL_MOCK_EVENTS);
    this.activePreview = null;
    this.forceFailureMessage = null;
  }

  private async simulateNetwork(options?: RequestOptions): Promise<void> {
    if (options?.signal?.aborted) {
      throw new ApiClientError('Yêu cầu đã bị hủy.', { code: 'ABORTED', isAborted: true });
    }
    if (this.delayMs > 0) {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(resolve, this.delayMs);
        const onAbort = () => {
          window.clearTimeout(timer);
          reject(new ApiClientError('Yêu cầu đã bị hủy.', { code: 'ABORTED', isAborted: true }));
        };
        options?.signal?.addEventListener('abort', onAbort, { once: true });
      });
    }
    if (this.forceFailureMessage) {
      const err: ApiClientErrorType = new ApiClientError(this.forceFailureMessage, {
        code: 'MOCK_SIMULATED_ERROR',
        status: 503,
      });
      throw err;
    }
  }

  async getHealth(options?: RequestOptions): Promise<HealthStatus> {
    await this.simulateNetwork(options);
    return {
      status: 'ok',
      service: 'ai-exam-guard (mock)',
      aiProcessorStatus: 'mock_ready',
      checkedAt: new Date().toISOString(),
      isMock: true,
      latencyMs: this.delayMs,
    };
  }

  async getModels(options?: RequestOptions): Promise<ModelsCatalog> {
    await this.simulateNetwork(options);
    return {
      ...MOCK_MODELS_CATALOG,
      models: MOCK_MODELS_CATALOG.models.map((m) => ({ ...m, devices: [...m.devices], classes: [...m.classes] })),
    };
  }

  async getSettings(options?: RequestOptions): Promise<ProcessingSettings> {
    await this.simulateNetwork(options);
    return {
      ...this.mockSettings,
      overlays: { ...this.mockSettings.overlays },
      privacy: { ...this.mockSettings.privacy },
    };
  }

  async updateSettings(
    patch: SettingsPatchInput,
    options?: RequestOptions,
  ): Promise<ProcessingSettings> {
    await this.simulateNetwork(options);
    this.mockSettings = {
      ...this.mockSettings,
      ...patch,
      overlays: patch.overlays
        ? { ...this.mockSettings.overlays, ...patch.overlays }
        : this.mockSettings.overlays,
      privacy: { ...this.mockSettings.privacy },
    };
    return this.getSettings();
  }

  async listSources(options?: RequestOptions): Promise<SourceItem[]> {
    await this.simulateNetwork(options);
    return MOCK_SOURCES.map((s) => ({ ...s }));
  }

  async listCameras(options?: RequestOptions): Promise<CamerasInventory> {
    await this.simulateNetwork(options);
    return {
      ...MOCK_CAMERAS,
      devices: MOCK_CAMERAS.devices.map((d) => ({ ...d })),
    };
  }

  async checkSource(
    input: SourceRequestInput,
    options?: RequestOptions,
  ): Promise<SourceCheckResult> {
    await this.simulateNetwork(options);
    if (input.sourceType === 'webcam' && !input.activateWebcam) {
      throw new ApiClientError('Cần xác nhận bật camera (activateWebcam=true).', {
        code: 'WEBCAM_ACTIVATION_REQUIRED',
        status: 403,
      });
    }
    return {
      readable: true,
      width: 960,
      height: 540,
      sourceFps: 24,
      fpsIsEstimated: true,
      frameIndex: 0,
      offsetMs: 0,
    };
  }

  async startPreview(input: SourceRequestInput, options?: RequestOptions): Promise<PreviewState> {
    await this.simulateNetwork(options);
    const preview: PreviewState = {
      previewId: `mock-preview-${Date.now()}`,
      status: 'running',
      sourceType: input.sourceType,
      errorCode: null,
      frameIndex: 0,
      offsetMs: 0,
      width: 960,
      height: 540,
      overlayRendered: false,
      expiresInSeconds: 120,
    };
    this.activePreview = preview;
    return { ...preview };
  }

  async getPreviewStatus(previewId: string, options?: RequestOptions): Promise<PreviewState> {
    await this.simulateNetwork(options);
    if (!this.activePreview || this.activePreview.previewId !== previewId) {
      throw new ApiClientError('Không tìm thấy preview đang chạy.', {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    return { ...this.activePreview };
  }

  async stopPreview(previewId: string, options?: RequestOptions): Promise<PreviewState> {
    await this.simulateNetwork(options);
    if (!this.activePreview || this.activePreview.previewId !== previewId) {
      throw new ApiClientError('Không tìm thấy preview.', { code: 'NOT_FOUND', status: 404 });
    }
    this.activePreview = { ...this.activePreview, status: 'completed' };
    return { ...this.activePreview };
  }

  async fetchPreviewFrame(
    _previewId: string,
    _frameIndex?: number,
    options?: RequestOptions,
  ): Promise<PreviewFrameData> {
    await this.simulateNetwork(options);
    throw new ApiClientError('Mock Mode hiển thị trực tiếp trên SyntheticExamCanvas.', {
      code: 'MOCK_CANVAS_MODE',
      status: 404,
    });
  }

  getPreviewStreamUrl(): string {
    return '';
  }

  async fetchSessionPreviewFrame(
    _sessionId: string,
    _frameIndex?: number,
    options?: RequestOptions,
  ): Promise<PreviewFrameData> {
    await this.simulateNetwork(options);
    throw new ApiClientError('Mock Mode hiển thị trực tiếp trên SyntheticExamCanvas.', {
      code: 'MOCK_CANVAS_MODE',
      status: 404,
    });
  }

  getSessionPreviewStreamUrl(): string {
    return '';
  }

  async getDashboardSummary(options?: RequestOptions): Promise<DashboardSummary> {
    await this.simulateNetwork(options);
    const activeSessions = this.sessions.filter(
      (s) => s.status === 'running' || s.status === 'starting' || s.status === 'stopping',
    ).length;
    const unreviewed = this.events.filter((e) => e.reviewStatus === 'unreviewed').length;
    const fpsValues = this.sessions
      .map((s) => s.avgFps)
      .filter((v): v is number => v !== null);
    const latencyValues = this.sessions
      .map((s) => s.avgLatencyMs)
      .filter((v): v is number => v !== null);

    const avgFps = fpsValues.length
      ? Number((fpsValues.reduce((a, b) => a + b, 0) / fpsValues.length).toFixed(1))
      : null;
    const avgLatencyMs = latencyValues.length
      ? Number((latencyValues.reduce((a, b) => a + b, 0) / latencyValues.length).toFixed(1))
      : null;

    return {
      totalSessions: this.sessions.length,
      activeSessions,
      totalObservations: this.events.length,
      unreviewedObservations: unreviewed,
      aiStatus: 'mock_ready',
      avgFps,
      avgLatencyMs,
      performanceSeries: MOCK_PERFORMANCE_SERIES.map((p) => ({ ...p })),
      recentSessions: cloneSessions(this.sessions.slice(0, 5)),
      hasData: true,
      isMock: true,
    };
  }

  async listSessions(
    params?: SessionQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<Session>> {
    await this.simulateNetwork(options);
    const search = (params?.search ?? '').trim().toLowerCase();
    const status = params?.status ?? 'all';

    const filtered = this.sessions.filter((session) => {
      if (status !== 'all' && session.status !== status) return false;
      if (!search) return true;
      return (
        session.sessionId.toLowerCase().includes(search) ||
        session.name.toLowerCase().includes(search) ||
        session.videoSource.toLowerCase().includes(search) ||
        session.notes.toLowerCase().includes(search)
      );
    });

    return paginate(cloneSessions(filtered), params?.page ?? 1, params?.pageSize ?? 6);
  }

  async getSession(sessionId: string, options?: RequestOptions): Promise<Session> {
    await this.simulateNetwork(options);
    const found = this.sessions.find((s) => s.sessionId === sessionId);
    if (!found) {
      throw new ApiClientError(`Không tìm thấy phiên thử nghiệm ${sessionId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    return { ...found };
  }

  async createSession(input: CreateSessionInput, options?: RequestOptions): Promise<Session> {
    await this.simulateNetwork(options);
    if (!input.consentConfirmed) {
      throw new ApiClientError(
        'Cần xác nhận nguồn video là dữ liệu mô phỏng hoặc đã có sự đồng ý trước khi tạo phiên.',
        { code: 'VALIDATION_ERROR', status: 422 },
      );
    }
    const nextNumber = this.sessions.length + 1;
    const session: Session = {
      sessionId: `sim-sess-${String(nextNumber).padStart(3, '0')}`,
      name: input.name.trim(),
      videoSource: input.videoSource.trim(),
      sourceType: input.sourceType,
      createdAt: new Date().toISOString(),
      startedAt: null,
      endedAt: null,
      status: 'created',
      modelName: input.modelName ?? this.mockSettings.modelName,
      computeDevice: input.computeDevice ?? this.mockSettings.computeDevice,
      notes: input.notes.trim(),
      config: input.config ?? { ...this.mockSettings },
      totalFrames: 0,
      observationCount: 0,
      avgFps: null,
      avgLatencyMs: null,
      isMock: true,
      stopReason: null,
    };
    this.sessions = [session, ...this.sessions];
    return { ...session };
  }

  async updateSession(
    sessionId: string,
    input: UpdateSessionInput,
    options?: RequestOptions,
  ): Promise<Session> {
    await this.simulateNetwork(options);
    const idx = this.sessions.findIndex((s) => s.sessionId === sessionId);
    if (idx === -1) {
      throw new ApiClientError(`Không tìm thấy phiên ${sessionId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    const updated: Session = {
      ...this.sessions[idx],
      name: input.name !== undefined ? input.name.trim() : this.sessions[idx].name,
      notes: input.notes !== undefined ? input.notes.trim() : this.sessions[idx].notes,
      modelName: input.modelName ?? this.sessions[idx].modelName,
    };
    this.sessions[idx] = updated;
    return { ...updated };
  }

  async startSession(
    sessionId: string,
    _input?: StartSessionInput,
    options?: RequestOptions,
  ): Promise<Session> {
    await this.simulateNetwork(options);
    const idx = this.sessions.findIndex((s) => s.sessionId === sessionId);
    if (idx === -1) {
      throw new ApiClientError(`Không tìm thấy phiên ${sessionId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    const updated: Session = {
      ...this.sessions[idx],
      status: 'running',
      startedAt: new Date().toISOString(),
      avgFps: 24.0,
      avgLatencyMs: 41.6,
    };
    this.sessions[idx] = updated;
    return { ...updated };
  }

  async stopSession(sessionId: string, options?: RequestOptions): Promise<Session> {
    await this.simulateNetwork(options);
    const idx = this.sessions.findIndex((s) => s.sessionId === sessionId);
    if (idx === -1) {
      throw new ApiClientError(`Không tìm thấy phiên ${sessionId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    const updated: Session = {
      ...this.sessions[idx],
      status: 'completed',
      endedAt: new Date().toISOString(),
      stopReason: 'user_stop',
    };
    this.sessions[idx] = updated;
    return { ...updated };
  }

  async listEvents(
    params?: EventQueryParams,
    options?: RequestOptions,
  ): Promise<PaginatedResult<ObservationEvent>> {
    await this.simulateNetwork(options);
    const search = (params?.search ?? '').trim().toLowerCase();
    const sessionId = params?.sessionId ?? 'all';
    const eventType = params?.eventType ?? 'all';
    const reviewStatus = params?.reviewStatus ?? 'all';

    const filtered = this.events.filter((ev) => {
      if (sessionId !== 'all' && ev.sessionId !== sessionId) return false;
      if (eventType !== 'all' && ev.eventType !== eventType) return false;
      if (reviewStatus !== 'all' && ev.reviewStatus !== reviewStatus) return false;
      if (!search) return true;
      return (
        ev.eventId.toLowerCase().includes(search) ||
        ev.sessionId.toLowerCase().includes(search) ||
        ev.sessionName.toLowerCase().includes(search) ||
        ev.eventType.toLowerCase().includes(search) ||
        ev.reviewerNote.toLowerCase().includes(search) ||
        ev.detectedObjects.some((o) => o.label.toLowerCase().includes(search))
      );
    });

    return paginate(cloneEvents(filtered), params?.page ?? 1, params?.pageSize ?? 6);
  }

  async getEvent(eventId: string, options?: RequestOptions): Promise<ObservationEvent> {
    await this.simulateNetwork(options);
    const found = this.events.find((ev) => ev.eventId === eventId);
    if (!found) {
      throw new ApiClientError(`Không tìm thấy sự kiện ${eventId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    return { ...found };
  }

  async updateEventReview(
    eventId: string,
    input: UpdateEventReviewInput,
    options?: RequestOptions,
  ): Promise<ObservationEvent> {
    await this.simulateNetwork(options);
    const idx = this.events.findIndex((ev) => ev.eventId === eventId);
    if (idx === -1) {
      throw new ApiClientError(`Không tìm thấy sự kiện ${eventId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    const updated: ObservationEvent = {
      ...this.events[idx],
      reviewStatus: input.reviewStatus,
      reviewerNote: input.reviewerNote.trim(),
      reviewedAt: new Date().toISOString(),
    };
    this.events[idx] = updated;
    return { ...updated };
  }

  async getFrameAnalysis(
    _sessionId: string,
    offsetMs = 0,
    options?: RequestOptions,
  ): Promise<FrameAnalysisResult> {
    if (options?.signal?.aborted) {
      throw new ApiClientError('Yêu cầu đã bị hủy.', { code: 'ABORTED', isAborted: true });
    }
    return buildSyntheticFrameAnalysis(offsetMs);
  }

  async listMetrics(
    params?: { sessionId?: string; page?: number; pageSize?: number },
    options?: RequestOptions,
  ): Promise<PaginatedResult<MetricSample>> {
    await this.simulateNetwork(options);
    const items: MetricSample[] = MOCK_PERFORMANCE_SERIES.map((p, idx) => ({
      metricId: `mock-metric-${idx + 1}`,
      sessionId: params?.sessionId ?? 'sim-sess-001',
      timestamp: new Date().toISOString(),
      offsetMs: p.offsetSec * 1000,
      fps: p.fps,
      latencyMs: p.latencyMs,
      inferenceMs: p.inferenceMs,
      processedFrames: (idx + 1) * 240,
      processingTime: { total_ms: p.latencyMs, yolo_inference_ms: p.inferenceMs },
      classCounts: { person: 1 },
      classConfidences: { person: 0.92 },
      backendProcessingMs: 4.1,
      workerProcessingMs: p.latencyMs,
      queueWaitMs: 0.5,
      isMock: true,
      sampling: { frame_step: 1 },
    }));
    return paginate(items, params?.page ?? 1, params?.pageSize ?? 20);
  }

  async getAnalytics(
    sessionId: string | 'all' = 'all',
    options?: RequestOptions,
  ): Promise<AnalyticsOverview> {
    await this.simulateNetwork(options);
    const targetSessions =
      sessionId === 'all'
        ? this.sessions
        : this.sessions.filter((s) => s.sessionId === sessionId);

    const totalFrames = targetSessions.reduce((acc, s) => acc + s.totalFrames, 0);
    const factor = sessionId === 'all' ? 1 : 0.92;
    const series = MOCK_PERFORMANCE_SERIES.map((point) => ({
      ...point,
      fps: Number((point.fps * factor).toFixed(1)),
      latencyMs: Number((point.latencyMs / factor).toFixed(1)),
      inferenceMs: Number((point.inferenceMs / factor).toFixed(1)),
    }));

    const avgFps = Number(
      (series.reduce((sum, p) => sum + p.fps, 0) / series.length).toFixed(1),
    );
    const avgLatencyMs = Number(
      (series.reduce((sum, p) => sum + p.latencyMs, 0) / series.length).toFixed(1),
    );
    const avgInferenceMs = Number(
      (series.reduce((sum, p) => sum + p.inferenceMs, 0) / series.length).toFixed(1),
    );

    return {
      totalFramesProcessed: totalFrames,
      avgFps,
      avgLatencyMs,
      avgInferenceMs,
      hardwareTelemetryAvailable: false,
      cpuUsageAvgPercent: null,
      gpuUsageAvgPercent: null,
      timeSeries: series,
      objectClassStats: MOCK_OBJECT_CLASS_STATS.map((item) => ({ ...item })),
      realEvaluationResults: [],
      demoEvaluationTemplates: DEMO_EVALUATION_TEMPLATES.map((item) => ({ ...item })),
      hasData: true,
      isMock: true,
    };
  }

  async listReports(
    params?: { limit?: number; offset?: number },
    options?: RequestOptions,
  ): Promise<ResearchReport[]> {
    await this.simulateNetwork(options);
    const offset = params?.offset ?? 0;
    const limit = params?.limit ?? 20;
    return this.sessions
      .slice(offset, offset + limit)
      .map((session) => this.buildReportFromSession(session));
  }

  async getReport(sessionId: string, options?: RequestOptions): Promise<ResearchReport> {
    await this.simulateNetwork(options);
    const session = this.sessions.find((s) => s.sessionId === sessionId);
    if (!session) {
      throw new ApiClientError(`Không tìm thấy báo cáo cho phiên ${sessionId}.`, {
        code: 'NOT_FOUND',
        status: 404,
      });
    }
    return this.buildReportFromSession(session);
  }

  async createReportSnapshot(
    sessionId: string,
    options?: RequestOptions,
  ): Promise<ResearchReport> {
    const report = await this.getReport(sessionId, options);
    return {
      ...report,
      reportId: `mock-snap-${Date.now()}`,
      generatedAt: new Date().toISOString(),
    };
  }

  getReportExportUrl(): string {
    return '';
  }

  private buildReportFromSession(session: Session): ResearchReport {
    const sessionEvents = cloneEvents(
      this.events.filter((ev) => ev.sessionId === session.sessionId),
    );
    const byType: Record<string, number> = {
      phone_visible: 0,
      multiple_persons_in_frame: 0,
      object_near_desk: 0,
      head_turn_sustained: 0,
      hand_occlusion_region: 0,
      unknown: 0,
    };
    const byReviewStatus: Record<ReviewStatus, number> = {
      unreviewed: 0,
      confirmed_observation: 0,
      dismissed: 0,
      uncertain: 0,
    };

    for (const ev of sessionEvents) {
      byType[ev.eventType] = (byType[ev.eventType] ?? 0) + 1;
      byReviewStatus[ev.reviewStatus] += 1;
    }

    return {
      reportId: `rep-${session.sessionId}`,
      sessionId: session.sessionId,
      sessionName: session.name,
      generatedAt: new Date().toISOString(),
      modelName: session.modelName,
      computeDevice: session.computeDevice,
      inputSize: 640,
      confidenceThreshold: 0.25,
      videoSource: session.videoSource,
      totalFrames: session.totalFrames,
      avgFps: session.avgFps,
      avgLatencyMs: session.avgLatencyMs,
      observationSummary: {
        total: sessionEvents.length,
        byType,
        byReviewStatus,
      },
      researchNotes: session.notes,
      events: sessionEvents,
      eventsTruncated: false,
      limitations: [
        'Dữ liệu tổng hợp (Mock Mode) phục vụ kiểm thử giao diện.',
        'Chỉ quan sát toàn cảnh, không đánh giá gian lận cá nhân.',
      ],
      isMock: true,
    };
  }
}

export class MockWebSocketClient implements RealtimeClient {
  private readonly intervalMs: number;

  constructor(intervalMs = 5500) {
    this.intervalMs = intervalMs;
  }

  subscribeSessionEvents(
    sessionId: string,
    handlers: {
      onMessage: (envelope: WebSocketMessage) => void;
      onStateChange?: (state: 'connecting' | 'open' | 'reconnecting' | 'closed' | 'error') => void;
    },
  ): RealtimeSubscription {
    let sequence = 0;
    const sampleTypes: ObservationEventType[] = [
      'phone_visible',
      'multiple_persons_in_frame',
      'object_near_desk',
      'head_turn_sustained',
    ];

    handlers.onStateChange?.('connecting');
    const openTimer = window.setTimeout(() => {
      handlers.onStateChange?.('open');
      sequence += 1;
      handlers.onMessage({
        schema_version: 1,
        type: 'connection.status',
        sequence,
        session_id: sessionId,
        timestamp: new Date().toISOString(),
        data: { state: 'connected', metadata_only: true },
      });
    }, 200);

    const interval = window.setInterval(() => {
      sequence += 1;
      const eventType = sampleTypes[sequence % sampleTypes.length];
      const offsetMs = sequence * 4500;
      handlers.onMessage({
        schema_version: 1,
        type: 'event.created',
        sequence,
        session_id: sessionId,
        timestamp: new Date().toISOString(),
        data: {
          event_id: `ws-mock-${sessionId}-${sequence}`,
          session_id: sessionId,
          event_type: eventType,
          start_offset_ms: offsetMs,
          end_offset_ms: offsetMs + 2800,
          confidence: Number((0.68 + (sequence % 4) * 0.06).toFixed(2)),
          review_status: 'unreviewed',
        },
      });
    }, this.intervalMs);

    return {
      sendPing() {
        sequence += 1;
        handlers.onMessage({
          schema_version: 1,
          type: 'heartbeat',
          sequence,
          session_id: sessionId,
          timestamp: new Date().toISOString(),
          data: { state: 'alive' },
        });
      },
      close() {
        window.clearTimeout(openTimer);
        window.clearInterval(interval);
        handlers.onStateChange?.('closed');
      },
    };
  }
}
