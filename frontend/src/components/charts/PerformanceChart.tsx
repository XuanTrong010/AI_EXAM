import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import type { PerformancePoint } from '../../types/domain';

interface PerformanceChartProps {
  data: PerformancePoint[];
  height?: number;
  showInference?: boolean;
}

export function PerformanceChart({
  data,
  height = 260,
  showInference = false,
}: PerformanceChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#0f172a' : '#ffffff';
  const tooltipBorder = isDark ? '#334155' : '#cbd5e1';

  return (
    <div style={{ width: '100%', height }} aria-label="Biểu đồ FPS và Latency theo thời gian">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="timestampLabel" tick={{ fontSize: 11, fill: tickColor }} stroke={gridColor} />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: tickColor }}
            stroke={gridColor}
            domain={[0, 'auto']}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: tickColor }}
            stroke={gridColor}
            domain={[0, 'auto']}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderRadius: '0.5rem',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="fps"
            name="FPS"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ r: 2.5 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="latencyMs"
            name="Latency (ms)"
            stroke="#0d9488"
            strokeWidth={2}
            dot={{ r: 2.5 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
          {showInference && (
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="inferenceMs"
              name="Inference (ms)"
              stroke="#6366f1"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
