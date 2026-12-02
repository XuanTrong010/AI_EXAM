import { useEffect, useState } from 'react';
import { BookmarkCheck, Download, FileJson, FileText, Info, Printer, RefreshCw } from 'lucide-react';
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
import type { ReviewStatus } from '../../types/domain';
import { buildReportCsv, triggerCsvDownload } from '../../utils/csv';
import {
  formatConfidence,
  formatIsoDateTime,
  formatMetric,
  formatOffsetMs,
  getEventTypeLabel,
  REVIEW_STATUS_LABELS,
} from '../../utils/format';

export function ReportsPage() {
  const { apiClient } = useAppContext();
  const { pushToast } = useToast();

  const { data: reports, loading, error, refetch } = useAsyncData(
    (signal) => apiClient.listReports({ limit: 50, offset: 0 }, { signal }),
    [apiClient],
  );

  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [snapshotting, setSnapshotting] = useState<boolean>(false);

  useEffect(() => {
    if (reports && reports.length > 0 && !selectedSessionId) {
      setSelectedSessionId(reports[0].sessionId);
    }
  }, [reports, selectedSessionId]);

  const activeReport =
    reports?.find((r) => r.sessionId === selectedSessionId) ?? reports?.[0] ?? null;

  const handleExportCsv = () => {
    if (!activeReport) return;
    if (apiClient.mode === 'live') {
      const url = apiClient.getReportExportUrl(activeReport.sessionId, 'csv');
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `report-${activeReport.sessionId}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      pushToast({
        variant: 'success',
        title: 'Đang tải báo cáo CSV từ Backend',
        description: `GET /api/v1/reports/${activeReport.sessionId.slice(0, 10)}/export?format=csv`,
      });
      return;
    }
    const csv = buildReportCsv(activeReport);
    const filename = `ai-exam-guard-${activeReport.sessionId}-report.csv`;
    triggerCsvDownload(filename, csv);
    pushToast({
      variant: 'success',
      title: 'Đã xuất báo cáo CSV',
      description: `Tệp ${filename} chỉ chứa metadata kỹ thuật được phép.`,
    });
  };

  const handleExportJson = () => {
    if (!activeReport) return;
    if (apiClient.mode === 'live') {
      const url = apiClient.getReportExportUrl(activeReport.sessionId, 'json');
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `report-${activeReport.sessionId}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      pushToast({
        variant: 'success',
        title: 'Đang tải báo cáo JSON từ Backend',
        description: `GET /api/v1/reports/${activeReport.sessionId.slice(0, 10)}/export?format=json`,
      });
      return;
    }
    const blob = new Blob([JSON.stringify(activeReport, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `report-${activeReport.sessionId}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleCreateSnapshot = async () => {
    if (!activeReport) return;
    setSnapshotting(true);
    try {
      const snap = await apiClient.createReportSnapshot(activeReport.sessionId);
      pushToast({
        variant: 'success',
        title: 'Đã chốt snapshot báo cáo',
        description: `Snapshot ID: ${snap.reportId.slice(0, 14)}`,
      });
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Không thể chốt snapshot',
        description: err instanceof Error ? err.message : 'Chỉ chốt snapshot sau khi phiên kết thúc.',
      });
    } finally {
      setSnapshotting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const byTypeEntries = activeReport
    ? Object.entries(activeReport.observationSummary.byType ?? {})
    : [];

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Báo cáo thực nghiệm (Reports)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tổng hợp thống kê quan sát, hiệu năng, cấu hình mô hình, chốt snapshot và xuất CSV/JSON từ Backend.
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
            loading={snapshotting}
            onClick={() => void handleCreateSnapshot()}
            icon={<BookmarkCheck className="h-3.5 w-3.5" />}
          >
            Chốt Snapshot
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
            variant="outline"
            size="sm"
            disabled={!activeReport}
            onClick={handleExportJson}
            icon={<FileJson className="h-3.5 w-3.5" />}
          >
            Xuất JSON
          </Button>
          <Button
            size="sm"
            disabled={!activeReport}
            onClick={handleExportCsv}
            icon={<Download className="h-3.5 w-3.5" />}
          >
            Xuất CSV
          </Button>
          <Tooltip content="Backend 0.4.0 chưa hỗ trợ xuất PDF phía máy chủ. Có thể dùng nút 'In báo cáo' để lưu PDF từ trình duyệt.">
            <Button
              variant="outline"
              size="sm"
              disabled
              aria-label="Xuất PDF (Chờ tích hợp Backend Phase 4)"
              icon={<FileText className="h-3.5 w-3.5" />}
            >
              Xuất PDF (Chưa hỗ trợ)
            </Button>
          </Tooltip>
        </div>
      </div>

      {apiClient.mode === 'mock' && <MockDataNotice compact />}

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
          description="Tạo và chạy ít nhất một phiên thử nghiệm trên Backend để tổng hợp báo cáo quan sát và hiệu năng."
        />
      )}

      {!loading && !error && reports && reports.length > 0 && activeReport && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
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
                        {rep.sessionId.slice(0, 12)}
                      </span>
                      <Badge variant="neutral">{rep.observationSummary.total} sự kiện</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {rep.sessionName}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Model: {rep.modelName} • {String(rep.computeDevice).toUpperCase()}
                    </p>
                  </button>
                );
              })}

              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Trạng thái tính năng xuất báo cáo:
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  <li>
                    <strong>Đã hoạt động:</strong> Xem trước, Chốt Snapshot (phiên đã kết thúc), Xuất CSV/JSON, In báo cáo.
                  </li>
                  <li>
                    <strong>Chưa hỗ trợ ở Backend 0.4.0:</strong> Xuất PDF trực tiếp từ server.
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader
              action={
                <Badge variant={activeReport.isMock ? 'mock' : 'info'}>
                  {activeReport.isMock ? 'Báo cáo Mock / Demo' : 'Báo cáo Backend thật'}
                </Badge>
              }
            >
              <CardTitle>Báo cáo kỹ thuật phiên {activeReport.sessionId.slice(0, 12)}</CardTitle>
              <CardDescription>
                {activeReport.sessionName} • Xuất lúc {formatIsoDateTime(activeReport.generatedAt)}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="leading-relaxed">
                  <strong>Phạm vi báo cáo:</strong> Tài liệu này chỉ tổng hợp thống kê quan sát kỹ thuật và hiệu năng mô hình phục vụ nghiên cứu học thuật; tuyệt đối không chứa nhận định hay kết luận sinh viên gian lận.
                </p>
              </div>

              <section>
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  1. Cấu hình thực nghiệm &amp; Hiệu năng
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Mô hình</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">{activeReport.modelName}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">Thiết bị / Input</span>
                    <p className="mt-0.5 font-mono text-xs font-semibold">
                      {String(activeReport.computeDevice).toUpperCase()} • {activeReport.inputSize}px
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

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    2. Phân bố theo loại quan sát
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {byTypeEntries.map(([type, count]) => (
                      <li key={type} className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-300">
                          {getEventTypeLabel(type)}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {count}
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
                          {activeReport.observationSummary.byReviewStatus?.[st] ?? 0}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {activeReport.limitations && activeReport.limitations.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    4. Giới hạn và lưu ý khoa học
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 rounded-lg bg-slate-50 py-3 pr-3 pl-7 text-xs text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                    {activeReport.limitations.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              <section>
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  5. Ghi chú nghiên cứu
                </h3>
                <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
                  {activeReport.researchNotes || 'Chưa có ghi chú cho phiên thử nghiệm này.'}
                </p>
              </section>

              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    6. Danh mục sự kiện quan sát ({activeReport.events.length})
                  </h3>
                  {activeReport.eventsTruncated && (
                    <Badge variant="warning">Cắt tối đa 2000 sự kiện chi tiết</Badge>
                  )}
                </div>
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
                          <TableCell className="font-mono text-xs">{ev.eventId.slice(0, 12)}</TableCell>
                          <TableCell className="text-xs">
                            {getEventTypeLabel(ev.eventType)}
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
