import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Moon,
  RotateCcw,
  Save,
  Server,
  Shield,
  Sun,
  Wifi,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { Input, Select, Switch } from '../../components/ui/FormControls';
import { ENV } from '../../config/env';
import { useAppContext } from '../../contexts/AppContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import type { AiModelOption, ApiMode, ComputeDevice, InputImageSize } from '../../types/domain';
import { DEFAULT_APP_SETTINGS } from '../../utils/storage';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { apiClient, settings, updateSettings, checkHealth, health, modelsCatalog, lastHealthError } =
    useAppContext();
  const { pushToast } = useToast();

  const [modelName, setModelName] = useState<AiModelOption>(settings.modelName);
  const [computeDevice, setComputeDevice] = useState<ComputeDevice>(settings.computeDevice);
  const [thresholdInput, setThresholdInput] = useState<string>(
    String(settings.confidenceThreshold),
  );
  const [inputImageSize, setInputImageSize] = useState<InputImageSize>(settings.inputImageSize);
  const [detectionEnabled, setDetectionEnabled] = useState<boolean>(settings.detectionEnabled);
  const [poseEnabled, setPoseEnabled] = useState<boolean>(settings.poseEnabled);
  const [previewEnabled, setPreviewEnabled] = useState<boolean>(settings.previewEnabled);
  const [frameStepInput, setFrameStepInput] = useState<string>(String(settings.frameStep));
  const [overlays, setOverlays] = useState(settings.overlays);
  const [apiMode, setApiMode] = useState<ApiMode>(settings.apiMode);

  const [thresholdError, setThresholdError] = useState<string>('');
  const [frameStepError, setFrameStepError] = useState<string>('');
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [saving, setSaving] = useState(false);

  // Đồng bộ form khi Backend trả về settings mới
  useEffect(() => {
    setModelName(settings.modelName);
    setComputeDevice(settings.computeDevice);
    setThresholdInput(String(settings.confidenceThreshold));
    setInputImageSize(settings.inputImageSize);
    setDetectionEnabled(settings.detectionEnabled);
    setPoseEnabled(settings.poseEnabled);
    setPreviewEnabled(settings.previewEnabled);
    setFrameStepInput(String(settings.frameStep));
    setOverlays(settings.overlays);
    setApiMode(settings.apiMode);
  }, [settings]);

  const validateThreshold = (value: string): number | null => {
    const num = Number(value);
    if (Number.isNaN(num) || num < 0.1 || num > 0.95) {
      setThresholdError('Confidence threshold phải nằm trong khoảng 0.10 đến 0.95.');
      return null;
    }
    setThresholdError('');
    return Number(num.toFixed(2));
  };

  const validateFrameStep = (value: string): number | null => {
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 120) {
      setFrameStepError('Frame step phải là số nguyên từ 1 đến 120.');
      return null;
    }
    setFrameStepError('');
    return num;
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const validThreshold = validateThreshold(thresholdInput);
    const validFrameStep = validateFrameStep(frameStepInput);
    if (validThreshold === null || validFrameStep === null) return;

    setSaving(true);
    try {
      // Nếu đang ở Live Mode và tiếp tục dùng Live Mode -> gọi PATCH /api/v1/settings thật trên Backend
      if (apiMode === 'live' && apiClient.mode === 'live') {
        const persisted = await apiClient.updateSettings({
          modelName,
          computeDevice,
          confidenceThreshold: validThreshold,
          inputImageSize,
          detectionEnabled,
          poseEnabled,
          previewEnabled,
          frameStep: validFrameStep,
          overlays,
        });
        updateSettings({
          ...persisted,
          apiMode,
        });
        pushToast({
          variant: 'success',
          title: 'Đã đồng bộ cài đặt lên Backend',
          description: 'Các tùy chọn mặc định mới sẽ áp dụng cho các phiên tạo sau thời điểm này.',
        });
      } else {
        updateSettings({
          modelName,
          computeDevice,
          confidenceThreshold: validThreshold,
          inputImageSize,
          detectionEnabled,
          poseEnabled,
          previewEnabled,
          frameStep: validFrameStep,
          overlays,
          apiMode,
        });
        pushToast({
          variant: 'success',
          title: 'Đã lưu cấu hình giao diện',
          description:
            apiMode === 'live'
              ? 'Đã chuyển sang Live API Mode (sẽ kết nối Backend cục bộ).'
              : 'Chỉ các tùy chọn UI không nhạy cảm được lưu cục bộ trong LocalStorage.',
        });
      }
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Backend từ chối cấu hình',
        description: err instanceof Error ? err.message : 'Kiểm tra lại tham số mô hình / GPU.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setModelName(DEFAULT_APP_SETTINGS.modelName);
    setComputeDevice(DEFAULT_APP_SETTINGS.computeDevice);
    setThresholdInput(String(DEFAULT_APP_SETTINGS.confidenceThreshold));
    setInputImageSize(DEFAULT_APP_SETTINGS.inputImageSize);
    setDetectionEnabled(DEFAULT_APP_SETTINGS.detectionEnabled);
    setPoseEnabled(DEFAULT_APP_SETTINGS.poseEnabled);
    setPreviewEnabled(DEFAULT_APP_SETTINGS.previewEnabled);
    setFrameStepInput(String(DEFAULT_APP_SETTINGS.frameStep));
    setOverlays(DEFAULT_APP_SETTINGS.overlays);
    setApiMode(DEFAULT_APP_SETTINGS.apiMode);
    setThresholdError('');
    setFrameStepError('');
    updateSettings(DEFAULT_APP_SETTINGS);
    pushToast({
      variant: 'info',
      title: 'Đã khôi phục cài đặt mặc định',
      description: 'Ứng dụng đã quay về cấu hình mặc định (combined, CPU, 640px).',
    });
  };

  const handleCheckBackend = async () => {
    setCheckingHealth(true);
    const result = await checkHealth();
    setCheckingHealth(false);
    if (result) {
      pushToast({
        variant: 'success',
        title: 'Kiểm tra dịch vụ thành công',
        description: `Trạng thái: ${result.status} (${result.service}).`,
      });
    } else {
      pushToast({
        variant: 'error',
        title: 'Backend chưa phản hồi',
        description: 'Hệ thống giữ nguyên chế độ hiện tại, không tự động chuyển sang Mock Mode.',
      });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Cài đặt hệ thống &amp; Giao diện (Settings)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quản lý chủ đề hiển thị, tham số AI mặc định (`GET/PATCH /api/v1/settings`), danh mục mô hình (`GET /api/v1/models`), quyền riêng tư và chế độ API.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            icon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Khôi phục mặc định
          </Button>
          <Button type="submit" size="sm" loading={saving} icon={<Save className="h-3.5 w-3.5" />}>
            Lưu cài đặt
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Giao diện hiển thị (Theme)</CardTitle>
            <CardDescription>
              Chuyển đổi giữa chế độ sáng (Light Mode) và chế độ tối (Dark Mode).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  theme === 'light'
                    ? 'border-blue-500 bg-blue-50/70 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                }`}
              >
                <Sun className="h-5 w-5 text-amber-500" />
                <div>
                  <p className="text-sm font-semibold">Light Mode</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Nền sáng, dễ đọc</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  theme === 'dark'
                    ? 'border-blue-500 bg-blue-50/70 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                }`}
              >
                <Moon className="h-5 w-5 text-blue-400" />
                <div>
                  <p className="text-sm font-semibold">Dark Mode</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Giảm chói ban đêm</p>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            action={
              <Badge variant={apiMode === 'mock' ? 'mock' : 'info'}>
                {apiMode === 'mock' ? 'Mock Mode' : 'Live API Mode'}
              </Badge>
            }
          >
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Kết nối Backend &amp; Chế độ API
            </CardTitle>
            <CardDescription>
              Không tự động chuyển sang Mock Mode khi Backend gặp lỗi; chuyển chế độ luôn do người dùng chủ động chọn.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Chế độ nguồn dữ liệu"
              value={apiMode}
              options={[
                { value: 'live', label: 'Live API Mode (Backend 0.4.0 thật)' },
                { value: 'mock', label: 'Mock Mode (Kiểm thử ngoại tuyến)' },
              ]}
              onChange={(e) => setApiMode(e.target.value as ApiMode)}
            />

            <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <span className="text-slate-500">REST Base URL:</span> {ENV.apiBaseUrl}
              </div>
              <div>
                <span className="text-slate-500">WebSocket URL:</span> {ENV.wsUrl}
              </div>
              {health && (
                <div className="text-emerald-700 dark:text-emerald-400">
                  Health: {health.status} ({health.service})
                </div>
              )}
              {modelsCatalog && (
                <div className="text-slate-700 dark:text-slate-300">
                  Runtime: CPU={modelsCatalog.cpuAvailable ? 'OK' : 'NO'} • GPU=
                  {modelsCatalog.gpuAvailable ? 'CUDA OK' : 'Không khả dụng'}
                </div>
              )}
              {lastHealthError && (
                <div className="text-rose-600 dark:text-rose-400">Lỗi: {lastHealthError}</div>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              loading={checkingHealth}
              onClick={() => void handleCheckBackend()}
              icon={<Wifi className="h-3.5 w-3.5" />}
            >
              Kiểm tra kết nối (/health)
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tham số mô hình &amp; Suy luận (Backend 0.4.0)</CardTitle>
            <CardDescription>
              Các tham số mặc định sẽ chốt thành snapshot khi tạo phiên mới (không thay đổi giữa chừng khi phiên đang chạy).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Model selection"
              value={modelName}
              options={[
                { value: 'combined', label: 'combined — YOLO26n + MediaPipe Pose Lite' },
                { value: 'yolo26n', label: 'yolo26n — Chỉ phát hiện vật thể' },
                { value: 'pose-lite', label: 'pose-lite — Chỉ ước lượng tư thế (CPU)' },
              ]}
              onChange={(e) => {
                const next = e.target.value as AiModelOption;
                setModelName(next);
                setDetectionEnabled(next !== 'pose-lite');
                setPoseEnabled(next !== 'yolo26n');
              }}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Thiết bị xử lý (CPU / GPU)"
                value={computeDevice}
                options={[
                  { value: 'cpu', label: 'CPU (Mặc định)' },
                  {
                    value: 'gpu',
                    label: modelsCatalog?.gpuAvailable
                      ? 'GPU (CUDA khả dụng — Pose vẫn chạy CPU)'
                      : 'GPU (Chờ CUDA runtime)',
                  },
                ]}
                onChange={(e) => setComputeDevice(e.target.value as ComputeDevice)}
              />
              <Select
                label="Input image size"
                value={String(inputImageSize)}
                options={[
                  { value: '320', label: '320 × 320 px (Nhanh)' },
                  { value: '416', label: '416 × 416 px' },
                  { value: '640', label: '640 × 640 px (Mặc định)' },
                  { value: '1280', label: '1280 × 1280 px' },
                ]}
                onChange={(e) => setInputImageSize(Number(e.target.value) as InputImageSize)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Confidence threshold (0.10 – 0.95)"
                type="number"
                step="0.05"
                min="0.10"
                max="0.95"
                value={thresholdInput}
                onChange={(e) => {
                  setThresholdInput(e.target.value);
                  validateThreshold(e.target.value);
                }}
                error={thresholdError}
              />
              <Input
                label="Frame step (1 – 120)"
                type="number"
                min="1"
                max="120"
                value={frameStepInput}
                onChange={(e) => {
                  setFrameStepInput(e.target.value);
                  validateFrameStep(e.target.value);
                }}
                error={frameStepError}
              />
            </div>

            <div className="space-y-1 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Switch
                label="Bật phát hiện vật thể (detectionEnabled)"
                checked={detectionEnabled}
                onChange={setDetectionEnabled}
              />
              <Switch
                label="Bật ước lượng tư thế (poseEnabled)"
                checked={poseEnabled}
                onChange={setPoseEnabled}
              />
              <Switch
                label="Bật xem trước ảnh AI mặc định (previewEnabled)"
                description="Mặc định false để tiết kiệm băng thông RAM/JPEG; có thể bật cho từng phiên."
                checked={previewEnabled}
                onChange={setPreviewEnabled}
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Tùy chọn Overlay chốt trước khi start phiên</CardTitle>
              <CardDescription>
                Ở Live Mode, Backend vẽ trực tiếp overlay lên khung hình JPEG/MJPEG; thay đổi cờ này áp dụng cho phiên mới.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              <Switch
                label="Hiển thị Bounding Box"
                checked={overlays.showBoundingBox}
                onChange={(v) => setOverlays((prev) => ({ ...prev, showBoundingBox: v }))}
              />
              <Switch
                label="Hiển thị nhãn lớp & Confidence"
                checked={overlays.showLabelsAndConfidence}
                onChange={(v) =>
                  setOverlays((prev) => ({ ...prev, showLabelsAndConfidence: v }))
                }
              />
              <Switch
                label="Hiển thị Pose Landmark"
                checked={overlays.showPoseLandmark}
                onChange={(v) => setOverlays((prev) => ({ ...prev, showPoseLandmark: v }))}
              />
              <Switch
                label="Hiển thị FPS"
                checked={overlays.showFps}
                onChange={(v) => setOverlays((prev) => ({ ...prev, showFps: v }))}
              />
              <Switch
                label="Hiển thị Latency"
                checked={overlays.showLatency}
                onChange={(v) => setOverlays((prev) => ({ ...prev, showLatency: v }))}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Cấu hình quyền riêng tư (Bắt buộc)
              </CardTitle>
              <CardDescription>
                Các chính sách bảo vệ quyền riêng tư của dự án luôn được duy trì cố định ở cả Frontend lẫn Backend.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                <span>Không lưu video / khung hình / pose landmark vào DB</span>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" /> Đang bật
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                <span>Không gửi video hay dữ liệu cá nhân ra dịch vụ ngoài</span>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" /> Đang bật
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                <span>Không nhận dạng danh tính / cảm xúc / chấm điểm cá nhân</span>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" /> Đang bật
                </Badge>
              </div>
              <p className="pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                LocalStorage chỉ lưu tùy chọn giao diện không nhạy cảm, tuyệt đối không lưu cameraToken, bí mật hay dữ liệu cá nhân.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
