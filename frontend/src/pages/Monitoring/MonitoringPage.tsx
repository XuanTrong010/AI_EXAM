import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Cpu,
  Film,
  Layers,
  Pause,
  Play,
  Radio,
  Square,
  Upload,
} from 'lucide-react';
import { SyntheticExamCanvas } from '../../components/monitoring/SyntheticExamCanvas';
import { VideoOverlay } from '../../components/monitoring/VideoOverlay';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Switch } from '../../components/ui/FormControls';
import { MockDataNotice } from '../../components/ui/States';
import { useAppContext } from '../../contexts/AppContext';
import { useToast } from '../../contexts/ToastContext';
import { buildSyntheticFrameAnalysis } from '../../services/mock/mockData';
import type { FrameAnalysisResult, WebSocketEventEnvelope } from '../../types/domain';
import { EVENT_TYPE_LABELS, formatConfidence, formatOffsetMs } from '../../utils/format';

const SYNTHETIC_DURATION_MS = 60000;

export function MonitoringPage() {
  const { settings, updateSettings, realtimeClient } = useAppContext();
  const { pushToast } = useToast();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceMode, setSourceMode] = useState<'synthetic' | 'local'>('synthetic');
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string>('');
  const [durationMs, setDurationMs] = useState<number>(SYNTHETIC_DURATION_MS);
  const [offsetMs, setOffsetMs] = useState<number>(4500);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [wsState, setWsState] = useState<'connecting' | 'open' | 'reconnecting' | 'closed' | 'error'>('connecting');
  const [liveFeed, setLiveFeed] = useState<WebSocketEventEnvelope[]>([]);

  // Dọn Object URL cục bộ khi đổi file hoặc unmount để tránh rò rỉ bộ nhớ
  useEffect(() => {
    return () => {
      if (localVideoUrl) {
        URL.revokeObjectURL(localVideoUrl);
      }
    };
  }, [localVideoUrl]);

  // Vòng lặp chạy thời gian cho cảnh diễn tập tổng hợp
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

  // Kết nối luồng metadata sự kiện (Mock WebSocket hoặc Real WebSocket)
  useEffect(() => {
    const subscription = realtimeClient.subscribeSessionEvents('sim-sess-001', {
      onStateChange: setWsState,
      onMessage: (envelope) => {
        setLiveFeed((prev) => [envelope, ...prev].slice(0, 8));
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
        description: 'Vui lòng chọn tệp video cục bộ (MP4, WebM, MOV...) dùng cho diễn tập.',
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
    pushToast({
      variant: 'info',
      title: 'Đã nạp nguồn video cục bộ',
      description: `${file.name} chỉ phát trực tiếp trên trình duyệt, không tải lên máy chủ ngoài.`,
    });
  };

  const handleSwitchSynthetic = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setSourceMode('synthetic');
    setDurationMs(SYNTHETIC_DURATION_MS);
    setOffsetMs(4500);
    setIsPlaying(false);
  };

  const handleSeek = (nextMs: number) => {
    setOffsetMs(nextMs);
    if (sourceMode === 'local' && videoRef.current) {
      videoRef.current.currentTime = nextMs / 1000;
    }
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
            Phát video diễn tập cục bộ kèm lớp Video Overlay độc lập cho Bounding Box và Pose Skeleton.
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
              onClick={handleSwitchSynthetic}
              icon={<Film className="h-3.5 w-3.5" />}
            >
              Về cảnh mô phỏng tổng hợp
            </Button>
          )}
        </div>
      </div>

      <MockDataNotice
        text={
          settings.apiMode === 'mock'
            ? 'Đang chạy ở chế độ Mock Overlay. Hệ thống KHÔNG chạy mô hình YOLO thật khi chưa kết nối Backend, KHÔNG tự động bật webcam và KHÔNG gửi video ra dịch vụ bên ngoài.'
            : 'Chế độ Live API đang bật; khi Backend chưa cung cấp stream AI thật, lớp overlay sử dụng khung kiểm thử chuẩn hóa.'
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Khu vực Video Player + Video Overlay độc lập */}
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
              <CardTitle>Khung hiển thị video & lớp phủ AI</CardTitle>
              <CardDescription>
                Tỷ lệ 16:9 cố định • Lớp VideoOverlay tự tính lại tọa độ khi thay đổi kích thước.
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
                    if (Number.isFinite(dur) && dur > 0) {
                      setDurationMs(Math.round(dur * 1000));
                    }
                  }}
                  onTimeUpdate={(e) => {
                    setOffsetMs(Math.round(e.currentTarget.currentTime * 1000));
                  }}
                  onEnded={() => setIsPlaying(false)}
                  className="h-full w-full object-contain"
                />
              )}

              {/* Video Overlay độc lập với Video Player */}
              <VideoOverlay
                detections={frameAnalysis.detections}
                poseKeypoints={frameAnalysis.poseKeypoints}
                fps={frameAnalysis.fps}
                latencyMs={frameAnalysis.latencyMs}
                confidenceThreshold={settings.confidenceThreshold}
                overlays={settings.overlays}
                isMock={settings.apiMode === 'mock'}
              />
            </div>

            {/* Thanh điều khiển phát/tạm dừng/dừng và tua thời gian */}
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
                  onChange={(e) => handleSeek(Number(e.target.value))}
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
                    <Button
                      size="sm"
                      onClick={handlePause}
                      icon={<Pause className="h-3.5 w-3.5" />}
                    >
                      Tạm dừng
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={handlePlay}
                      icon={<Play className="h-3.5 w-3.5" />}
                    >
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

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Ngưỡng Confidence:{' '}
                    <strong className="font-mono text-slate-800 dark:text-slate-200">
                      {settings.confidenceThreshold.toFixed(2)}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    Khung hình:{' '}
                    <strong className="font-mono text-slate-800 dark:text-slate-200">
                      #{frameAnalysis.frameIndex}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Điều khiển bật/tắt lớp hiển thị */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Điều khiển lớp hiển thị (Overlay Layers)
              </CardTitle>
              <CardDescription>
                Bật hoặc tắt độc lập từng lớp thông tin trên khung hình nghiên cứu.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              <Switch
                label="Hiển thị Bounding Box"
                description="Khung bao vật thể phát hiện trong dữ liệu demo"
                checked={settings.overlays.showBoundingBox}
                onChange={(v) => toggleOverlay('showBoundingBox', v)}
              />
              <Switch
                label="Tên vật thể & Confidence"
                description="Nhãn lớp vật thể kèm độ tin cậy detector"
                checked={settings.overlays.showLabelsAndConfidence}
                onChange={(v) => toggleOverlay('showLabelsAndConfidence', v)}
              />
              <Switch
                label="Pose Skeleton (Diễn tập)"
                description="Các điểm khớp và đường nối tư thế minh họa"
                checked={settings.overlays.showPoseLandmark}
                onChange={(v) => toggleOverlay('showPoseLandmark', v)}
              />
              <Switch
                label="Hiển thị FPS trên video"
                description="Tốc độ khung hình xử lý tại góc trên trái"
                checked={settings.overlays.showFps}
                onChange={(v) => toggleOverlay('showFps', v)}
              />
              <Switch
                label="Hiển thị Latency trên video"
                description="Độ trễ khung hình theo mili-giây"
                checked={settings.overlays.showLatency}
                onChange={(v) => toggleOverlay('showLatency', v)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Panel thông tin kết quả AI và luồng sự kiện WebSocket */}
        <div className="space-y-4 xl:col-span-4">
          <Card>
            <CardHeader
              action={
                <Badge variant="mock">
                  {settings.apiMode === 'mock' ? 'Mock AI' : 'Live'}
                </Badge>
              }
            >
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Thông số xử lý AI
              </CardTitle>
              <CardDescription>
                Cập nhật theo khung hình hiện tại (không chạy YOLO thật ở Mock Mode).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">FPS</span>
                  <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {frameAnalysis.fps.toFixed(1)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Latency</span>
                  <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {frameAnalysis.latencyMs.toFixed(1)} ms
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Inference</span>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {frameAnalysis.inferenceMs.toFixed(1)} ms
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Trạng thái</span>
                  <p className="mt-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
                    {isPlaying ? 'Mô phỏng chạy' : 'Chờ phát'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                  Vật thể trên khung hình ({visibleDetections.length})
                </h3>
                {visibleDetections.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Không có vật thể nào vượt ngưỡng confidence {settings.confidenceThreshold.toFixed(2)}.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {visibleDetections.map((det) => (
                      <li
                        key={det.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                      >
                        <div>
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {det.displayLabel}
                          </span>
                          <span className="ml-2 font-mono text-[11px] text-slate-500">
                            [{det.x.toFixed(2)}, {det.y.toFixed(2)}]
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
                  Confidence chỉ biểu thị mức tự tin của detector với vật thể quan sát, không phải xác suất gian lận.
                </span>
              </div>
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
              <CardTitle>Luồng sự kiện thời gian thực</CardTitle>
              <CardDescription>
                Metadata sự kiện theo dự thảo /ws/v1/sessions (chỉ metadata, không truyền video).
              </CardDescription>
            </CardHeader>
            <CardContent>
              {liveFeed.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Đang chờ bản tin sự kiện mô phỏng tiếp theo từ kênh WebSocket...
                </p>
              ) : (
                <ul className="space-y-2">
                  {liveFeed.map((item) => (
                    <li
                      key={`${item.sequence}-${item.data.event_id}`}
                      className="rounded-lg border border-slate-200 p-2.5 text-xs dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {EVENT_TYPE_LABELS[item.data.event_type]}
                        </span>
                        <Badge variant="mock">#{item.sequence}</Badge>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span>offset {formatOffsetMs(item.data.start_offset_ms)}</span>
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
