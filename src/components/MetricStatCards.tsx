import { formatValue } from '../lib/metrics';

type MetricStat = {
  key: string;
  label: string;
  unit: string;
  latest: number | null;
  delta: number | null;
};

type MetricStatCardsProps = {
  title: string;
  metrics: MetricStat[];
};

function MetricStatCards({ title, metrics }: MetricStatCardsProps) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="metric-grid">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.key}>
            <p className="metric-label">{metric.label}</p>
            <p className="metric-value">{formatValue(metric.latest, metric.unit)}</p>
            <p className={metric.delta === null ? 'metric-delta muted' : 'metric-delta'}>
              {metric.delta === null
                ? 'Sin comparación'
                : `${metric.delta >= 0 ? '+' : ''}${formatValue(Math.abs(metric.delta), '')} vs ayer`}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MetricStatCards;