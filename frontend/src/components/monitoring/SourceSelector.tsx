import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  FileVideo,
  Play,
  RefreshCw,
  Square,
  Video,
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';
import { useToast } from '../../contexts/ToastContext';
import type {
  CameraDevice,
  PreviewFrameData,
  PreviewState,
  Session,
  SourceCheckResult,
  SourceItem,
  SourceType,
} from '../../types/domain';
import { formatBytes, formatOffsetMs } from '../../utils/format';
import { PreviewStatusBadge } from '../dashboard/StatusBadges';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Input, Select } from '../ui/FormControls';

interface SourceSelectorProps {
  onSessionStarted: (session: Session) => void;
  hasActiveSession: boolean;
}

type SourceTab = 'file' | 'camera';
type PreviewTransport = 'jpeg' | 'mjpeg';

/**
 * Bộ chọn nguồn video & camera thật từ Backend 0.4.0:
 * - File video/ảnh trong allowlist AEG_SOURCE_ROOT (GET /api/v1/sources)
 * - Camera Windows DirectShow: webcam laptop, camera USB, camera điện thoại (DroidCam/Connected Camera)
 * - Không tự động bật camera khi mount; yêu cầu consentConfirmed + activateWebcam chủ động.
 * - Hỗ trợ kiểm tra nguồn (/sources/check) và xem trước không AI (/previews + JPEG/MJPEG).
 */
export function SourceSelector({
  onSessionStarted,
  hasActiveSession,
}: SourceSelectorProps) {
  const { apiClient, settings } = useAppContext();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<SourceTab>('file');
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [camerasEnabled, setCamerasEnabled] = useState<boolean>(false);
  const [cameraEnumSupported, setCameraEnumSupported] = useState<boolean>(false);
  const [cameraErrorCode, setCameraErrorCode] = useState<string | null>(null);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedFileId, setSelectedFileId] = useState<string>('');
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [sessionName, setSessionName] = useState<string>('Phiên giám sát diễn tập');
  const [consentConfirmed, setConsentConfirmed] = useState<boolean>(false);
  const [activateWebcam, setActivateWebcam] = useState<boolean>(false);

  const [checking, setChecking] = useState<boolean>(false);
  const [checkResult, setCheckResult] = useState<SourceCheckResult | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Preview không AI (/api/v1/previews)
  const [previewState, setPreviewState] = useState<PreviewState | null>(null);
  const [previewTransport, setPreviewTransport] = useState<PreviewTransport>('jpeg');
  const [previewFrame, setPreviewFrame] = useState<PreviewFrameData | null>(null);
  const [previewBusy, setPreviewBusy] = useState<boolean>(false);
  const [startingAi, setStartingAi] = useState<boolean>(false);
  const previewFrameUrlRef = useRef<string | null>(null);

  const loadInventory = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const [srcList, camInv] = await Promise.all([
        apiClient.listSources(),
        apiClient.listCameras(),
      ]);
      setSources(srcList);
      if (srcList.length > 0 && !srcList.some((s) => s.sourceId === selectedFileId)) {
        setSelectedFileId(srcList[0].sourceId);
      }
      setCamerasEnabled(camInv.enabled);
      setCameraEnumSupported(camInv.enumerationSupported);
      setCameraErrorCode(camInv.errorCode);
      setCameras(camInv.devices);
      if (camInv.devices.length > 0 && !camInv.devices.some((c) => c.sourceId === selectedCameraId)) {
        setSelectedCameraId(camInv.devices[0].sourceId);
      }
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Không thể tải danh sách nguồn từ Backend.');
    } finally {
      setLoadingList(false);
    }
  }, [apiClient, selectedCameraId, selectedFileId]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  // Dọn ObjectURL của preview JPEG
  useEffect(() => {
    return () => {
      if (previewFrameUrlRef.current) {
        URL.revokeObjectURL(previewFrameUrlRef.current);
      }
    };
  }, []);

  const previewId = previewState?.previewId ?? null;
  const previewRunningOrStarting =
    previewState?.status === 'starting' ||
    previewState?.status === 'running' ||
    previewState?.status === 'stopping';

  // Poll trạng thái preview không AI và nạp ảnh JPEG (chỉ phụ thuộc previewId + trạng thái chạy để không hủy fetch JPEG)
  useEffect(() => {
    if (!previewId || !previewRunningOrStarting) return;

    let cancelled = false;
    let consecutive404 = 0;

    const tick = async () => {
      try {
        const latest = await apiClient.getPreviewStatus(previewId);
        if (cancelled) return;
        setPreviewState(latest);

        if (
          previewTransport === 'jpeg' &&
          latest.status === 'running' &&
          apiClient.mode === 'live'
        ) {
          try {
            const frame = await apiClient.fetchPreviewFrame(previewId);
            if (cancelled) {
              URL.revokeObjectURL(frame.objectUrl);
              return;
            }
            consecutive404 = 0;
            if (previewFrameUrlRef.current) {
              URL.revokeObjectURL(previewFrameUrlRef.current);
            }
            previewFrameUrlRef.current = frame.objectUrl;
            setPreviewFrame(frame);
          } catch {
            consecutive404 += 1;
            if (consecutive404 > 8) {
              setActionError('Preview không nhận được khung hình mới (hết giới hạn thử lại).');
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setActionError(err instanceof Error ? err.message : 'Mất kết nối trạng thái preview.');
        }
      }
    };

    void tick();
    const timer = window.setInterval(() => {
      void tick();
    }, 500);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [apiClient, previewId, previewRunningOrStarting, previewTransport]);

  const selectedFile = sources.find((s) => s.sourceId === selectedFileId) ?? null;
  const selectedCamera = cameras.find((c) => c.sourceId === selectedCameraId) ?? null;

  const isPreviewActive =
    previewState !== null &&
    (previewState.status === 'starting' ||
      previewState.status === 'running' ||
      previewState.status === 'stopping');

  const buildCurrentSourceRequest = () => {
    if (!consentConfirmed) {
      setActionError('Bắt buộc xác nhận nguồn dữ liệu mô phỏng hoặc có sự đồng ý trước khi mở nguồn.');
      return null;
    }
    if (tab === 'file') {
      if (!selectedFile) {
        setActionError('Chưa có tệp video/ảnh hợp lệ trong thư mục nguồn máy chủ.');
        return null;
      }
      return {
        videoSource: selectedFile.sourceId,
        sourceType: selectedFile.sourceType as SourceType,
        consentConfirmed: true as const,
        activateWebcam: false,
      };
    }
    if (!selectedCamera) {
      setActionError('Chưa chọn thiết bị camera từ danh sách DirectShow.');
      return null;
    }
    if (!activateWebcam) {
      setActionError('Cần tích chọn "Cho phép kích hoạt camera này" để mở camera chủ động.');
      return null;
    }
    return {
      videoSource: selectedCamera.sourceId,
      sourceType: 'webcam' as const,
      consentConfirmed: true as const,
      activateWebcam: true,
      cameraToken: selectedCamera.deviceToken,
    };
  };

  const handleCheckSource = async () => {
    setActionError(null);
    setCheckResult(null);
    const req = buildCurrentSourceRequest();
    if (!req) return;

    setChecking(true);
    try {
      const res = await apiClient.checkSource(req);
      setCheckResult(res);
      pushToast({
        variant: 'success',
        title: 'Kiểm tra nguồn thành công',
        description: `Đọc được khung hình ${res.width}×${res.height} (${res.sourceFps.toFixed(1)} FPS).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kiểm tra nguồn.';
      setActionError(msg);
      pushToast({ variant: 'error', title: 'Kiểm tra nguồn thất bại', description: msg });
    } finally {
      setChecking(false);
    }
  };

  const handleStartPreview = async () => {
    setActionError(null);
    const req = buildCurrentSourceRequest();
    if (!req) return;

    setPreviewBusy(true);
    try {
      if (previewFrameUrlRef.current) {
        URL.revokeObjectURL(previewFrameUrlRef.current);
        previewFrameUrlRef.current = null;
      }
      setPreviewFrame(null);
      const state = await apiClient.startPreview(req);
      setPreviewState(state);
      pushToast({
        variant: 'info',
        title: 'Đã khởi chạy xem trước không AI',
        description: 'Nhớ dừng xem trước trước khi bắt đầu phiên AI.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể bật xem trước nguồn.';
      setActionError(msg);
      pushToast({ variant: 'error', title: 'Lỗi xem trước nguồn', description: msg });
    } finally {
      setPreviewBusy(false);
    }
  };

  const handleStopPreview = async () => {
    if (!previewState) return;
    setPreviewBusy(true);
    setActionError(null);
    try {
      const stopped = await apiClient.stopPreview(previewState.previewId);
      setPreviewState(stopped);
      if (previewFrameUrlRef.current) {
        URL.revokeObjectURL(previewFrameUrlRef.current);
        previewFrameUrlRef.current = null;
      }
      setPreviewFrame(null);
      pushToast({
        variant: 'info',
        title: 'Đã gửi yêu cầu dừng xem trước',
        description: `Trạng thái: ${stopped.status}.`,
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Không thể dừng preview.');
    } finally {
      setPreviewBusy(false);
    }
  };

  const handleStartAiSession = async () => {
    setActionError(null);
    if (isPreviewActive) {
      setActionError('Cần dừng xem trước không AI và chờ giải phóng nguồn trước khi bắt đầu phiên AI.');
      return;
    }
    const req = buildCurrentSourceRequest();
    if (!req) return;
    if (sessionName.trim().length < 3) {
      setActionError('Tên phiên cần tối thiểu 3 ký tự.');
      return;
    }

    setStartingAi(true);
    try {
      // Chốt cấu hình previewEnabled=true và overlays trước khi start theo API_CONTRACT 0.4.0
      const created = await apiClient.createSession({
        name: sessionName.trim(),
        videoSource: req.videoSource,
        sourceType: req.sourceType,
        modelName: settings.modelName,
        computeDevice: settings.computeDevice,
        notes: `Tạo trực tiếp từ Live Monitoring (${req.sourceType}).`,
        consentConfirmed: true,
        config: {
          modelName: settings.modelName,
          computeDevice: settings.computeDevice,
          confidenceThreshold: settings.confidenceThreshold,
          inputImageSize: settings.inputImageSize,
          detectionEnabled: settings.detectionEnabled,
          poseEnabled: settings.poseEnabled,
          frameStep: settings.frameStep,
          previewEnabled: true,
          maxGapMs: settings.maxGapMs,
          eventMinDurationMs: settings.eventMinDurationMs,
          eventCooldownMs: settings.eventCooldownMs,
          overlays: { ...settings.overlays },
          privacy: { ...settings.privacy },
        },
      });

      const started = await apiClient.startSession(created.sessionId, {
        activateWebcam: req.activateWebcam,
        cameraToken: req.cameraToken,
      });

      pushToast({
        variant: 'success',
        title: 'Đã bắt đầu phiên phân tích AI',
        description: `Phiên ${started.sessionId} đang chuyển sang trạng thái ${started.status}.`,
      });
      onSessionStarted(started);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo hoặc bắt đầu phiên AI.';
      setActionError(msg);
      pushToast({ variant: 'error', title: 'Lỗi khởi chạy phiên AI', description: msg });
    } finally {
      setStartingAi(false);
    }
  };

  return (
    <Card>
      <CardHeader
        action={
          <Button
            variant="outline"
            size="sm"
            loading={loadingList}
            onClick={() => void loadInventory()}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Quét lại danh sách
          </Button>
        }
      >
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          Nguồn video & Camera (Backend 0.4.0)
        </CardTitle>
        <CardDescription>
          Hỗ trợ file video/ảnh cục bộ trên máy chủ, webcam laptop, camera USB và camera điện thoại được Windows nhận diện (DirectShow). Không tự động kích hoạt camera.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Tabs chọn loại nguồn */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Loại nguồn đầu vào">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'file'}
            onClick={() => {
              setTab('file');
              setCheckResult(null);
              setActionError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'file'
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            <FileVideo className="h-3.5 w-3.5" />
            File video / ảnh máy chủ ({sources.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'camera'}
            onClick={() => {
              setTab('camera');
              setCheckResult(null);
              setActionError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'camera'
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            Camera Windows / USB / Điện thoại ({cameras.length})
          </button>
        </div>

        {listError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{listError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {tab === 'file' ? (
            <Select
              label="Chọn tệp trong thư mục nguồn cho phép (AEG_SOURCE_ROOT)"
              value={selectedFileId}
              disabled={sources.length === 0}
              options={
                sources.length === 0
                  ? [{ value: '', label: 'Không có tệp mẫu nào trong thư mục nguồn' }]
                  : sources.map((s) => ({
                      value: s.sourceId,
                      label: `${s.sourceId} (${s.sourceType} • ${formatBytes(s.bytes)})`,
                    }))
              }
              onChange={(e) => {
                setSelectedFileId(e.target.value);
                setCheckResult(null);
              }}
              helperText="Không gửi đường dẫn tuyệt đối, URL hay upload tệp ngoài allowlist."
            />
          ) : (
            <div className="space-y-2">
              <Select
                label="Thiết bị DirectShow Windows (Laptop / USB / DroidCam / Mobile)"
                value={selectedCameraId}
                disabled={cameras.length === 0}
                options={
                  cameras.length === 0
                    ? [{ value: '', label: 'Không tìm thấy thiết bị camera DirectShow' }]
                    : cameras.map((c) => ({
                        value: c.sourceId,
                        label: `[#${c.index}] ${c.name} (${c.backend} • ${c.captureStatus})`,
                      }))
                }
                onChange={(e) => {
                  setSelectedCameraId(e.target.value);
                  setCheckResult(null);
                }}
              />
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <Badge variant={camerasEnabled ? 'success' : 'warning'}>
                  {camerasEnabled
                    ? 'AEG_WEBCAM_ENABLED=true'
                    : 'Camera đang khóa trên server (AEG_WEBCAM_ENABLED=false)'}
                </Badge>
                <Badge variant="neutral">
                  Discovery: {cameraEnumSupported ? 'Hỗ trợ' : 'Không hỗ trợ'}
                </Badge>
                {cameraErrorCode && <Badge variant="danger">{cameraErrorCode}</Badge>}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Liệt kê thiết bị không tự mở camera và <code>captureStatus=not_tested</code> không chứng minh thiết bị đang truyền hình.
              </p>
            </div>
          )}

          <Input
            label="Tên phiên AI sẽ tạo"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
            placeholder="Ví dụ: Diễn tập góc bàn với YOLO26n"
            helperText={`Sẽ chốt cấu hình: ${settings.modelName} • ${settings.computeDevice.toUpperCase()} • ${settings.inputImageSize}px • previewEnabled=true`}
          />
        </div>

        {/* Xác nhận quyền riêng tư & bật camera chủ động */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <label className="flex cursor-pointer items-start gap-2.5 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
            />
            <span>
              Tôi xác nhận nguồn video/camera này là dữ liệu mô phỏng hoặc diễn tập có sự đồng ý; không dùng cho nhận dạng danh tính hay đánh giá gian lận cá nhân.
            </span>
          </label>
          {tab === 'camera' && (
            <label className="flex cursor-pointer items-start gap-2.5 text-amber-800 dark:text-amber-300">
              <input
                type="checkbox"
                checked={activateWebcam}
                onChange={(e) => setActivateWebcam(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 accent-amber-600"
              />
              <span>
                Cho phép kích hoạt camera chủ động (<code>activateWebcam=true</code> kèm <code>cameraToken</code> hiện tại từ máy chủ).
              </span>
            </label>
          )}
        </div>

        {actionError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {checkResult && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              Nguồn sẵn sàng: <strong>{checkResult.width}×{checkResult.height}</strong> •{' '}
              <strong>{checkResult.sourceFps.toFixed(1)} FPS</strong>
              {checkResult.fpsIsEstimated ? ' (ước lượng)' : ''} • Frame #{checkResult.frameIndex} (
              {formatOffsetMs(checkResult.offsetMs)})
            </span>
          </div>
        )}

        {/* Các nút hành động: Kiểm tra nguồn, Preview không AI, Bắt đầu phiên AI */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            loading={checking}
            disabled={isPreviewActive || hasActiveSession}
            onClick={() => void handleCheckSource()}
            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          >
            Kiểm tra nguồn
          </Button>

          {!isPreviewActive ? (
            <Button
              variant="outline"
              size="sm"
              loading={previewBusy}
              disabled={hasActiveSession}
              onClick={() => void handleStartPreview()}
              icon={<Eye className="h-3.5 w-3.5" />}
            >
              Xem trước nguồn (Không AI)
            </Button>
          ) : (
            <Button
              variant="danger"
              size="sm"
              loading={previewBusy}
              onClick={() => void handleStopPreview()}
              icon={<Square className="h-3.5 w-3.5" />}
            >
              Dừng xem trước nguồn
            </Button>
          )}

          <Button
            size="sm"
            loading={startingAi}
            disabled={isPreviewActive || hasActiveSession}
            onClick={() => void handleStartAiSession()}
            icon={<Play className="h-3.5 w-3.5" />}
          >
            Tạo & Bắt đầu phiên AI
          </Button>
        </div>

        {/* Vùng hiển thị Source Preview không AI (overlayRendered=false) */}
        {previewState && (
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Xem trước nguồn thô (Không AI)
                </span>
                <PreviewStatusBadge status={previewState.status} />
                <Badge variant="neutral">overlayRendered=false</Badge>
                {previewState.frameIndex !== null && (
                  <span className="font-mono text-[11px] text-slate-500">
                    Frame #{previewState.frameIndex}
                    {previewState.width && previewState.height
                      ? ` • ${previewState.width}×${previewState.height}`
                      : ''}
                  </span>
                )}
              </div>

              {apiClient.mode === 'live' && previewState.status === 'running' && (
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setPreviewTransport('jpeg')}
                    className={`rounded-md px-2 py-1 font-medium ${
                      previewTransport === 'jpeg'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    JPEG
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTransport('mjpeg')}
                    className={`rounded-md px-2 py-1 font-medium ${
                      previewTransport === 'mjpeg'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    MJPEG
                  </button>
                </div>
              )}
            </div>

            {previewState.status === 'running' && apiClient.mode === 'live' && (
              <div className="flex max-h-72 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-950">
                {previewTransport === 'mjpeg' ? (
                  <img
                    src={apiClient.getPreviewStreamUrl(previewState.previewId)}
                    alt="Luồng MJPEG xem trước nguồn không AI"
                    className="max-h-72 w-auto max-w-full object-contain"
                  />
                ) : previewFrame ? (
                  <img
                    src={previewFrame.objectUrl}
                    alt="Khung hình JPEG xem trước nguồn không AI"
                    className="max-h-72 w-auto max-w-full object-contain"
                  />
                ) : (
                  <div className="py-12 text-xs text-slate-400">
                    Đang chờ khung hình đầu tiên từ nguồn...
                  </div>
                )}
              </div>
            )}

            {previewState.errorCode && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                Mã lỗi preview: <code>{previewState.errorCode}</code>
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
