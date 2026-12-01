import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import type { PerformancePoint } from '../../types/domain';

export function EventsTimelineChart({
  data,
  height = 260,
}: {
  data: PerformancePoint[];
  height?: number;
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? '#334155' : '#cbd5e1';

  return (
    <div style={{ width: '100%', height }} aria-label="Biểu đồ số sự kiện quan sát theo thời gian">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="timestampLabel" tick={{ fontSize: 11, fill: tickColor }} stroke={gridColor} />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: tickColor }}
            stroke={gridColor}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderRadius: '0.5rem',
              fontSize: '12px',
            }}
          />
          <Bar
            dataKey="eventCount"
            name="Sự kiện quan sát"
            fill="#3b82f6"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
