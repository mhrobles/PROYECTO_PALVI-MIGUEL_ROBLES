import { formatValue } from '../lib/metrics';

type HighlightCard = {
  label: string;
  value: number | null;
  unit: string;
};

type MetricHighlightsProps = {
  cards: HighlightCard[];
};

function MetricHighlights({ cards }: MetricHighlightsProps) {
  return (
    <section className="summary-grid">
      {cards.map((card) => (
        <article className="panel highlight-card" key={card.label}>
          <p className="metric-label">{card.label}</p>
          <p className="metric-value">{formatValue(card.value, card.unit)}</p>
        </article>
      ))}
    </section>
  );
}

export default MetricHighlights;