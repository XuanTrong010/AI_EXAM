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
import type { ObjectClassStat } from '../../types/domain';

export function ObjectClassChart({
  data,
  height = 260,
}: {
  data: ObjectClassStat[];
  height?: number;
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? '#334155' : '#cbd5e1';

  return (
    <div style={{ width: '100%', height }} aria-label="Biểu đồ thống kê lớp vật thể">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 6, right: 20, left: 16, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: tickColor }} stroke={gridColor} />
          <YAxis
            type="category"
            dataKey="displayLabel"
            width={135}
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
            dataKey="count"
            name="Số lần phát hiện"
            fill="#0d9488"
            radius={[0, 6, 6, 0]}
            maxBarSize={26}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
