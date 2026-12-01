import { useEffect, useState } from 'react';
import { Download, FileText, Info, Printer, RefreshCw } from 'lucide-react';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { CardSkeleton, EmptyState, ErrorState, MockDataNotice } from '../../components/ui/States';
import { Tooltip } from '../../components/ui/Tooltip';
import { useAppContext } from '../../contexts/AppContext';
import { useToast } from '../../contexts/ToastContext';
import { useAsyncData } from '../../hooks/useAsyncData';
import type { ObservationEventType, ReviewStatus } from '../../types/domain';
import { buildReportCsv, triggerCsvDownload } from '../../utils/csv';
import {
  EVENT_TYPE_LABELS,
  formatConfidence,
  formatIsoDateTime,
  formatMetric,
  formatOffsetMs,
  REVIEW_STATUS_LABELS,
} from '../../utils/format';

export function ReportsPage() {
  const { apiClient, settings } = useAppContext();
  const { pushToast } = useToast();

  const { data: reports, loading, error, refetch } = useAsyncData(
    (signal) => apiClient.listReports({ signal }),
    [apiClient],
  );

  const [selectedSessionId, setSelectedSessionId] = useState<string>('');

  useEffect(() => {
    if (reports && reports.length > 0 && !selectedSessionId) {
      setSelectedSessionId(reports[0].sessionId);
    }
  }, [reports, selectedSessionId]);

  const activeReport =
    reports?.find((r) => r.sessionId === selectedSessionId) ?? reports?.[0] ?? null;

  const handleExportCsv = () => {
    if (!activeReport) return;
    const csv = buildReportCsv(activeReport);
    const filename = `ai-exam-guard-${activeReport.sessionId}-report.csv`;
    triggerCsvDownload(filename, csv);
    pushToast({
      variant: 'success',
      title: 'Đã xuất báo cáo CSV',
      description: `Tệp ${filename} chỉ chứa metadata kỹ thuật được phép.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Báo cáo thực nghiệm (Reports)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tổng hợp thống kê quan sát, hiệu năng, cấu hình mô hình và xuất CSV phục vụ nghiên cứu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refetch}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Làm mới
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!activeReport}
            onClick={handlePrint}
            icon={<Printer className="h-3.5 w-3.5" />}
          >
            In báo cáo
          </Button>
          <Button
            size="sm"
            disabled={!activeReport}
            onClick={handleExportCsv}
            icon={<Download className="h-3.5 w-3.5" />}
          >
            Xuất CSV
          </Button>
          <Tooltip content="Chức năng sinh tệp PDF phía máy chủ thuộc giai đoạn tích hợp Backend (Phase 4). Hiện tại bạn có thể dùng nút 'In báo cáo' -> Lưu thành PDF.">
            <Button
              variant="outline"
              size="sm"
              disabled
              aria-label="Xuất PDF (Chờ tích hợp Backend Phase 4)"
              icon={<FileText className="h-3.5 w-3.5" />}
            >
              Xuất PDF (Chờ Backend)
            </Button>
          </Tooltip>
        </div>
      </div>

      {settings.apiMode === 'mock' && <MockDataNotice compact />}

      {loading && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <CardSkeleton rows={5} />
          </div>
          <div className="lg:col-span-8">
            <CardSkeleton rows={8} />
          </div>
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={refetch} />}

      {!loading && !error && (!reports || reports.length === 0) && (
        <EmptyState
          title="Chưa có báo cáo phiên thử nghiệm nào"
          description="Tạo ít nhất một phiên thử nghiệm để hệ thống tổng hợp báo cáo quan sát và hiệu năng."
        />
      )}

      {!loading && !error && reports && reports.length > 0 && activeReport && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Danh sách phiên để chọn xem báo cáo */}
          <Card className="no-print lg:col-span-4">
            <CardHeader>
              <CardTitle>Danh sách phiên thử nghiệm</CardTitle>
              <CardDescription>Chọn một phiên để xem trước và xuất báo cáo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 p-3">
              {reports.map((rep) => {
                const isSelected = rep.sessionId === activeReport.sessionId;
                return (
                  <button
                    key={rep.sessionId}
                    type="button"
                    onClick={() => setSelectedSessionId(rep.sessionId)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {rep.sessionId}
                      </span>
                      <Badge variant="neutral">{rep.observationSummary.total} sự kiện</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {rep.sessionName}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Model: {rep.modelName} • {rep.computeDevice.toUpperCase()}
                    </p>
                  </button>
                );
              })}

              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Phân biệt trạng thái tính năng:
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  <li>
                    <strong>Đã hoạt động:</strong> Xem trước báo cáo, Xuất CSV cục bộ, In báo cáo (`@media print`).
                  </li>
                  <li>
                    <strong>Chờ Backend (Phase 4):</strong> Xuất PDF từ máy chủ và lưu trữ lịch sử báo cáo vào SQLite.
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Xem trước báo cáo (cũng là nội dung in) */}
          <Card className="lg:col-span-8">
            <CardHeader
              action={
                <Badge variant={activeReport.isMock ? 'mock' : 'info'}>
                  {activeReport.isMock ? 'Báo cáo Mock / Demo' : 'Báo cáo Backend'}
                </Badge>
              }
            >
              <CardTitle>Báo cáo kỹ thuật phiên {activeReport.sessionId}</CardTitle>
              <CardDescription>
                {activeReport.sessionName} • Xuất lúc {formatIsoDateTime(activeReport.generatedAt)}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Khuyến cáo trung lập học thuật */}
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="leading-relaxed">
                  <strong>Phạm vi báo cáo:</strong> Tài liệu này chỉ tổng hợp thống kê quan sát kỹ thuật và hiệu năng mô hình phục vụ nghiên cứu học thuật; tuyệt đối không chứa nhận định hay kết luận sinh viên gian lận.
                </p>
              </div>

              {/* Thông tin mô hình và cấu hình thực nghiệm */}
              <section>
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  1. Cấu hình thực nghiệm & Hiệu năng
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Mô hình</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">{activeReport.modelName}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Thiết bị / Input</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">
                      {activeReport.computeDevice.toUpperCase()} • {activeReport.inputSize}px
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Confidence Threshold</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">
                      {activeReport.confidenceThreshold.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Tổng khung hình</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">
                      {activeReport.totalFrames.toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">FPS trung bình</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">
                      {formatMetric(activeReport.avgFps, 'FPS')}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Latency trung bình</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">
                      {formatMetric(activeReport.avgLatencyMs, 'ms')}
                    </p>
                  </div>
                </div>
              </section>

              {/* Thống kê dữ liệu quan sát */}
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    2. Phân bố theo loại quan sát
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {(Object.keys(EVENT_TYPE_LABELS) as ObservationEventType[]).map((type) => (
                      <li key={type} className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-300">
                          {EVENT_TYPE_LABELS[type]}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {activeReport.observationSummary.byType[type]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    3. Trạng thái xem xét của con người
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {(Object.keys(REVIEW_STATUS_LABELS) as ReviewStatus[]).map((st) => (
                      <li key={st} className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-300">
                          {REVIEW_STATUS_LABELS[st]}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {activeReport.observationSummary.byReviewStatus[st]}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Ghi chú nghiên cứu */}
              <section>
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  4. Ghi chú nghiên cứu
                </h3>
                <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                  {activeReport.researchNotes || 'Chưa có ghi chú cho phiên thử nghiệm này.'}
                </p>
              </section>

              {/* Bảng sự kiện chi tiết trong báo cáo */}
              <section>
                <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  5. Danh mục sự kiện quan sát ({activeReport.events.length})
                </h3>
                {activeReport.events.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Không có sự kiện quan sát nào được ghi nhận trong phiên này.
                  </p>
                ) : (
                  <TableContainer className="rounded-lg border border-slate-200 dark:border-slate-800">
                    <TableHead>
                      <tr>
                        <TableHeaderCell>ID</TableHeaderCell>
                        <TableHeaderCell>Loại quan sát</TableHeaderCell>
                        <TableHeaderCell>Mốc video</TableHeaderCell>
                        <TableHeaderCell>Confidence</TableHeaderCell>
                        <TableHeaderCell>Xem xét</TableHeaderCell>
                      </tr>
                    </TableHead>
                    <TableBody>
                      {activeReport.events.map((ev) => (
                        <TableRow key={ev.eventId}>
                          <TableCell className="font-mono text-xs">{ev.eventId}</TableCell>
                          <TableCell className="text-xs">
                            {EVENT_TYPE_LABELS[ev.eventType]}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {formatOffsetMs(ev.startOffsetMs)}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {formatConfidence(ev.confidence)}
                          </TableCell>
                          <TableCell>
                            <ReviewStatusBadge status={ev.reviewStatus} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </TableContainer>
                )}
              </section>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
