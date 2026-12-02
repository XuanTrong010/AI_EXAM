import {
  Activity,
  ArrowRight,
  Cpu,
  Eye,
  FolderKanban,
  Gauge,
  RefreshCw,
  Server,
  Timer,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EventsTimelineChart } from '../../components/charts/EventsTimelineChart';
import { PerformanceChart } from '../../components/charts/PerformanceChart';
import { StatCard } from '../../components/dashboard/StatCard';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';
import { CardSkeleton, EmptyState, ErrorState, MockDataNotice } from '../../components/ui/States';
import { useAppContext } from '../../contexts/AppContext';
import { useAsyncData } from '../../hooks/useAsyncData';
import { formatIsoDateTime, formatMetric, getModelLabel } from '../../utils/format';

export function DashboardPage() {
  const { apiClient, settings, connectionState, health } = useAppContext();
  const { data, loading, error, refetch } = useAsyncData(
    (signal) => apiClient.getDashboardSummary({ signal }),
    [apiClient],
  );

  const aiStatusLabel = (status?: string) => {
    switch (status) {
      case 'mock_ready':
        return 'Mô phỏng sẵn sàng (Mock)';
      case 'running':
        return 'Đang xử lý AI';
      case 'idle':
        return 'Sẵn sàng (Chờ phiên)';
      default:
        return 'Chưa sẵn sàng';
    }
  };

  const backendStatusText =
    apiClient.mode === 'mock'
      ? 'Mock Mode'
      : connectionState === 'connected'
        ? 'Đã kết nối (/health OK)'
        : connectionState === 'connecting'
          ? 'Đang kiểm tra...'
          : 'Không phản hồi';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Bảng điều khiển nghiên cứu
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Theo dõi tổng quan các phiên thử nghiệm, sự kiện quan sát được và hiệu năng xử lý kỹ thuật.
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
          <Link to="/monitoring">
            <Button size="sm" icon={<Activity className="h-3.5 w-3.5" />}>
              Mở Live Monitoring
            </Button>
          </Link>
        </div>
      </div>

      {apiClient.mode === 'mock' && <MockDataNotice />}

      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CardSkeleton rows={2} />
            <CardSkeleton rows={2} />
            <CardSkeleton rows={2} />
            <CardSkeleton rows={2} />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <CardSkeleton rows={5} />
            <CardSkeleton rows={5} />
          </div>
        </div>
      )}

      {!loading && error && (
        <ErrorState
          title="Không thể tải dữ liệu Dashboard"
          message={error}
          onRetry={refetch}
        />
      )}

      {!loading && !error && data && (
        <>
          <section
            aria-label="Chỉ số tổng quan"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              title="Tổng số phiên thử nghiệm"
              value={data.totalSessions}
              subtitle={`${data.activeSessions} phiên đang hoạt động`}
              badgeText={data.isMock ? 'Mock Data' : 'Live'}
              badgeVariant={data.isMock ? 'mock' : 'info'}
              icon={<FolderKanban className="h-4.5 w-4.5" />}
              accentClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
            />
            <StatCard
              title="Phiên đang hoạt động"
              value={data.activeSessions}
              subtitle="Nguồn mô phỏng / diễn tập cục bộ"
              badgeText={data.activeSessions > 0 ? 'Đang chạy' : 'Nghỉ'}
              badgeVariant={data.activeSessions > 0 ? 'success' : 'neutral'}
              icon={<Activity className="h-4.5 w-4.5" />}
              accentClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
            />
            <StatCard
              title="Sự kiện quan sát được"
              value={data.totalObservations}
              subtitle={`${data.unreviewedObservations} chưa xem xét`}
              badgeText="Cần con người duyệt"
              badgeVariant="warning"
              icon={<Eye className="h-4.5 w-4.5" />}
              accentClass="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
            />
            <StatCard
              title="Trạng thái xử lý AI"
              value={aiStatusLabel(data.aiStatus)}
              subtitle={`Mặc định: ${getModelLabel(settings.modelName)}`}
              badgeText={settings.computeDevice.toUpperCase()}
              badgeVariant="neutral"
              icon={<Cpu className="h-4.5 w-4.5" />}
              accentClass="bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400"
            />
          </section>

          <section
            aria-label="Hiệu năng và kết nối"
            className="grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            <StatCard
              title="FPS trung bình"
              value={formatMetric(data.avgFps, 'FPS')}
              subtitle={
                data.isMock
                  ? 'Số liệu minh họa (Demo)'
                  : data.avgFps === null
                    ? 'Chưa có dữ liệu đo từ phiên chạy'
                    : 'FPS xử lý đo thực tế'
              }
              badgeText={data.isMock ? 'Demo' : data.avgFps !== null ? 'Measured' : 'Chưa có dữ liệu'}
              badgeVariant={data.isMock ? 'mock' : data.avgFps !== null ? 'info' : 'neutral'}
              icon={<Gauge className="h-4.5 w-4.5" />}
            />
            <StatCard
              title="Latency trung bình"
              value={formatMetric(data.avgLatencyMs, 'ms')}
              subtitle={
                data.avgLatencyMs === null
                  ? 'Chạy một phiên AI để ghi nhận độ trễ'
                  : 'Độ trễ xử lý khung hình'
              }
              badgeText={data.isMock ? 'Demo' : data.avgLatencyMs !== null ? 'Measured' : 'Chưa có dữ liệu'}
              badgeVariant={data.isMock ? 'mock' : data.avgLatencyMs !== null ? 'info' : 'neutral'}
              icon={<Timer className="h-4.5 w-4.5" />}
            />
            <StatCard
              title="Trạng thái kết nối Backend"
              value={backendStatusText}
              subtitle={
                health
                  ? `Dịch vụ: ${health.service}${health.latencyMs !== undefined ? ` (${health.latencyMs}ms)` : ''}`
                  : 'Kiểm tra tiến trình Backend tại cổng 8000'
              }
              badgeText={apiClient.mode === 'mock' ? 'Mock API' : connectionState}
              badgeVariant={
                apiClient.mode === 'mock'
                  ? 'mock'
                  : connectionState === 'connected'
                    ? 'success'
                    : 'danger'
              }
              icon={<Server className="h-4.5 w-4.5" />}
            />
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader
                action={data.isMock ? <Badge variant="mock">Mock Data</Badge> : undefined}
              >
                <CardTitle>Biểu đồ hiệu năng (FPS &amp; Latency)</CardTitle>
                <CardDescription>
                  Diễn biến tốc độ xử lý khung hình và độ trễ theo mốc thời gian phiên thử nghiệm.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.performanceSeries.length === 0 ? (
                  <EmptyState
                    title="Chưa có chuỗi dữ liệu hiệu năng"
                    description="Hãy tạo và chạy một phiên AI trong mục Giám sát trực tiếp hoặc Phiên thử nghiệm để ghi nhận FPS và Latency thực tế."
                  />
                ) : (
                  <PerformanceChart data={data.performanceSeries} />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                action={data.isMock ? <Badge variant="mock">Mock Data</Badge> : undefined}
              >
                <CardTitle>Số lượng sự kiện quan sát theo thời gian</CardTitle>
                <CardDescription>
                  Thống kê số mốc quan sát kỹ thuật cần người xem xét, không phải chỉ số gian lận.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.performanceSeries.length === 0 ? (
                  <EmptyState
                    title="Chưa có dữ liệu sự kiện theo thời gian"
                    description="Các mốc quan sát sẽ hiển thị sau khi phiên phân tích AI ghi nhận dữ liệu."
                  />
                ) : (
                  <EventsTimelineChart data={data.performanceSeries} />
                )}
              </CardContent>
            </Card>
          </section>

          <Card>
            <CardHeader
              action={
                <Link
                  to="/sessions"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  Xem tất cả phiên
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <CardTitle>Phiên thử nghiệm gần đây</CardTitle>
              <CardDescription>
                Các phiên phân tích video mô phỏng gần nhất và trạng thái hiện tại.
              </CardDescription>
            </CardHeader>
            {data.recentSessions.length === 0 ? (
              <CardContent>
                <EmptyState
                  title="Chưa có phiên thử nghiệm nào"
                  description="Tạo phiên thử nghiệm mới từ nguồn video/ảnh mô phỏng trên máy chủ để bắt đầu."
                  action={
                    <Link to="/sessions">
                      <Button size="sm">Đi tới trang Phiên thử nghiệm</Button>
                    </Link>
                  }
                />
              </CardContent>
            ) : (
              <TableContainer>
                <TableHead>
                  <tr>
                    <TableHeaderCell>Session ID</TableHeaderCell>
                    <TableHeaderCell>Tên phiên</TableHeaderCell>
                    <TableHeaderCell>Mô hình</TableHeaderCell>
                    <TableHeaderCell>Trạng thái</TableHeaderCell>
                    <TableHeaderCell>Sự kiện</TableHeaderCell>
                    <TableHeaderCell>Tạo / Bắt đầu</TableHeaderCell>
                  </tr>
                </TableHead>
                <TableBody>
                  {data.recentSessions.map((session) => (
                    <TableRow key={session.sessionId}>
                      <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {session.sessionId.slice(0, 12)}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {session.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {session.videoSource} ({session.sourceType})
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="neutral">{session.modelName}</Badge>
                      </TableCell>
                      <TableCell>
                        <SessionStatusBadge status={session.status} />
                      </TableCell>
                      <TableCell>{session.observationCount}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                        {formatIsoDateTime(session.startedAt ?? session.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </TableContainer>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
