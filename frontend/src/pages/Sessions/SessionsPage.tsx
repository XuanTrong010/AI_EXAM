import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Eye,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  StopCircle,
} from 'lucide-react';
import { SessionStatusBadge } from '../../components/dashboard/StatusBadges';
import {
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../../components/tables/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Input, Select, Switch, Textarea } from '../../components/ui/FormControls';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState, ErrorState, MockDataNotice, TableSkeleton } from '../../components/ui/States';
import { useAppContext } from '../../contexts/AppContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsyncData } from '../../hooks/useAsyncData';
import type {
  AiModelOption,
  ComputeDevice,
  Session,
  SessionStatus,
  SourceType,
} from '../../types/domain';
import {
  formatBytes,
  formatIsoDateTime,
  formatMetric,
  isActiveSessionStatus,
} from '../../utils/format';

const MODEL_OPTIONS: Array<{ value: AiModelOption; label: string }> = [
  { value: 'combined', label: 'Combined (YOLO26n + MediaPipe Pose)' },
  { value: 'yolo26n', label: 'YOLO26n (Phát hiện vật thể)' },
  { value: 'pose-lite', label: 'MediaPipe Pose Lite (Ước lượng tư thế CPU)' },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'created', label: 'Mới tạo (created)' },
  { value: 'starting', label: 'Đang khởi động (starting)' },
  { value: 'running', label: 'Đang chạy (running)' },
  { value: 'stopping', label: 'Đang dừng (stopping)' },
  { value: 'completed', label: 'Đã hoàn thành (completed)' },
  { value: 'failed', label: 'Lỗi / Thất bại (failed)' },
];

export function SessionsPage() {
  const { apiClient, settings, modelsCatalog } = useAppContext();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<SessionStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const { data, loading, error, refetch } = useAsyncData(
    (signal) =>
      apiClient.listSessions(
        { search, status: statusFilter, page, pageSize },
        { signal },
      ),
    [apiClient, search, statusFilter, page],
  );

  const sourcesQuery = useAsyncData((signal) => apiClient.listSources({ signal }), [apiClient]);
  const camerasQuery = useAsyncData((signal) => apiClient.listCameras({ signal }), [apiClient]);

  // Modal tạo phiên
  const [createOpen, setCreateOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formSourceType, setFormSourceType] = useState<SourceType>('video');
  const [formSource, setFormSource] = useState('');
  const [formModel, setFormModel] = useState<AiModelOption>(settings.modelName);
  const [formDevice, setFormDevice] = useState<ComputeDevice>(settings.computeDevice);
  const [formPreviewEnabled, setFormPreviewEnabled] = useState<boolean>(true);
  const [formNotes, setFormNotes] = useState('');
  const [formConsent, setFormConsent] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Modal chi tiết & chỉnh sửa
  const [detailSession, setDetailSession] = useState<Session | null>(null);
  const [editSession, setEditSession] = useState<Session | null>(null);
  const [editName, setEditName] = useState('');
  const [editModel, setEditModel] = useState<AiModelOption>('combined');
  const [editNotes, setEditNotes] = useState('');
  const [editError, setEditError] = useState('');

  const availableFiles = useMemo(() => sourcesQuery.data ?? [], [sourcesQuery.data]);
  const availableCameras = useMemo(
    () => camerasQuery.data?.devices ?? [],
    [camerasQuery.data],
  );

  // Tự động chọn nguồn hợp lệ đầu tiên nếu người dùng mở modal trước khi listSources/listCameras tải xong
  useEffect(() => {
    if (!createOpen || formSource) return;
    if (formSourceType === 'webcam' && availableCameras.length > 0) {
      setFormSource(availableCameras[0].sourceId);
    } else if (formSourceType !== 'webcam') {
      const match = availableFiles.find((f) => f.sourceType === formSourceType);
      if (match) {
        setFormSource(match.sourceId);
      }
    }
  }, [createOpen, formSource, formSourceType, availableFiles, availableCameras]);

  const resetCreateForm = () => {
    const firstFile = availableFiles[0];
    setFormName('');
    setFormSourceType(firstFile ? firstFile.sourceType : 'video');
    setFormSource(firstFile ? firstFile.sourceId : '');
    setFormModel(settings.modelName);
    setFormDevice(settings.computeDevice);
    setFormPreviewEnabled(true);
    setFormNotes('');
    setFormConsent(false);
    setFormErrors({});
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (formName.trim().length < 3) {
      errs.name = 'Tên phiên phải có ít nhất 3 ký tự.';
    }
    if (!formSource.trim()) {
      errs.source = 'Vui lòng chọn một nguồn hợp lệ từ danh sách máy chủ.';
    } else if (formSource.includes('..')) {
      errs.source = 'Không chấp nhận đường dẫn chứa ký tự duyệt thư mục (..).';
    }
    if (!formConsent) {
      errs.consent = 'Bắt buộc xác nhận nguồn video là dữ liệu mô phỏng hoặc đã có sự đồng ý.';
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiClient.createSession({
        name: formName,
        videoSource: formSource,
        sourceType: formSourceType,
        modelName: formModel,
        computeDevice: formDevice,
        notes: formNotes,
        consentConfirmed: formConsent,
        config: {
          ...settings,
          modelName: formModel,
          computeDevice: formDevice,
          detectionEnabled: formModel !== 'pose-lite',
          poseEnabled: formModel !== 'yolo26n',
          previewEnabled: formPreviewEnabled,
          overlays: { ...settings.overlays },
          privacy: { ...settings.privacy },
        },
      });
      pushToast({
        variant: 'success',
        title: 'Đã tạo phiên thử nghiệm',
        description: `Phiên ${created.sessionId.slice(0, 12)} ở trạng thái ${created.status}. Nhấn Bắt đầu để chạy AI.`,
      });
      setCreateOpen(false);
      resetCreateForm();
      setPage(1);
      refetch();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể tạo phiên thử nghiệm',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (session: Session) => {
    setEditSession(session);
    setEditName(session.name);
    setEditModel(
      (MODEL_OPTIONS.some((m) => m.value === session.modelName)
        ? session.modelName
        : 'combined') as AiModelOption,
    );
    setEditNotes(session.notes);
    setEditError('');
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editSession) return;
    if (editName.trim().length < 3) {
      setEditError('Tên phiên phải có ít nhất 3 ký tự.');
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.updateSession(editSession.sessionId, {
        name: editName,
        notes: editNotes,
        ...(editSession.status === 'created' ? { modelName: editModel } : {}),
      });
      pushToast({
        variant: 'success',
        title: 'Đã cập nhật phiên thử nghiệm',
        description: `Thông tin phiên ${editSession.sessionId.slice(0, 12)} đã được lưu.`,
      });
      setEditSession(null);
      refetch();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể cập nhật phiên',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartSession = async (session: Session) => {
    try {
      if (session.sourceType === 'webcam') {
        const cam = availableCameras.find((c) => c.sourceId === session.videoSource);
        if (!cam) {
          pushToast({
            variant: 'error',
            title: 'Thiếu cameraToken hiện tại',
            description: 'Hãy mở phiên camera trực tiếp trong trang Giám sát trực tiếp để xác nhận kích hoạt camera.',
          });
          return;
        }
        await apiClient.startSession(session.sessionId, {
          activateWebcam: true,
          cameraToken: cam.deviceToken,
        });
      } else {
        await apiClient.startSession(session.sessionId, { activateWebcam: false });
      }
      pushToast({
        variant: 'success',
        title: 'Đã gửi lệnh bắt đầu phiên AI',
        description: `Phiên ${session.sessionId.slice(0, 12)} đã được đưa vào hàng đợi xử lý.`,
      });
      refetch();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể bắt đầu phiên',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    }
  };

  const handleStopSession = async (session: Session) => {
    try {
      const res = await apiClient.stopSession(session.sessionId);
      pushToast({
        variant: 'info',
        title: 'Đã gửi yêu cầu dừng phiên',
        description: `Phiên ${session.sessionId.slice(0, 12)} → ${res.status}.`,
      });
      refetch();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể dừng phiên',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    }
  };

  const sourceSelectOptions =
    formSourceType === 'webcam'
      ? availableCameras.length === 0
        ? [{ value: '', label: 'Không tìm thấy camera DirectShow trên máy chủ' }]
        : availableCameras.map((c) => ({
            value: c.sourceId,
            label: `[#${c.index}] ${c.name} (${c.captureStatus})`,
          }))
      : availableFiles.filter((f) => f.sourceType === formSourceType).length === 0
        ? [{ value: '', label: `Không có tệp loại ${formSourceType} trong AEG_SOURCE_ROOT` }]
        : availableFiles
            .filter((f) => f.sourceType === formSourceType)
            .map((f) => ({
              value: f.sourceId,
              label: `${f.sourceId} (${formatBytes(f.bytes)})`,
            }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Quản lý phiên thử nghiệm (Sessions)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tạo phiên (không tự mở nguồn), bắt đầu, theo dõi, cập nhật và dừng phiên phân tích cục bộ.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refetch}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Làm mới
          </Button>
          <Button
            size="sm"
            onClick={() => {
              resetCreateForm();
              setCreateOpen(true);
            }}
            icon={<Plus className="h-3.5 w-3.5" />}
          >
            Tạo phiên thử nghiệm
          </Button>
        </div>
      </div>

      {apiClient.mode === 'mock' && <MockDataNotice compact />}

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative flex-1">
              <Input
                label="Tìm kiếm phiên"
                placeholder="Tìm theo Session ID, tên phiên, nguồn video hoặc ghi chú..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
              <Search
                className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </div>
            <div className="w-full sm:w-60">
              <Select
                label="Lọc trạng thái"
                value={statusFilter}
                options={STATUS_FILTER_OPTIONS}
                onChange={(e) => {
                  setStatusFilter(e.target.value as SessionStatus | 'all');
                  setPage(1);
                }}
              />
            </div>
          </div>
        </CardHeader>

        {loading && <TableSkeleton rows={5} />}

        {!loading && error && (
          <CardContent>
            <ErrorState message={error} onRetry={refetch} />
          </CardContent>
        )}

        {!loading && !error && data && (
          <>
            {data.items.length === 0 ? (
              <CardContent>
                <EmptyState
                  title="Không tìm thấy phiên phù hợp"
                  description="Thay đổi từ khóa tìm kiếm, bộ lọc trạng thái hoặc tạo một phiên thử nghiệm mới."
                  action={
                    <Button
                      size="sm"
                      onClick={() => {
                        setSearch('');
                        setStatusFilter('all');
                        setPage(1);
                      }}
                    >
                      Đặt lại bộ lọc
                    </Button>
                  }
                />
              </CardContent>
            ) : (
              <>
                <TableContainer>
                  <TableHead>
                    <tr>
                      <TableHeaderCell>Session ID</TableHeaderCell>
                      <TableHeaderCell>Tên phiên &amp; Nguồn</TableHeaderCell>
                      <TableHeaderCell>Mô hình</TableHeaderCell>
                      <TableHeaderCell>Trạng thái</TableHeaderCell>
                      <TableHeaderCell>Bắt đầu</TableHeaderCell>
                      <TableHeaderCell>Kết thúc</TableHeaderCell>
                      <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
                    </tr>
                  </TableHead>
                  <TableBody>
                    {data.items.map((session) => (
                      <TableRow key={session.sessionId}>
                        <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {session.sessionId.slice(0, 12)}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {session.name}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {session.videoSource} ({session.sourceType})
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="neutral">{session.modelName}</Badge>
                        </TableCell>
                        <TableCell>
                          <SessionStatusBadge status={session.status} />
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap">
                          {formatIsoDateTime(session.startedAt)}
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap">
                          {formatIsoDateTime(session.endedAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            {session.status === 'created' && (
                              <Button
                                variant="outline"
                                size="sm"
                                aria-label={`Bắt đầu phiên ${session.sessionId}`}
                                onClick={() => void handleStartSession(session)}
                                icon={<Play className="h-3.5 w-3.5 text-emerald-600" />}
                              >
                                Bắt đầu
                              </Button>
                            )}
                            {isActiveSessionStatus(session.status) && (
                              <Button
                                variant="outline"
                                size="sm"
                                aria-label={`Dừng phiên ${session.sessionId}`}
                                onClick={() => void handleStopSession(session)}
                                icon={<StopCircle className="h-3.5 w-3.5 text-rose-600" />}
                              >
                                Dừng
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Xem chi tiết ${session.sessionId}`}
                              onClick={() => setDetailSession(session)}
                              icon={<Eye className="h-3.5 w-3.5" />}
                            >
                              Chi tiết
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Chỉnh sửa ${session.sessionId}`}
                              onClick={() => openEditModal(session)}
                              icon={<Pencil className="h-3.5 w-3.5" />}
                            >
                              Sửa
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </TableContainer>

                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  totalItems={data.total}
                  pageSize={data.pageSize}
                  onPageChange={setPage}
                />
              </>
            )}
          </>
        )}
      </Card>

      {/* Modal tạo phiên thử nghiệm */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tạo phiên thử nghiệm mới"
        description="Tạo bản ghi phiên (trạng thái created), không tự động mở camera hay chạy AI cho đến khi nhấn Bắt đầu."
      >
        <form id="create-session-form" onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Tên phiên thử nghiệm *"
            placeholder="Ví dụ: Diễn tập góc chính diện — Kịch bản CGI"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            error={formErrors.name}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Loại nguồn"
              value={formSourceType}
              options={[
                { value: 'video', label: 'Video mẫu trên máy chủ' },
                { value: 'image', label: 'Ảnh diễn tập trên máy chủ' },
                { value: 'webcam', label: 'Camera DirectShow (Webcam/USB/Mobile)' },
              ]}
              onChange={(e) => {
                const nextType = e.target.value as SourceType;
                setFormSourceType(nextType);
                if (nextType === 'webcam') {
                  setFormSource(availableCameras[0]?.sourceId ?? '');
                } else {
                  setFormSource(
                    availableFiles.find((f) => f.sourceType === nextType)?.sourceId ?? '',
                  );
                }
              }}
            />
            <Select
              label="Nguồn từ allowlist máy chủ *"
              value={formSource}
              options={sourceSelectOptions}
              onChange={(e) => setFormSource(e.target.value)}
              error={formErrors.source}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Mô hình sử dụng"
              value={formModel}
              options={MODEL_OPTIONS}
              onChange={(e) => setFormModel(e.target.value as AiModelOption)}
            />
            <Select
              label="Thiết bị xử lý"
              value={formDevice}
              options={[
                { value: 'cpu', label: 'CPU (Mặc định ổn định)' },
                {
                  value: 'gpu',
                  label: modelsCatalog?.gpuAvailable
                    ? 'GPU (CUDA khả dụng — Pose vẫn chạy CPU)'
                    : 'GPU (Chưa khả dụng trên runtime hiện tại)',
                },
              ]}
              onChange={(e) => setFormDevice(e.target.value as ComputeDevice)}
            />
          </div>
          <Switch
            label="Bật xem trước hình ảnh AI (previewEnabled)"
            description="Cần chốt trước khi start để xem khung hình JPEG/MJPEG trên Live Monitoring."
            checked={formPreviewEnabled}
            onChange={setFormPreviewEnabled}
          />
          <Textarea
            label="Ghi chú nghiên cứu"
            rows={3}
            placeholder="Điều kiện ánh sáng, góc máy, kịch bản diễn tập..."
            value={formNotes}
            onChange={(e) => setFormNotes(e.target.value)}
          />
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={formConsent}
                onChange={(e) => setFormConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
              />
              <span>
                Tôi xác nhận nguồn video là dữ liệu mô phỏng hoặc đã có sự đồng ý rõ ràng; không dùng để nhận dạng danh tính hay chấm điểm gian lận cá nhân.
              </span>
            </label>
            {formErrors.consent && (
              <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {formErrors.consent}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={submitting}>
              Khởi tạo phiên
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal xem chi tiết phiên */}
      <Modal
        open={Boolean(detailSession)}
        onClose={() => setDetailSession(null)}
        title={`Chi tiết phiên ${detailSession?.sessionId.slice(0, 12) ?? ''}`}
        description="Thông tin metadata kỹ thuật của phiên thử nghiệm."
        footer={
          <Button variant="outline" onClick={() => setDetailSession(null)}>
            Đóng
          </Button>
        }
      >
        {detailSession && (
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Session ID đầy đủ</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                {detailSession.sessionId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Tên phiên</dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {detailSession.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Trạng thái</dt>
              <dd className="mt-1 flex items-center gap-2">
                <SessionStatusBadge status={detailSession.status} />
                {detailSession.stopReason && (
                  <span className="font-mono text-[11px] text-slate-500">
                    ({detailSession.stopReason})
                  </span>
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Nguồn đầu vào</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                {detailSession.videoSource} ({detailSession.sourceType})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Mô hình &amp; Thiết bị</dt>
              <dd className="mt-0.5 text-xs">
                {detailSession.modelName} ({String(detailSession.computeDevice).toUpperCase()}) •
                Preview: {detailSession.config?.previewEnabled ? 'Bật' : 'Tắt'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Hiệu năng trung bình</dt>
              <dd className="mt-0.5 text-xs">
                {formatMetric(detailSession.avgFps, 'FPS')} •{' '}
                {formatMetric(detailSession.avgLatencyMs, 'ms')}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Bắt đầu</dt>
              <dd className="mt-0.5 text-xs">{formatIsoDateTime(detailSession.startedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Kết thúc</dt>
              <dd className="mt-0.5 text-xs">{formatIsoDateTime(detailSession.endedAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Ghi chú nghiên cứu</dt>
              <dd className="mt-1 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                {detailSession.notes || 'Chưa có ghi chú.'}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Modal chỉnh sửa phiên */}
      <Modal
        open={Boolean(editSession)}
        onClose={() => setEditSession(null)}
        title={`Chỉnh sửa phiên ${editSession?.sessionId.slice(0, 12) ?? ''}`}
        description="Cập nhật tên phiên và ghi chú nghiên cứu (cấu hình mô hình chỉ thay đổi trước khi start)."
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input
            label="Tên phiên *"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            error={editError}
          />
          {editSession?.status === 'created' && (
            <Select
              label="Mô hình sử dụng"
              value={editModel}
              options={MODEL_OPTIONS}
              onChange={(e) => setEditModel(e.target.value as AiModelOption)}
            />
          )}
          <Textarea
            label="Ghi chú nghiên cứu"
            rows={3}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditSession(null)}>
              Hủy
            </Button>
            <Button type="submit" loading={submitting}>
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
