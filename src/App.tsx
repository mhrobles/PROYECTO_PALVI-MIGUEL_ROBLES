import { useMemo, useState } from 'react';

import EmptyState from './components/EmptyState';
import DatasetTabs from './components/DatasetTabs';
import DecisionProposal from './components/DecisionProposal';
import ExecutiveSummary from './components/ExecutiveSummary';
import MetricHighlights from './components/MetricHighlights';
import MetricLineChart from './components/MetricLineChart';
import MetricStatCards from './components/MetricStatCards';
import { datasetKeys, datasets, validateMetricsFile } from './data/metrics';
import {
  buildExecutiveSummary,
  buildDecisionProposal,
  buildHighlightCards,
  getLatestDay,
  getMetricDefinition,
  getMetricSeries,
  getMultiMetricSeries,
} from './lib/metrics';

const dataValidationIssues = validateMetricsFile(datasets);

function App() {
  const [selectedDataset, setSelectedDataset] = useState(datasetKeys[0]);

  if (datasetKeys.length === 0) {
    return (
      <main className="page">
        <EmptyState
          title="No hay datasets disponibles"
          description="No se encontraron datasets válidos en metrics.json, por lo que la aplicación no puede renderizar el reporte."
        />
      </main>
    );
  }

  if (dataValidationIssues.length > 0) {
    return (
      <main className="page">
        <section className="panel error-panel">
          <p className="eyebrow">Validación de datos</p>
          <h1>Hay problemas en metrics.json</h1>
          <ul className="error-list">
            {dataValidationIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </section>
      </main>
    );
  }

  const dataset = datasets[selectedDataset];

  if (!dataset) {
    return (
      <main className="page">
        <EmptyState
          title="Dataset no disponible"
          description="El dataset seleccionado no existe o no pudo resolverse correctamente."
        />
      </main>
    );
  }

  const summary = useMemo(() => buildExecutiveSummary(selectedDataset, dataset), [dataset, selectedDataset]);
  const decisionProposal = useMemo(() => buildDecisionProposal(selectedDataset, dataset), [dataset, selectedDataset]);
  const highlights = useMemo(() => buildHighlightCards(dataset), [dataset]);
  const latestDay = getLatestDay(dataset);

  const trafficChartData = useMemo(() => getMetricSeries(dataset, 'traffic', 30), [dataset]);
  const leadsChartData = useMemo(
    () => getMultiMetricSeries(dataset, ['leads_created', 'leads_qualified'], 30),
    [dataset],
  );
  const dealsChartData = useMemo(
    () => getMultiMetricSeries(dataset, ['deals_created', 'deals_won', 'deals_lost'], 30),
    [dataset],
  );
  const supportTicketsData = useMemo(() => getMetricSeries(dataset, 'support_tickets_opened', 30), [dataset]);
  const responseTimeData = useMemo(() => getMetricSeries(dataset, 'avg_response_time_min', 30), [dataset]);

  const funnelMetrics = useMemo(() => {
    const funnelKeys = ['traffic', 'leads_created', 'leads_qualified', 'deals_created', 'deals_won'];
    const previousDay = dataset.days[dataset.days.length - 2];

    return funnelKeys
      .map((key) => {
        const metric = getMetricDefinition(dataset, key);

        if (!metric) {
          return null;
        }

        return {
          key,
          label: metric.label,
          unit: metric.unit,
          latest: latestDay?.metrics[key] ?? null,
          delta:
            typeof latestDay?.metrics[key] === 'number' && typeof previousDay?.metrics[key] === 'number'
              ? (latestDay.metrics[key] ?? 0) - (previousDay.metrics[key] ?? 0)
              : null,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [dataset, latestDay]);

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">Palvi technical task</p>
          <h1>Executive metrics report</h1>
        </div>

        <DatasetTabs datasetKeys={datasetKeys} selectedDataset={selectedDataset} onSelectDataset={setSelectedDataset} />
      </header>

      <ExecutiveSummary title={summary.title} paragraphs={summary.paragraphs} />

      <DecisionProposal
        title={decisionProposal.title}
        decision={decisionProposal.decision}
        rationale={decisionProposal.rationale}
      />

      <MetricHighlights cards={highlights} />

      <section className="chart-grid">
        <MetricLineChart
          title="Tráfico"
          description="Evolución diaria de visitas en la ventana reciente de 30 días."
          unit="visits"
          data={trafficChartData}
          series={[{ key: 'value', label: 'Traffic', color: '#0f172a' }]}
        />

        <MetricLineChart
          title="Leads"
          description="Comparación entre leads creados y leads calificados."
          unit="leads"
          data={leadsChartData}
          series={[
            { key: 'leads_created', label: 'Leads created', color: '#2563eb' },
            { key: 'leads_qualified', label: 'Leads qualified', color: '#0f766e' },
          ]}
        />

        <MetricLineChart
          title="Deals"
          description="Movimiento de oportunidades abiertas y cierres ganados/perdidos."
          unit="deals"
          data={dealsChartData}
          series={[
            { key: 'deals_created', label: 'Deals created', color: '#7c3aed' },
            { key: 'deals_won', label: 'Deals won', color: '#16a34a' },
            { key: 'deals_lost', label: 'Deals lost', color: '#dc2626' },
          ]}
        />

        <MetricLineChart
          title="Tickets de soporte"
          description="Tickets abiertos por día en el mismo periodo."
          unit="tickets"
          data={supportTicketsData}
          series={[{ key: 'value', label: 'Support tickets', color: '#ea580c' }]}
        />

        <MetricLineChart
          title="Tiempo de respuesta"
          description="Promedio diario del primer contacto sobre leads nuevos."
          unit="min"
          data={responseTimeData}
          series={[{ key: 'value', label: 'Response time', color: '#ca8a04' }]}
        />
      </section>

      <MetricStatCards title="Lectura rápida" metrics={funnelMetrics} />

      <footer className="page-footer">
        <p className="page-footer-title">Palvi Metrics Report</p>
        <p className="page-footer-text">
          Reporte ejecutivo simulado para revisión interna. Los datos se muestran por dataset para facilitar la
          comparación entre comportamientos distintos.
        </p>
      </footer>
    </main>
  );
}

export default App;