import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { formatDate, formatNumber } from '../lib/metrics';

export type ChartSeries = {
  key: string;
  label: string;
  color: string;
};

type MetricLineChartProps = {
  title: string;
  description: string;
  unit: string;
  data: Array<Record<string, string | number | null>>;
  series: ChartSeries[];
};

function MetricLineChart({ title, description, unit, data, series }: MetricLineChartProps) {
  return (
    <article className="panel chart-panel">
      <div className="chart-header">
        <div>
          <p className="chart-title">{title}</p>
          <p className="chart-description">{description}</p>
        </div>
      </div>
      <div className="chart-frame">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 12, fill: '#64748b' }}
              minTickGap={24}
            />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => formatNumber(Number(value))} />
            <Tooltip
              labelFormatter={(label) => formatDate(String(label))}
              formatter={(value, name) => {
                const formattedValue =
                  value === null || value === undefined
                    ? 'N/A'
                    : `${formatNumber(Number(value))}${unit ? ` ${unit}` : ''}`;

                return [formattedValue, series.find((item) => item.key === name)?.label ?? String(name)];
              }}
            />
            {series.map((item) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                stroke={item.color}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export default MetricLineChart;