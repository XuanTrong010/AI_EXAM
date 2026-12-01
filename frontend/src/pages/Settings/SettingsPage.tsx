import { useState, type FormEvent } from 'react';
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
  const { settings, updateSettings, checkHealth, health, lastHealthError } = useAppContext();
  const { pushToast } = useToast();

  const [modelName, setModelName] = useState<AiModelOption>(settings.modelName);
  const [computeDevice, setComputeDevice] = useState<ComputeDevice>(settings.computeDevice);
  const [thresholdInput, setThresholdInput] = useState<string>(
    String(settings.confidenceThreshold),
  );
  const [inputImageSize, setInputImageSize] = useState<InputImageSize>(settings.inputImageSize);
  const [overlays, setOverlays] = useState(settings.overlays);
  const [apiMode, setApiMode] = useState<ApiMode>(settings.apiMode);

  const [thresholdError, setThresholdError] = useState<string>('');
  const [checkingHealth, setCheckingHealth] = useState(false);

  const validateThreshold = (value: string): number | null => {
    const num = Number(value);
    if (Number.isNaN(num) || num < 0.1 || num > 0.95) {
      setThresholdError('Confidence threshold phải nằm trong khoảng 0.10 đến 0.95.');
      return null;
    }
    setThresholdError('');
    return Number(num.toFixed(2));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const validThreshold = validateThreshold(thresholdInput);
    if (validThreshold === null) return;

    updateSettings({
      modelName,
      computeDevice,
      confidenceThreshold: validThreshold,
      inputImageSize,
      overlays,
      apiMode,
    });

    pushToast({
      variant: 'success',
      title: 'Đã lưu cấu hình giao diện',
      description: 'Chỉ các tùy chọn UI không nhạy cảm được lưu cục bộ trong LocalStorage.',
    });
  };

  const handleReset = () => {
    setModelName(DEFAULT_APP_SETTINGS.modelName);
    setComputeDevice(DEFAULT_APP_SETTINGS.computeDevice);
    setThresholdInput(String(DEFAULT_APP_SETTINGS.confidenceThreshold));
    setInputImageSize(DEFAULT_APP_SETTINGS.inputImageSize);
    setOverlays(DEFAULT_APP_SETTINGS.overlays);
    setApiMode('mock');
    setThresholdError('');
    updateSettings(DEFAULT_APP_SETTINGS);
    pushToast({
      variant: 'info',
      title: 'Đã khôi phục cài đặt mặc định',
      description: 'Ứng dụng đã quay về cấu hình mặc định (Mock Mode, CPU, 640px).',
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
        description: 'Giữ Mock Mode cho tới khi Backend cục bộ sẵn sàng ở Phase 4.',
      });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Cài đặt hệ thống & Giao diện (Settings)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quản lý chủ đề hiển thị, tham số mô hình dự kiến, lớp phủ video, quyền riêng tư và chế độ API.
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
          <Button type="submit" size="sm" icon={<Save className="h-3.5 w-3.5" />}>
            Lưu cài đặt
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Giao diện Sáng / Tối */}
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

        {/* Chế độ Mock Mode & Live API Mode */}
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
              Kết nối Backend & Chế độ API
            </CardTitle>
            <CardDescription>
              Không tự động chuyển sang Live Mode khi Backend hoàn chỉnh chưa sẵn sàng.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Chế độ nguồn dữ liệu"
              value={apiMode}
              options={[
                { value: 'mock', label: 'Mock Mode (Khuyến nghị cho Phase 3)' },
                { value: 'live', label: 'Live API Mode (Yêu cầu Backend cục bộ)' },
              ]}
              onChange={(e) => setApiMode(e.target.value as ApiMode)}
              helperText="Chuyển sang Live Mode cần Backend cung cấp các endpoint trong API_CONTRACT."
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

        {/* Cấu hình mô hình và tham số suy luận */}
        <Card>
          <CardHeader>
            <CardTitle>Tham số mô hình & Suy luận</CardTitle>
            <CardDescription>
              Tham số sẽ áp dụng trực tiếp cho bộ lọc Overlay và gửi kèm khi kết nối Backend thật.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Model selection"
              value={modelName}
              options={[
                { value: 'yolov8n-sim-demo', label: 'YOLOv8n (Nhẹ — ưu tiên tốc độ CPU)' },
                { value: 'yolov8s-sim-demo', label: 'YOLOv8s (Cân bằng độ chính xác/tốc độ)' },
                { value: 'yolov8n-pose-sim-demo', label: 'YOLOv8n + MediaPipe Pose (Diễn tập)' },
              ]}
              onChange={(e) => setModelName(e.target.value as AiModelOption)}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Thiết bị xử lý (CPU / GPU)"
                value={computeDevice}
                options={[
                  { value: 'cpu', label: 'CPU (Mặc định Phase 1)' },
                  { value: 'gpu', label: 'GPU (Chỉ dùng sau khi kiểm chứng CUDA)' },
                ]}
                onChange={(e) => setComputeDevice(e.target.value as ComputeDevice)}
              />
              <Select
                label="Input image size"
                value={String(inputImageSize)}
                options={[
                  { value: '320', label: '320 × 320 px' },
                  { value: '416', label: '416 × 416 px' },
                  { value: '640', label: '640 × 640 px (Mặc định)' },
                  { value: '1280', label: '1280 × 1280 px' },
                ]}
                onChange={(e) => setInputImageSize(Number(e.target.value) as InputImageSize)}
              />
            </div>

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
              helperText="Ngưỡng lọc hiển thị Bounding Box trên Live Monitoring."
            />
          </CardContent>
        </Card>

        {/* Tùy chọn lớp hiển thị & Quyền riêng tư */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Tùy chọn hiển thị Overlay</CardTitle>
              <CardDescription>Cấu hình mặc định cho trang Live Monitoring.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              <Switch
                label="Hiển thị Bounding Box"
                checked={overlays.showBoundingBox}
                onChange={(v) => setOverlays((prev) => ({ ...prev, showBoundingBox: v }))}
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
                Các chính sách bảo vệ quyền riêng tư của dự án luôn được duy trì cố định.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                <span>Không lưu video mặc định</span>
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
                LocalStorage chỉ lưu tùy chọn giao diện (theme, bộ lọc overlay, tham số UI), tuyệt đối không lưu token bí mật, video hay thông tin cá nhân.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
