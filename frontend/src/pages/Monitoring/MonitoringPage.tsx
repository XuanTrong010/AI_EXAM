import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Cpu,
  Film,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Square,
  Upload,
} from 'lucide-react';
import { SessionStatusBadge } from '../../components/dashboard/StatusBadges';
import { SourceSelector } from '../../components/monitoring/SourceSelector';
import { SyntheticExamCanvas } from '../../components/monitoring/SyntheticExamCanvas';
import { VideoOverlay } from '../../components/monitoring/VideoOverlay';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Select, Switch } from '../../components/ui/FormControls';
import { EmptyState, ErrorState, MockDataNotice } from '../../components/ui/States';
import { useAppContext } from '../../contexts/AppContext';
import { useToast } from '../../contexts/ToastContext';
import { buildSyntheticFrameAnalysis } from '../../services/mock/mockData';
import { ApiClientError } from '../../types/api';
import type {
  FrameAnalysisResult,
  MetricSample,
  PreviewFrameData,
  Session,
  WebSocketMessage,
  WsEventCreatedMessage,
} from '../../types/domain';
import {
  formatConfidence,
  formatMetric,
  formatOffsetMs,
  getEventTypeLabel,
  isActiveSessionStatus,
  isTerminalSessionStatus,
} from '../../utils/format';

const SYNTHETIC_DURATION_MS = 60000;
const MAX_PREVIEW_RETRIES = 6;

export function MonitoringPage() {
  const { apiClient, realtimeClient, settings, updateSettings } = useAppContext();
  const { pushToast } = useToast();

  if (apiClient.mode === 'mock') {
    return (
      <MockMonitoringView
        settings={settings}
        updateSettings={updateSettings}
        realtimeClient={realtimeClient}
        pushToast={pushToast}
      />
    );
  }

  return <LiveBackendMonitoringView />;
}

/**
 * Chế độ giám sát tích hợp Backend 0.4.0 thật:
 * - Chọn/tạo/bắt đầu/dừng phiên thật bằng UUID từ server, không dùng sim-sess-001 hay ảnh tổng hợp.
 * - Hiển thị JPEG/MJPEG thật, giữ đúng tỷ lệ gốc (object-contain) và hỗ trợ Fullscreen.
 * - Không vẽ VideoOverlay lần hai khi X-Overlay-Rendered=true.
 * - Không hiển thị kết quả cũ của phiên/khung hình trước lên khung hình mới.
 */
function LiveBackendMonitoringView() {
  const { apiClient, realtimeClient } = useAppContext();
  const { pushToast } = useToast();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameUrlRef = useRef<string | null>(null);
  const wsSubRef = useRef<{ close: () => void; sendPing: () => void } | null>(null);

  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState<boolean>(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [activeSession, setActiveSession] = useState<Session | null>(null);

  const [transport, setTransport] = useState<'jpeg' | 'mjpeg'>('jpeg');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [previewFrame, setPreviewFrame] = useState<PreviewFrameData | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [frameAnalysis, setFrameAnalysis] = useState<FrameAnalysisResult | null>(null);
  const [latestMetric, setLatestMetric] = useState<MetricSample | null>(null);

  const [wsState, setWsState] = useState<'connecting' | 'open' | 'reconnecting' | 'closed' | 'error'>('closed');
  const [wsErrorText, setWsErrorText] = useState<string | null>(null);
  const [liveEvents, setLiveEvents] = useState<WsEventCreatedMessage[]>([]);
  const [controlBusy, setControlBusy] = useState<boolean>(false);

  const clearSessionRuntimeState = useCallback(() => {
    if (frameUrlRef.current) {
      URL.revokeObjectURL(frameUrlRef.current);
      frameUrlRef.current = null;
    }
    setPreviewFrame(null);
    setPreviewError(null);
    setFrameAnalysis(null);
    setLatestMetric(null);
    setLiveEvents([]);
    setWsErrorText(null);
  }, []);

  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const page = await apiClient.listSessions({ page: 1, pageSize: 50 });
      setSessions(page.items);
      if (page.items.length > 0 && !selectedSessionId) {
        const preferred =
          page.items.find((s) => isActiveSessionStatus(s.status)) ?? page.items[0];
        setSelectedSessionId(preferred.sessionId);
        setActiveSession(preferred);
      } else if (selectedSessionId) {
        const updated = page.items.find((s) => s.sessionId === selectedSessionId) ?? null;
        if (updated) setActiveSession(updated);
      }
    } catch (err) {
      setSessionsError(err instanceof Error ? err.message : 'Không thể tải danh sách phiên từ Backend.');
    } finally {
      setSessionsLoading(false);
    }
  }, [apiClient, selectedSessionId]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  // Dọn ObjectURL khi unmount
  useEffect(() => {
    return () => {
      if (frameUrlRef.current) {
        URL.revokeObjectURL(frameUrlRef.current);
      }
    };
  }, []);

  // Lắng nghe sự kiện thay đổi Fullscreen
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const fetchLatestJpegAndMetadata = useCallback(
    async (sessionId: string, requestedFrameIndex?: number): Promise<'ok' | 'retry' | 'stop'> => {
      try {
        const [jpegRes, metaRes] = await Promise.allSettled([
          apiClient.fetchSessionPreviewFrame(sessionId, requestedFrameIndex),
          apiClient.getFrameAnalysis(sessionId),
        ]);

        if (jpegRes.status === 'fulfilled') {
          if (frameUrlRef.current) {
            URL.revokeObjectURL(frameUrlRef.current);
          }
          frameUrlRef.current = jpegRes.value.objectUrl;
          setPreviewFrame(jpegRes.value);
          setPreviewError(null);
        } else {
          const err = jpegRes.reason;
          if (err instanceof ApiClientError) {
            if (err.code === 'PREVIEW_DISABLED' || err.status === 409) {
              if (err.code === 'FRAME_REPLACED') {
                // Frame thay thế nhanh -> thử lại không truyền frame_index
                return 'retry';
              }
              setPreviewError(err.message);
              return 'stop';
            }
            if (err.status === 404) {
              return 'retry';
            }
            setPreviewError(err.message);
          }
        }

        if (metaRes.status === 'fulfilled') {
          setFrameAnalysis(metaRes.value);
        }
        return 'ok';
      } catch (err) {
        setPreviewError(err instanceof Error ? err.message : 'Lỗi đọc khung hình preview.');
        return 'stop';
      }
    },
    [apiClient],
  );

  // Đồng bộ REST lịch sử sự kiện khi WS reconnect hoặc phát hiện dropped_messages
  const reconcileEventsFromRest = useCallback(
    async (sessionId: string) => {
      try {
        const page = await apiClient.listEvents({ sessionId, page: 1, pageSize: 20 });
        setLiveEvents((prev) => {
          const known = new Set(prev.map((m) => m.data.event_id));
          const merged = [...prev];
          for (const ev of page.items) {
            if (!known.has(ev.eventId)) {
              known.add(ev.eventId);
              merged.push({
                schema_version: 1,
                type: 'event.created',
                sequence: 0,
                session_id: ev.sessionId,
                timestamp: ev.occurredAt,
                data: {
                  event_id: ev.eventId,
                  session_id: ev.sessionId,
                  event_type: ev.eventType,
                  start_offset_ms: ev.startOffsetMs,
                  end_offset_ms: ev.endOffsetMs,
                  confidence: ev.confidence,
                  review_status: ev.reviewStatus,
                },
              });
            }
          }
          return merged.slice(0, 15);
        });
      } catch {
        // Bỏ qua lỗi tạm thời khi bù lịch sử
      }
    },
    [apiClient],
  );

  // Khi đổi phiên -> xóa sạch trạng thái cũ, nạp chi tiết phiên và mở WebSocket thật
  useEffect(() => {
    clearSessionRuntimeState();
    if (!selectedSessionId) {
      setActiveSession(null);
      setWsState('closed');
      return;
    }

    let cancelled = false;
    let retries = 0;
    let retryTimer: number | null = null;

    const loadInitial = async () => {
      try {
        const sess = await apiClient.getSession(selectedSessionId);
        if (cancelled) return;
        setActiveSession(sess);

        if (sess.config?.previewEnabled && !isTerminalSessionStatus(sess.status)) {
          const tryLoadFrame = async () => {
            if (cancelled) return;
            const status = await fetchLatestJpegAndMetadata(selectedSessionId);
            if (status === 'retry' && retries < MAX_PREVIEW_RETRIES && !cancelled) {
              retries += 1;
              retryTimer = window.setTimeout(() => void tryLoadFrame(), 450);
            }
          };
          void tryLoadFrame();
        } else if (sess.config?.previewEnabled) {
          // Phiên vừa kết thúc có thể vẫn còn frame cuối trong TTL 5s
          void fetchLatestJpegAndMetadata(selectedSessionId);
        }
        void reconcileEventsFromRest(selectedSessionId);
      } catch (err) {
        if (!cancelled) {
          setPreviewError(err instanceof Error ? err.message : 'Không thể tải thông tin phiên.');
        }
      }
    };

    void loadInitial();

    const subscription = realtimeClient.subscribeSessionEvents(selectedSessionId, {
      onStateChange: setWsState,
      onGapDetected: () => {
        void reconcileEventsFromRest(selectedSessionId);
      },
      onCloseCode: (code, reason) => {
        if (code === 4404) setWsErrorText('Phiên không tồn tại trên Backend (WS 4404).');
        else if (code === 4403) setWsErrorText('Origin trình duyệt không thuộc CORS allowlist (WS 4403).');
        else if (code === 4429) setWsErrorText('Đạt giới hạn kết nối WebSocket (WS 4429).');
        else if (reason) setWsErrorText(reason);
      },
      onMessage: (msg: WebSocketMessage) => {
        if (cancelled) return;
        switch (msg.type) {
          case 'session.status': {
            setActiveSession((prev) =>
              prev && prev.sessionId === msg.data.session_id
                ? { ...prev, status: msg.data.status, stopReason: msg.data.stop_reason ?? prev.stopReason }
                : prev,
            );
            setSessions((prev) =>
              prev.map((s) =>
                s.sessionId === msg.data.session_id ? { ...s, status: msg.data.status } : s,
              ),
            );
            break;
          }
          case 'metrics.tick': {
            setLatestMetric(msg.data);
            break;
          }
          case 'frame.available': {
            if (transport === 'jpeg') {
              void fetchLatestJpegAndMetadata(selectedSessionId);
            } else {
              void apiClient
                .getFrameAnalysis(selectedSessionId)
                .then((meta) => {
                  if (!cancelled) setFrameAnalysis(meta);
                })
                .catch(() => {
                  // Không ghi đè nếu cache hết hạn
                });
            }
            break;
          }
          case 'event.created': {
            setLiveEvents((prev) => {
              if (prev.some((e) => e.data.event_id === msg.data.event_id)) return prev;
              return [msg, ...prev].slice(0, 15);
            });
            break;
          }
          case 'error': {
            setWsErrorText(`${msg.data.code}: ${msg.data.message}`);
            break;
          }
          default:
            break;
        }
      },
    });
    wsSubRef.current = subscription;

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      subscription.close();
      wsSubRef.current = null;
    };
  }, [
    apiClient,
    clearSessionRuntimeState,
    fetchLatestJpegAndMetadata,
    realtimeClient,
    reconcileEventsFromRest,
    selectedSessionId,
    transport,
  ]);

  // Poll trạng thái phiên khi đang ở trạng thái chuyển tiếp starting/stopping/running
  useEffect(() => {
    if (!activeSession || !isActiveSessionStatus(activeSession.status)) return;
    const timer = window.setInterval(() => {
      void apiClient
        .getSession(activeSession.sessionId)
        .then((fresh) => {
          setActiveSession(fresh);
          setSessions((prev) =>
            prev.map((s) => (s.sessionId === fresh.sessionId ? fresh : s)),
          );
        })
        .catch(() => {
          // Bỏ qua lỗi tạm thời
        });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [activeSession, apiClient]);

  const handleStartSelectedSession = async () => {
    if (!activeSession) return;
    setControlBusy(true);
    setPreviewError(null);
    try {
      const started = await apiClient.startSession(activeSession.sessionId, {
        activateWebcam: false,
      });
      setActiveSession(started);
      pushToast({
        variant: 'success',
        title: 'Đã gửi lệnh bắt đầu phiên AI',
        description: `Phiên ${started.sessionId} → ${started.status}.`,
      });
      void loadSessions();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể bắt đầu phiên',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    } finally {
      setControlBusy(false);
    }
  };

  const handleStopSelectedSession = async () => {
    if (!activeSession) return;
    setControlBusy(true);
    try {
      const stopped = await apiClient.stopSession(activeSession.sessionId);
      setActiveSession(stopped);
      pushToast({
        variant: 'info',
        title: 'Đã gửi lệnh dừng phiên AI',
        description: `Trạng thái hiện tại: ${stopped.status}. Chờ hoàn tất trước khi mở nguồn khác.`,
      });
      void loadSessions();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể dừng phiên',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    } finally {
      setControlBusy(false);
    }
  };

  const handleToggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      pushToast({
        variant: 'warning',
        title: 'Trình duyệt không hỗ trợ Fullscreen',
        description: 'Không thể chuyển sang chế độ toàn màn hình trên môi trường này.',
      });
    }
  };

  const hasAnyActiveSession = sessions.some((s) => isActiveSessionStatus(s.status));

  // Tổng hợp số lượng đối tượng trong cảnh quay từ metadata mới nhất (không dùng kết quả phiên cũ)
  const classCounts = useMemo<Record<string, number>>(() => {
    if (latestMetric && Object.keys(latestMetric.classCounts).length > 0) {
      return latestMetric.classCounts;
    }
    const counts: Record<string, number> = {};
    for (const det of frameAnalysis?.detections ?? []) {
      counts[det.label] = (counts[det.label] ?? 0) + 1;
    }
    return counts;
  }, [frameAnalysis, latestMetric]);

  const totalObjectsInScene = useMemo(
    () => Object.values(classCounts).reduce((sum, n) => sum + n, 0),
    [classCounts],
  );

  // Kiểm tra đồng bộ giữa frameIndex của ảnh JPEG và frameIndex của metadata
  const isFrameMetadataSynced =
    previewFrame?.frameIndex !== null &&
    previewFrame?.frameIndex !== undefined &&
    frameAnalysis !== null &&
    previewFrame.frameIndex === frameAnalysis.frameIndex;

  const currentFps = latestMetric?.fps ?? frameAnalysis?.fps ?? activeSession?.avgFps ?? null;
  const currentLatency =
    latestMetric?.latencyMs ?? frameAnalysis?.latencyMs ?? activeSession?.avgLatencyMs ?? null;
  const currentInference = latestMetric?.inferenceMs ?? frameAnalysis?.inferenceMs ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Giám sát trực tiếp — Backend thật (Live Monitoring)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kết nối trực tiếp AI Engine & Backend 0.4.0 qua REST, JPEG/MJPEG preview và WebSocket metadata.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          loading={sessionsLoading}
          onClick={() => void loadSessions()}
          icon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Làm mới phiên
        </Button>
      </div>

      {/* Bộ chọn nguồn video/camera + xem trước không AI + khởi chạy phiên AI */}
      <SourceSelector
        hasActiveSession={hasAnyActiveSession}
        onSessionStarted={(started) => {
          setSessions((prev) => [started, ...prev.filter((s) => s.sessionId !== started.sessionId)]);
          setSelectedSessionId(started.sessionId);
          setActiveSession(started);
        }}
      />

      {sessionsError && <ErrorState message={sessionsError} onRetry={() => void loadSessions()} />}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Khung hình video AI từ Backend */}
        <div className="space-y-4 xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {activeSession && <SessionStatusBadge status={activeSession.status} />}
                  <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setTransport('jpeg')}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        transport === 'jpeg'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      JPEG
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransport('mjpeg')}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        transport === 'mjpeg'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      MJPEG
                    </button>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleToggleFullscreen()}
                    aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Xem toàn màn hình'}
                    icon={
                      isFullscreen ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )
                    }
                  >
                    {isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
                  </Button>
                </div>
              }
            >
              <CardTitle>Khung hình AI từ Backend</CardTitle>
              <CardDescription>
                Giữ nguyên tỷ lệ gốc (object-contain). Khi Backend đã vẽ Bounding Box (<code>X-Overlay-Rendered=true</code>), Frontend không vẽ chồng lớp thứ hai.
              </CardDescription>
            </CardHeader>

            {/* Thanh chọn phiên & điều khiển Start/Stop */}
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="min-w-64 flex-1">
                <Select
                  label="Phiên đang theo dõi (UUID từ Backend)"
                  value={selectedSessionId}
                  disabled={sessions.length === 0}
                  options={
                    sessions.length === 0
                      ? [{ value: '', label: 'Chưa có phiên nào trên Backend — hãy tạo ở trên' }]
                      : sessions.map((s) => ({
                          value: s.sessionId,
                          label: `${s.name} (${s.status}) — ${s.sessionId.slice(0, 8)}`,
                        }))
                  }
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                />
              </div>
              {activeSession && (
                <div className="flex items-center gap-2">
                  {activeSession.status === 'created' && activeSession.sourceType !== 'webcam' && (
                    <Button
                      size="sm"
                      loading={controlBusy}
                      onClick={() => void handleStartSelectedSession()}
                      icon={<Play className="h-3.5 w-3.5" />}
                    >
                      Bắt đầu phiên
                    </Button>
                  )}
                  {isActiveSessionStatus(activeSession.status) && (
                    <Button
                      variant="danger"
                      size="sm"
                      loading={controlBusy}
                      onClick={() => void handleStopSelectedSession()}
                      icon={<Square className="h-3.5 w-3.5" />}
                    >
                      Dừng phiên
                    </Button>
                  )}
                  {transport === 'jpeg' && activeSession.config?.previewEnabled && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void fetchLatestJpegAndMetadata(activeSession.sessionId)}
                      icon={<RefreshCw className="h-3.5 w-3.5" />}
                    >
                      Tải frame mới
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Vùng hiển thị ảnh JPEG / MJPEG (không ép tỷ lệ 16:9 gây méo) */}
            <div
              ref={stageRef}
              className="relative flex min-h-80 max-h-[68vh] w-full items-center justify-center overflow-hidden bg-slate-950"
            >
              {!activeSession ? (
                <div className="p-8 text-center">
                  <EmptyState
                    title="Chưa chọn phiên thử nghiệm"
                    description="Chọn tệp video/camera ở bảng Nguồn video phía trên để tạo và bắt đầu phiên AI thật."
                  />
                </div>
              ) : !activeSession.config?.previewEnabled ? (
                <div className="max-w-md p-8 text-center text-xs text-slate-300">
                  <p className="font-semibold text-white">
                    Phiên này đang tắt <code>previewEnabled</code>
                  </p>
                  <p className="mt-1.5 text-slate-400">
                    Theo API Contract 0.4.0, cấu hình preview và overlay được chốt trước khi start. Hãy tạo phiên mới bằng nút &ldquo;Tạo &amp; Bắt đầu phiên AI&rdquo; (tự bật <code>previewEnabled=true</code>) để xem hình ảnh.
                  </p>
                </div>
              ) : transport === 'mjpeg' && isActiveSessionStatus(activeSession.status) ? (
                <img
                  src={apiClient.getSessionPreviewStreamUrl(activeSession.sessionId)}
                  alt="Luồng MJPEG có kết quả AI từ Backend"
                  className="max-h-[68vh] w-auto max-w-full object-contain"
                />
              ) : previewFrame ? (
                <img
                  src={previewFrame.objectUrl}
                  alt={`Khung hình AI #${previewFrame.frameIndex ?? 'latest'}`}
                  className="max-h-[68vh] w-auto max-w-full object-contain"
                />
              ) : (
                <div className="max-w-md p-8 text-center text-xs text-slate-300">
                  {previewError ? (
                    <span className="text-rose-300">{previewError}</span>
                  ) : isTerminalSessionStatus(activeSession.status) ? (
                    <span>
                      Phiên đã kết thúc ({activeSession.status}). Bộ đệm JPEG tạm thời trên RAM có TTL 5 giây và không lưu ảnh/video vào cơ sở dữ liệu.
                    </span>
                  ) : (
                    <span>Đang chờ Backend xuất khung hình đầu tiên...</span>
                  )}
                </div>
              )}

              {/* Thanh thông tin đồng bộ góc trên trái (KHÔNG vẽ chồng Bounding Box) */}
              {previewFrame && (
                <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-950/80 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 backdrop-blur-xs">
                  <span>Frame #{previewFrame.frameIndex ?? '—'}</span>
                  <span>•</span>
                  <span>
                    {previewFrame.offsetMs !== null ? formatOffsetMs(previewFrame.offsetMs) : '—'}
                  </span>
                  {previewFrame.width && previewFrame.height && (
                    <>
                      <span>•</span>
                      <span>
                        {previewFrame.width}×{previewFrame.height}
                      </span>
                    </>
                  )}
                  <span>•</span>
                  <span className={previewFrame.overlayRendered ? 'text-emerald-300' : 'text-amber-300'}>
                    {previewFrame.overlayRendered
                      ? 'Overlay vẽ từ Backend (Không vẽ chồng)'
                      : 'Raw Frame'}
                  </span>
                </div>
              )}
            </div>

            {/* Trạng thái đồng bộ hình ảnh và metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  Đồng bộ ảnh / metadata:{' '}
                  {previewFrame && frameAnalysis ? (
                    isFrameMetadataSynced ? (
                      <Badge variant="success">Khớp Frame #{previewFrame.frameIndex}</Badge>
                    ) : (
                      <Badge variant="warning">
                        Ảnh #{previewFrame.frameIndex ?? '?'} / Metadata #{frameAnalysis.frameIndex}
                      </Badge>
                    )
                  ) : (
                    <Badge variant="neutral">Chưa có cặp ảnh &amp; metadata</Badge>
                  )}
                </span>
              </div>
              <span className="text-[11px]">
                Không hiển thị kết quả khung hình/phiên cũ khi chuyển nguồn.
              </span>
            </div>
          </Card>
        </div>

        {/* Panel thông tin AI, số lượng đối tượng, danh sách Bounding Box & WebSocket thật */}
        <div className="space-y-4 xl:col-span-4">
          <Card>
            <CardHeader
              action={<Badge variant="info">Live Backend</Badge>}
            >
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Kết quả nhận diện AI
              </CardTitle>
              <CardDescription>
                Hiệu năng, số lượng đối tượng trong cảnh quay và danh sách Bounding Box mới nhất.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500">FPS xử lý</span>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
                    {formatMetric(currentFps, 'FPS')}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500">Latency</span>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
                    {formatMetric(currentLatency, 'ms')}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500">Inference</span>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {formatMetric(currentInference, 'ms')}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500">Đối tượng trong cảnh</span>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
                    {totalObjectsInScene}
                  </p>
                </div>
              </div>

              {/* Số lượng theo từng lớp vật thể */}
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Phân bố lớp vật thể
                </h3>
                {Object.keys(classCounts).length === 0 ? (
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Chưa ghi nhận vật thể nào ở khung hình hiện tại.
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Object.entries(classCounts).map(([label, count]) => (
                      <Badge key={label} variant={label === 'cell phone' ? 'warning' : 'info'}>
                        {label}: {count}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Danh sách nhiều Bounding Box chi tiết */}
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Bounding Box ({frameAnalysis?.detections.length ?? 0})
                </h3>
                {!frameAnalysis || frameAnalysis.detections.length === 0 ? (
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Chưa có danh sách Bounding Box mới nhất trong bộ nhớ tạm (TTL 5s).
                  </p>
                ) : (
                  <ul className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                    {frameAnalysis.detections.map((det) => (
                      <li
                        key={det.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {det.displayLabel || det.label}
                          </span>
                          <span className="ml-2 font-mono text-[11px] text-slate-500">
                            [{det.x.toFixed(2)}, {det.y.toFixed(2)}, {det.width.toFixed(2)}, {det.height.toFixed(2)}]
                          </span>
                        </div>
                        <Badge variant={det.category === 'device' ? 'warning' : 'info'}>
                          {formatConfidence(det.confidence)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-slate-100/80 p-3 text-[11px] text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>
                  Chỉ quan sát toàn cảnh phục vụ con người xem xét; không nhận dạng danh tính hay kết luận gian lận.
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Kênh WebSocket metadata thật */}
          <Card>
            <CardHeader
              action={
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant={
                      wsState === 'open'
                        ? 'success'
                        : wsState === 'error'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    <Radio className="h-3 w-3" />
                    WS: {wsState}
                  </Badge>
                  {wsState === 'open' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => wsSubRef.current?.sendPing()}
                    >
                      Ping
                    </Button>
                  )}
                </div>
              }
            >
              <CardTitle>Luồng sự kiện WebSocket</CardTitle>
              <CardDescription>
                <code>/ws/v1/sessions/{'{id}'}</code> — chỉ truyền metadata, tự bù REST khi reconnect.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {wsErrorText && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
                  {wsErrorText}
                </p>
              )}

              {liveEvents.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Chưa có sự kiện quan sát mới cho phiên đang chọn.
                </p>
              ) : (
                <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {liveEvents.map((item) => (
                    <li
                      key={item.data.event_id}
                      className="rounded-lg border border-slate-200 p-2.5 text-xs dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {getEventTypeLabel(item.data.event_type)}
                        </span>
                        <Badge variant="info">
                          {item.sequence > 0 ? `#${item.sequence}` : 'REST'}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          {formatOffsetMs(item.data.start_offset_ms)} –{' '}
                          {formatOffsetMs(item.data.end_offset_ms)}
                        </span>
                        <span>conf {formatConfidence(item.data.confidence)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/**
 * Chế độ Mock Mode dành riêng cho kiểm thử ngoại tuyến (giữ nguyên tính năng Phase 3 kèm nhãn rõ ràng).
 */
function MockMonitoringView({
  settings,
  updateSettings,
  realtimeClient,
  pushToast,
}: {
  settings: ReturnType<typeof useAppContext>['settings'];
  updateSettings: ReturnType<typeof useAppContext>['updateSettings'];
  realtimeClient: ReturnType<typeof useAppContext>['realtimeClient'];
  pushToast: ReturnType<typeof useToast>['pushToast'];
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceMode, setSourceMode] = useState<'synthetic' | 'local'>('synthetic');
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string>('');
  const [durationMs, setDurationMs] = useState<number>(SYNTHETIC_DURATION_MS);
  const [offsetMs, setOffsetMs] = useState<number>(4500);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [wsState, setWsState] = useState<'connecting' | 'open' | 'reconnecting' | 'closed' | 'error'>('connecting');
  const [liveFeed, setLiveFeed] = useState<WsEventCreatedMessage[]>([]);

  useEffect(() => {
    return () => {
      if (localVideoUrl) {
        URL.revokeObjectURL(localVideoUrl);
      }
    };
  }, [localVideoUrl]);

  useEffect(() => {
    if (!isPlaying || sourceMode !== 'synthetic') return;
    let lastTick = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const delta = now - lastTick;
      lastTick = now;
      setOffsetMs((prev) => (prev + delta) % SYNTHETIC_DURATION_MS);
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, sourceMode]);

  useEffect(() => {
    const subscription = realtimeClient.subscribeSessionEvents('sim-sess-001', {
      onStateChange: setWsState,
      onMessage: (envelope) => {
        if (envelope.type === 'event.created') {
          setLiveFeed((prev) => [envelope, ...prev].slice(0, 8));
        }
      },
    });
    return () => subscription.close();
  }, [realtimeClient]);

  const frameAnalysis: FrameAnalysisResult = buildSyntheticFrameAnalysis(offsetMs);
  const visibleDetections = frameAnalysis.detections.filter(
    (d) => d.confidence >= settings.confidenceThreshold,
  );

  const handlePlay = () => {
    if (sourceMode === 'local' && videoRef.current) {
      void videoRef.current.play().catch(() => {
        pushToast({
          variant: 'warning',
          title: 'Không thể phát video cục bộ',
          description: 'Trình duyệt chặn phát tự động hoặc tệp video không được hỗ trợ.',
        });
      });
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    if (sourceMode === 'local' && videoRef.current) {
      videoRef.current.pause();
    }
    setIsPlaying(false);
  };

  const handleStop = () => {
    if (sourceMode === 'local' && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setOffsetMs(0);
  };

  const handleSelectLocalFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      pushToast({
        variant: 'error',
        title: 'Định dạng tệp không hợp lệ',
        description: 'Vui lòng chọn tệp video cục bộ dùng cho diễn tập.',
      });
      return;
    }
    if (localVideoUrl) {
      URL.revokeObjectURL(localVideoUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    setLocalVideoUrl(objectUrl);
    setLocalVideoName(file.name);
    setSourceMode('local');
    setIsPlaying(false);
    setOffsetMs(0);
  };

  const toggleOverlay = (key: keyof typeof settings.overlays, value: boolean) => {
    updateSettings((prev) => ({
      ...prev,
      overlays: { ...prev.overlays, [key]: value },
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Giám sát video nghiên cứu (Live Monitoring)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chế độ Mock kiểm thử giao diện kèm lớp Video Overlay độc lập cho Bounding Box và Pose Skeleton.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleSelectLocalFile}
            className="hidden"
            aria-label="Chọn tệp video cục bộ"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            icon={<Upload className="h-3.5 w-3.5" />}
          >
            Chọn video cục bộ
          </Button>
          {sourceMode === 'local' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                videoRef.current?.pause();
                setSourceMode('synthetic');
                setDurationMs(SYNTHETIC_DURATION_MS);
                setOffsetMs(4500);
                setIsPlaying(false);
              }}
              icon={<Film className="h-3.5 w-3.5" />}
            >
              Về cảnh mô phỏng tổng hợp
            </Button>
          )}
        </div>
      </div>

      <MockDataNotice text="Đang chạy ở chế độ Mock Overlay để kiểm thử ngoại tuyến. Hệ thống KHÔNG chạy mô hình YOLO thật khi ở Mock Mode, KHÔNG tự động bật webcam và KHÔNG gửi video ra dịch vụ ngoài." />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={isPlaying ? 'success' : 'neutral'}>
                    {isPlaying ? 'Đang phát' : 'Tạm dừng'}
                  </Badge>
                  <Badge variant="mock">
                    {sourceMode === 'synthetic' ? 'Cảnh tổng hợp' : localVideoName}
                  </Badge>
                </div>
              }
            >
              <CardTitle>Khung hiển thị video &amp; lớp phủ Mock</CardTitle>
              <CardDescription>
                Lớp VideoOverlay độc lập chỉ dùng ở Mock Mode.
              </CardDescription>
            </CardHeader>

            <div className="relative aspect-video w-full bg-slate-950">
              {sourceMode === 'synthetic' ? (
                <SyntheticExamCanvas offsetMs={offsetMs} isPlaying={isPlaying} />
              ) : (
                <video
                  ref={videoRef}
                  src={localVideoUrl ?? undefined}
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 0) setDurationMs(Math.round(dur * 1000));
                  }}
                  onTimeUpdate={(e) => setOffsetMs(Math.round(e.currentTarget.currentTime * 1000))}
                  onEnded={() => setIsPlaying(false)}
                  className="h-full w-full object-contain"
                />
              )}

              <VideoOverlay
                detections={frameAnalysis.detections}
                poseKeypoints={frameAnalysis.poseKeypoints}
                fps={frameAnalysis.fps}
                latencyMs={frameAnalysis.latencyMs}
                confidenceThreshold={settings.confidenceThreshold}
                overlays={settings.overlays}
                isMock
              />
            </div>

            <div className="space-y-3 border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center gap-3">
                <span className="w-16 font-mono text-xs text-slate-600 dark:text-slate-400">
                  {formatOffsetMs(offsetMs)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1000, durationMs)}
                  step={100}
                  value={Math.min(offsetMs, durationMs)}
                  onChange={(e) => {
                    const nextMs = Number(e.target.value);
                    setOffsetMs(nextMs);
                    if (sourceMode === 'local' && videoRef.current) {
                      videoRef.current.currentTime = nextMs / 1000;
                    }
                  }}
                  aria-label="Thanh thời gian video"
                  className="h-1.5 flex-1 cursor-pointer accent-blue-600"
                />
                <span className="w-16 text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                  {formatOffsetMs(durationMs)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {isPlaying ? (
                    <Button size="sm" onClick={handlePause} icon={<Pause className="h-3.5 w-3.5" />}>
                      Tạm dừng
                    </Button>
                  ) : (
                    <Button size="sm" onClick={handlePlay} icon={<Play className="h-3.5 w-3.5" />}>
                      Phát
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleStop}
                    icon={<Square className="h-3.5 w-3.5" />}
                  >
                    Dừng
                  </Button>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Ngưỡng Confidence: <strong>{settings.confidenceThreshold.toFixed(2)}</strong>
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Điều khiển lớp hiển thị (Overlay Layers)
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              <Switch
                label="Hiển thị Bounding Box"
                checked={settings.overlays.showBoundingBox}
                onChange={(v) => toggleOverlay('showBoundingBox', v)}
              />
              <Switch
                label="Tên vật thể & Confidence"
                checked={settings.overlays.showLabelsAndConfidence}
                onChange={(v) => toggleOverlay('showLabelsAndConfidence', v)}
              />
              <Switch
                label="Pose Skeleton (Diễn tập)"
                checked={settings.overlays.showPoseLandmark}
                onChange={(v) => toggleOverlay('showPoseLandmark', v)}
              />
              <Switch
                label="Hiển thị FPS trên video"
                checked={settings.overlays.showFps}
                onChange={(v) => toggleOverlay('showFps', v)}
              />
              <Switch
                label="Hiển thị Latency trên video"
                checked={settings.overlays.showLatency}
                onChange={(v) => toggleOverlay('showLatency', v)}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 xl:col-span-4">
          <Card>
            <CardHeader action={<Badge variant="mock">Mock AI</Badge>}>
              <CardTitle>Thông số xử lý Mock</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500">FPS</span>
                  <p className="mt-1 font-mono text-lg font-semibold">{frameAnalysis.fps.toFixed(1)}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500">Latency</span>
                  <p className="mt-1 font-mono text-lg font-semibold">
                    {frameAnalysis.latencyMs.toFixed(1)} ms
                  </p>
                </div>
              </div>
              <ul className="space-y-2">
                {visibleDetections.map((det) => (
                  <li
                    key={det.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                  >
                    <span className="font-medium">{det.displayLabel}</span>
                    <Badge variant={det.category === 'device' ? 'warning' : 'info'}>
                      {formatConfidence(det.confidence)}
                    </Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              action={
                <Badge variant={wsState === 'open' ? 'success' : 'warning'}>
                  <Radio className="h-3 w-3" />
                  WS: {wsState}
                </Badge>
              }
            >
              <CardTitle>Luồng sự kiện Mock</CardTitle>
            </CardHeader>
            <CardContent>
              {liveFeed.length === 0 ? (
                <p className="text-xs text-slate-500">Đang chờ bản tin sự kiện mô phỏng...</p>
              ) : (
                <ul className="space-y-2">
                  {liveFeed.map((item) => (
                    <li
                      key={`${item.sequence}-${item.data.event_id}`}
                      className="rounded-lg border border-slate-200 p-2.5 text-xs dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{getEventTypeLabel(item.data.event_type)}</span>
                        <Badge variant="mock">#{item.sequence}</Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
