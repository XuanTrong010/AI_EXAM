import { useState, type FormEvent } from 'react';
import { Eye, RefreshCw, Search } from 'lucide-react';
import { ReviewStatusBadge } from '../../components/dashboard/StatusBadges';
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
import { Input, Select, Textarea } from '../../components/ui/FormControls';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState, ErrorState, MockDataNotice, TableSkeleton } from '../../components/ui/States';
import { useAppContext } from '../../contexts/AppContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsyncData } from '../../hooks/useAsyncData';
import type { ObservationEvent, ReviewStatus } from '../../types/domain';
import {
  EVENT_TYPE_LABELS,
  formatConfidence,
  formatIsoDateTime,
  formatOffsetMs,
  getEventTypeLabel,
  REVIEW_STATUS_LABELS,
} from '../../utils/format';

const EVENT_TYPE_OPTIONS = [
  { value: 'all', label: 'Tất cả loại quan sát' },
  ...Object.keys(EVENT_TYPE_LABELS).map((key) => ({
    value: key,
    label: EVENT_TYPE_LABELS[key],
  })),
];

const REVIEW_STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả trạng thái xem xét' },
  ...(Object.keys(REVIEW_STATUS_LABELS) as ReviewStatus[]).map((key) => ({
    value: key,
    label: REVIEW_STATUS_LABELS[key],
  })),
];

const MODAL_REVIEW_OPTIONS = (Object.keys(REVIEW_STATUS_LABELS) as ReviewStatus[]).map((key) => ({
  value: key,
  label: REVIEW_STATUS_LABELS[key],
}));

export function EventsPage() {
  const { apiClient } = useAppContext();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [eventType, setEventType] = useState<string>('all');
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus | 'all'>('all');
  const [sessionId, setSessionId] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const sessionsQuery = useAsyncData(
    (signal) => apiClient.listSessions({ page: 1, pageSize: 50 }, { signal }),
    [apiClient],
  );

  const { data, loading, error, refetch } = useAsyncData(
    (signal) =>
      apiClient.listEvents(
        { search, eventType, reviewStatus, sessionId, page, pageSize },
        { signal },
      ),
    [apiClient, search, eventType, reviewStatus, sessionId, page],
  );

  const [selectedEvent, setSelectedEvent] = useState<ObservationEvent | null>(null);
  const [modalStatus, setModalStatus] = useState<ReviewStatus>('unreviewed');
  const [modalNote, setModalNote] = useState('');
  const [saving, setSaving] = useState(false);

  const openDetailModal = (ev: ObservationEvent) => {
    setSelectedEvent(ev);
    setModalStatus(ev.reviewStatus);
    setModalNote(ev.reviewerNote);
  };

  const handleSaveReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setSaving(true);
    try {
      await apiClient.updateEventReview(selectedEvent.eventId, {
        reviewStatus: modalStatus,
        reviewerNote: modalNote,
      });
      pushToast({
        variant: 'success',
        title: 'Đã lưu trạng thái xem xét',
        description: `Sự kiện ${selectedEvent.eventId.slice(0, 12)} → ${REVIEW_STATUS_LABELS[modalStatus]}.`,
      });
      setSelectedEvent(null);
      refetch();
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể cập nhật trạng thái xem xét',
        description: err instanceof Error ? err.message : 'Lỗi không xác định.',
      });
    } finally {
      setSaving(false);
    }
  };

  const sessionOptions = [
    { value: 'all', label: 'Tất cả phiên thử nghiệm' },
    ...(sessionsQuery.data?.items ?? []).map((s) => ({
      value: s.sessionId,
      label: `${s.sessionId.slice(0, 10)} — ${s.name.slice(0, 32)}`,
    })),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Lịch sử sự kiện quan sát (Event History)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Danh sách mốc quan sát kỹ thuật phục vụ con người kiểm tra lại; không tự động gắn nhãn gian lận.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refetch}
          icon={<RefreshCw className="h-3.5 w-3.5" />}
        >
          Làm mới
        </Button>
      </div>

      {apiClient.mode === 'mock' && <MockDataNotice compact />}

      <Card>
        <CardHeader>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Input
                label="Tìm kiếm sự kiện"
                placeholder="Event ID, loại quan sát, ghi chú..."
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
            <Select
              label="Loại sự kiện quan sát"
              value={eventType}
              options={EVENT_TYPE_OPTIONS}
              onChange={(e) => {
                setEventType(e.target.value);
                setPage(1);
              }}
            />
            <Select
              label="Trạng thái xem xét"
              value={reviewStatus}
              options={REVIEW_STATUS_OPTIONS}
              onChange={(e) => {
                setReviewStatus(e.target.value as ReviewStatus | 'all');
                setPage(1);
              }}
            />
            <Select
              label="Phiên thử nghiệm"
              value={sessionId}
              options={sessionOptions}
              onChange={(e) => {
                setSessionId(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardHeader>

        {loading && <TableSkeleton rows={6} />}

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
                  title="Chưa có sự kiện quan sát nào khớp bộ lọc"
                  description="Chạy một phiên AI hoặc mở rộng điều kiện tìm kiếm / bộ lọc để xem lịch sử sự kiện."
                  action={
                    <Button
                      size="sm"
                      onClick={() => {
                        setSearch('');
                        setEventType('all');
                        setReviewStatus('all');
                        setSessionId('all');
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
                      <TableHeaderCell>Sự kiện</TableHeaderCell>
                      <TableHeaderCell>Mốc thời gian</TableHeaderCell>
                      <TableHeaderCell>Session ID</TableHeaderCell>
                      <TableHeaderCell>Thông tin vật thể / Cảnh</TableHeaderCell>
                      <TableHeaderCell>Trạng thái xem xét</TableHeaderCell>
                      <TableHeaderCell>Ghi chú thủ công</TableHeaderCell>
                      <TableHeaderCell className="text-right">Chi tiết</TableHeaderCell>
                    </tr>
                  </TableHead>
                  <TableBody>
                    {data.items.map((ev) => (
                      <TableRow key={ev.eventId}>
                        <TableCell>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {getEventTypeLabel(ev.eventType)}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {ev.eventId.slice(0, 12)} • {ev.eventType}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="font-mono text-xs text-slate-800 dark:text-slate-200">
                            {formatOffsetMs(ev.startOffsetMs)} – {formatOffsetMs(ev.endOffsetMs)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatIsoDateTime(ev.occurredAt)}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {ev.sessionId.slice(0, 12)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1">
                            {ev.detectedObjects.length > 0 ? (
                              ev.detectedObjects.map((obj, idx) => (
                                <Badge key={`${ev.eventId}-obj-${idx}`} variant="neutral">
                                  {obj.label} ({formatConfidence(obj.confidence)})
                                </Badge>
                              ))
                            ) : (
                              <Badge variant="neutral">
                                conf {formatConfidence(ev.confidence)}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <ReviewStatusBadge status={ev.reviewStatus} />
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-xs text-slate-600 dark:text-slate-400">
                          {ev.reviewerNote || '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            aria-label={`Xem xét sự kiện ${ev.eventId}`}
                            onClick={() => openDetailModal(ev)}
                            icon={<Eye className="h-3.5 w-3.5" />}
                          >
                            Xem xét
                          </Button>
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

      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={`Xem xét sự kiện ${selectedEvent?.eventId.slice(0, 16) ?? ''}`}
        description="Quyết định đánh giá thuộc về con người. Trạng thái giữ ngữ nghĩa trung lập."
        size="lg"
      >
        {selectedEvent && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Loại quan sát</span>
                <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                  {getEventTypeLabel(selectedEvent.eventType)} ({selectedEvent.eventType})
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Phiên thử nghiệm</span>
                <p className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                  {selectedEvent.sessionId}
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Khoảng thời gian video (offset_ms)</span>
                <p className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                  {formatOffsetMs(selectedEvent.startOffsetMs)} → {formatOffsetMs(selectedEvent.endOffsetMs)} ({selectedEvent.startOffsetMs}ms – {selectedEvent.endOffsetMs}ms)
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Confidence detector &amp; Model</span>
                <p className="mt-0.5 text-slate-800 dark:text-slate-200">
                  {formatConfidence(selectedEvent.confidence)} • {selectedEvent.modelVersion}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 dark:text-slate-400">Danh sách vật thể quan sát</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedEvent.detectedObjects.length === 0 ? (
                    <span className="text-slate-500">
                      {selectedEvent.sceneStatistics
                        ? `Thống kê cảnh: ${JSON.stringify(selectedEvent.sceneStatistics)}`
                        : 'Không lưu hộp bao chi tiết trong bản ghi sự kiện.'}
                    </span>
                  ) : (
                    selectedEvent.detectedObjects.map((obj, idx) => (
                      <Badge key={idx} variant="info">
                        {obj.label} • {formatConfidence(obj.confidence)}
                        {obj.bboxNormalized
                          ? ` • bbox[${obj.bboxNormalized.map((n) => n.toFixed(2)).join(', ')}]`
                          : ''}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </div>

            <Select
              label="Trạng thái xem xét của con người"
              value={modalStatus}
              options={MODAL_REVIEW_OPTIONS}
              onChange={(e) => setModalStatus(e.target.value as ReviewStatus)}
            />

            <Textarea
              label="Ghi chú thủ công của người xem xét"
              rows={3}
              placeholder="Ghi rõ bối cảnh quan sát, lý do xác nhận, bỏ qua hoặc cần kiểm tra thêm..."
              value={modalNote}
              onChange={(e) => setModalNote(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setSelectedEvent(null)}>
                Đóng
              </Button>
              <Button type="submit" loading={saving}>
                Lưu đánh giá xem xét
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
