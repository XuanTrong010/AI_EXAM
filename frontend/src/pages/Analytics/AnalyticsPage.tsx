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
  const { apiClient } = useAppContext();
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
      label: `${s.sessionId.slice(0, 10)} — ${s.name.slice(0, 36)}`,
    })),
  ];

  // Chỉ cho phép xem mẫu bố cục minh họa trong Mock Mode; ở Live Mode tuyệt đối không dựng số liệu giả
  const canShowDemoTemplate = Boolean(
    data && data.isMock && data.realEvaluationResults.length === 0 && data.demoEvaluationTemplates.length > 0,
  );

  const evaluationRows =
    data && data.realEvaluationResults.length > 0
      ? data.realEvaluationResults
      : canShowDemoTemplate && showDemoTemplate && data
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
            Theo dõi FPS, Latency, thời gian inference, thống kê lớp vật thể và trạng thái đánh giá khoa học.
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

      {apiClient.mode === 'mock' && (
        <MockDataNotice text="Biểu đồ hiệu năng và thống kê vật thể đang sử dụng dữ liệu minh họa (Mock Mode). Các chỉ số đánh giá khoa học (Precision, Recall, F1, mAP) chỉ hiển thị khi có kết quả thực nghiệm thật." />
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
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="FPS trung bình"
              value={formatMetric(data.avgFps, 'FPS')}
              subtitle={
                data.isMock
                  ? 'Dữ liệu minh họa'
                  : data.avgFps !== null
                    ? 'Đo thực tế từ Backend'
                    : 'Chưa có phiên hoàn tất'
              }
              badgeText={data.isMock ? 'Mock' : data.avgFps !== null ? 'Measured' : 'Chưa có dữ liệu'}
              badgeVariant={data.isMock ? 'mock' : data.avgFps !== null ? 'info' : 'neutral'}
              icon={<Gauge className="h-4.5 w-4.5" />}
            />
            <StatCard
              title="Latency trung bình"
              value={formatMetric(data.avgLatencyMs, 'ms')}
              subtitle={`Inference: ${formatMetric(data.avgInferenceMs, 'ms')}`}
              badgeText={data.isMock ? 'Mock' : data.avgLatencyMs !== null ? 'Measured' : 'Chưa có dữ liệu'}
              badgeVariant={data.isMock ? 'mock' : data.avgLatencyMs !== null ? 'info' : 'neutral'}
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
              subtitle="Backend 0.4.0 chưa thu thập telemetry phần cứng"
              badgeText="Không khả dụng"
              badgeVariant="neutral"
              icon={<Cpu className="h-4.5 w-4.5" />}
            />
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader
                action={data.isMock ? <Badge variant="mock">Mock Data</Badge> : undefined}
              >
                <CardTitle>FPS, Latency &amp; Thời gian Inference</CardTitle>
                <CardDescription>
                  So sánh tốc độ xử lý khung hình cùng độ trễ tổng và thời gian suy luận.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.timeSeries.length === 0 ? (
                  <EmptyState
                    title="Chưa có dữ liệu chuỗi thời gian"
                    description="Chạy ít nhất một phiên AI trong phạm vi đang chọn để hiển thị biểu đồ hiệu năng thực tế."
                  />
                ) : (
                  <PerformanceChart data={data.timeSeries} showInference />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                action={data.isMock ? <Badge variant="mock">Mock Data</Badge> : undefined}
              >
                <CardTitle>Thống kê theo lớp vật thể quan sát</CardTitle>
                <CardDescription>
                  Phân bố số lần phát hiện các lớp vật thể nghiên cứu trong cảnh diễn tập.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.objectClassStats.length === 0 ? (
                  <EmptyState
                    title="Chưa có thống kê lớp vật thể"
                    description="Biểu đồ sẽ hiển thị khi có khung hình phát hiện được đối tượng (person, cell phone, book, laptop, backpack, bottle)."
                  />
                ) : (
                  <ObjectClassChart data={data.objectClassStats} />
                )}
              </CardContent>
            </Card>
          </section>

          <Card>
            <CardHeader
              action={
                canShowDemoTemplate ? (
                  <Switch
                    label="Xem bố cục minh họa (Mock)"
                    checked={showDemoTemplate}
                    onChange={setShowDemoTemplate}
                  />
                ) : data.realEvaluationResults.length > 0 ? (
                  <Badge variant="success">Kết quả thực nghiệm thật</Badge>
                ) : (
                  <Badge variant="neutral">Chưa có tập gán nhãn</Badge>
                )
              }
            >
              <CardTitle>
                Chỉ số đánh giá mô hình (Precision, Recall, F1-Score, mAP) &amp; So sánh cấu hình
              </CardTitle>
              <CardDescription>
                Chỉ hiển thị số liệu nghiên cứu thật khi có bộ dữ liệu gán nhãn và kết quả đánh giá được duyệt. Không hiển thị kết quả thực nghiệm giả.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {evaluationRows.length === 0 ? (
                <EmptyState
                  icon={<FlaskConical className="h-5 w-5" />}
                  title="Chưa có dữ liệu đánh giá thực nghiệm thật"
                  description="Backend hiện trả mảng kết quả đánh giá rỗng vì chưa có tập kiểm thử gán nhãn độc lập để tính Precision, Recall, F1-Score hoặc mAP. Giao diện giữ trạng thái trống trung thực, tuyệt đối không bịa số liệu."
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
