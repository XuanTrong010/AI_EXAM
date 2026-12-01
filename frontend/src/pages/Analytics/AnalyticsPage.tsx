import { useState } from 'react';
import { Cpu, FlaskConical, Gauge, Layers, RefreshCw, Timer } from 'lucide-react';
import { ObjectClassChart } from '../../components/charts/ObjectClassChart';
import { PerformanceChart } from '../../components/charts/PerformanceChart';
import { StatCard } from '../../components/dashboard/StatCard';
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
import { Select, Switch } from '../../components/ui/FormControls';
import { CardSkeleton, EmptyState, ErrorState, MockDataNotice } from '../../components/ui/States';
import { useAppContext } from '../../contexts/AppContext';
import { useAsyncData } from '../../hooks/useAsyncData';
import { formatMetric } from '../../utils/format';

export function AnalyticsPage() {
  const { apiClient, settings } = useAppContext();
  const [selectedSessionId, setSelectedSessionId] = useState<string>('all');
  const [showDemoTemplate, setShowDemoTemplate] = useState<boolean>(false);

  const sessionsQuery = useAsyncData(
    (signal) => apiClient.listSessions({ page: 1, pageSize: 50 }, { signal }),
    [apiClient],
  );

  const { data, loading, error, refetch } = useAsyncData(
    (signal) => apiClient.getAnalytics(selectedSessionId, { signal }),
    [apiClient, selectedSessionId],
  );

  const sessionOptions = [
    { value: 'all', label: 'Toàn bộ các phiên thử nghiệm' },
    ...(sessionsQuery.data?.items ?? []).map((s) => ({
      value: s.sessionId,
      label: `${s.sessionId} — ${s.name.slice(0, 36)}`,
    })),
  ];

  const evaluationRows =
    data && data.realEvaluationResults.length > 0
      ? data.realEvaluationResults
      : showDemoTemplate && data
        ? data.demoEvaluationTemplates
        : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Phân tích hiệu năng mô hình (Analytics)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Theo dõi FPS, Latency, thời gian inference, thống kê lớp vật thể và bảng đánh giá mô hình.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-64">
            <Select
              aria-label="Chọn phiên phân tích"
              value={selectedSessionId}
              options={sessionOptions}
              onChange={(e) => setSelectedSessionId(e.target.value)}
            />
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
      </div>

      {settings.apiMode === 'mock' && (
        <MockDataNotice text="Biểu đồ hiệu năng và thống kê vật thể đang sử dụng dữ liệu minh họa (Mock Mode). Các chỉ số đánh giá khoa học (Precision, Recall, F1, mAP) chỉ hiển thị khi có kết quả thực nghiệm thật từ AI Engine / Backend." />
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <CardSkeleton rows={2} />
          <CardSkeleton rows={2} />
          <CardSkeleton rows={2} />
          <CardSkeleton rows={2} />
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={refetch} />}

      {!loading && !error && data && (
        <>
          {/* KPI hiệu năng xử lý */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="FPS trung bình"
              value={formatMetric(data.avgFps, 'FPS')}
              subtitle={data.isMock ? 'Dữ liệu minh họa' : 'Đo thực tế'}
              badgeText={data.isMock ? 'Mock' : 'Measured'}
              badgeVariant={data.isMock ? 'mock' : 'info'}
              icon={<Gauge className="h-4.5 w-4.5" />}
            />
            <StatCard
              title="Latency trung bình"
              value={formatMetric(data.avgLatencyMs, 'ms')}
              subtitle={`Inference: ${formatMetric(data.avgInferenceMs, 'ms')}`}
              badgeText={data.isMock ? 'Mock' : 'Measured'}
              badgeVariant={data.isMock ? 'mock' : 'info'}
              icon={<Timer className="h-4.5 w-4.5" />}
            />
            <StatCard
              title="Tổng khung hình đã xử lý"
              value={data.totalFramesProcessed.toLocaleString('vi-VN')}
              subtitle="Cộng dồn theo phạm vi lọc"
              badgeText={data.isMock ? 'Demo' : 'Live'}
              badgeVariant={data.isMock ? 'mock' : 'neutral'}
              icon={<Layers className="h-4.5 w-4.5" />}
            />
            <StatCard
              title="CPU / GPU Usage"
              value={
                data.hardwareTelemetryAvailable
                  ? `${data.cpuUsageAvgPercent ?? 0}% / ${data.gpuUsageAvgPercent ?? 'N/A'}`
                  : 'Chưa có dữ liệu'
              }
              subtitle="Chờ telemetry từ Backend (Phase 4)"
              badgeText="Chờ Backend"
              badgeVariant="neutral"
              icon={<Cpu className="h-4.5 w-4.5" />}
            />
          </section>

          {/* Biểu đồ FPS / Latency / Inference & Lớp vật thể */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader
                action={data.isMock ? <Badge variant="mock">Mock Data</Badge> : undefined}
              >
                <CardTitle>FPS, Latency & Thời gian Inference</CardTitle>
                <CardDescription>
                  So sánh tốc độ xử lý khung hình cùng độ trễ tổng và thời gian suy luận.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PerformanceChart data={data.timeSeries} showInference />
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                action={data.isMock ? <Badge variant="mock">Mock Data</Badge> : undefined}
              >
                <CardTitle>Thống kê theo lớp vật thể quan sát</CardTitle>
                <CardDescription>
                  Phân bố số lần phát hiện các lớp vật thể mẫu trong cảnh diễn tập.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ObjectClassChart data={data.objectClassStats} />
              </CardContent>
            </Card>
          </section>

          {/* Đánh giá mô hình: Precision, Recall, F1, mAP & So sánh cấu hình */}
          <Card>
            <CardHeader
              action={
                data.realEvaluationResults.length === 0 ? (
                  <Switch
                    label="Xem bố cục minh họa (Mock)"
                    checked={showDemoTemplate}
                    onChange={setShowDemoTemplate}
                  />
                ) : (
                  <Badge variant="success">Kết quả thực nghiệm thật</Badge>
                )
              }
            >
              <CardTitle>
                Chỉ số đánh giá mô hình (Precision, Recall, F1-Score, mAP) & So sánh cấu hình
              </CardTitle>
              <CardDescription>
                Chỉ hiển thị số liệu nghiên cứu thật khi AI Engine (Phase 1) và Backend hoàn tất đánh giá trên tập kiểm thử được duyệt.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {evaluationRows.length === 0 ? (
                <EmptyState
                  icon={<FlaskConical className="h-5 w-5" />}
                  title="Chưa có dữ liệu đánh giá thực nghiệm thật"
                  description="Hiện chưa có kết quả Precision, Recall, F1-Score hoặc mAP từ Backend/Phase 1. Giao diện giữ trạng thái trống theo nguyên tắc trung thực khoa học (không tự tạo số liệu thực nghiệm giả). Bạn có thể bật công tắc phía trên nếu muốn xem trước bố cục bảng so sánh minh họa."
                />
              ) : (
                <div className="space-y-4">
                  {evaluationRows[0]?.isMock && (
                    <MockDataNotice
                      compact
                      text="Bảng bên dưới chỉ là mẫu bố cục UI minh họa (MOCK_TEMPLATE_ONLY), tuyệt đối KHÔNG phải số liệu thực nghiệm của mô hình AI Exam Guard."
                    />
                  )}
                  <TableContainer>
                    <TableHead>
                      <tr>
                        <TableHeaderCell>Cấu hình thực nghiệm</TableHeaderCell>
                        <TableHeaderCell>Model / Kích thước</TableHeaderCell>
                        <TableHeaderCell>Precision</TableHeaderCell>
                        <TableHeaderCell>Recall</TableHeaderCell>
                        <TableHeaderCell>F1-Score</TableHeaderCell>
                        <TableHeaderCell>mAP@0.5</TableHeaderCell>
                        <TableHeaderCell>FPS TB</TableHeaderCell>
                        <TableHeaderCell>Latency TB</TableHeaderCell>
                      </tr>
                    </TableHead>
                    <TableBody>
                      {evaluationRows.map((row) => (
                        <TableRow key={row.configId}>
                          <TableCell>
                            <div className="font-medium text-slate-900 dark:text-slate-100">
                              {row.configName}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {row.datasetTag}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="neutral">
                              {row.modelName} • {row.inputSize}px • {row.device.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {(row.precision * 100).toFixed(1)}%
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {(row.recall * 100).toFixed(1)}%
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {(row.f1Score * 100).toFixed(1)}%
                          </TableCell>
                          <TableCell className="font-mono text-xs font-semibold">
                            {(row.mAP50 * 100).toFixed(1)}%
                          </TableCell>
                          <TableCell className="font-mono text-xs">{row.avgFps} FPS</TableCell>
                          <TableCell className="font-mono text-xs">{row.avgLatencyMs} ms</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </TableContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
