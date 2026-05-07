import type { Dataset, MetricDefinition } from '../data/metrics';

const numberFormatter = new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 2,
});

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function formatValue(value: number | null | undefined, unit: string) {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  const suffix = unit ? ` ${unit}` : '';
  return `${formatNumber(value)}${suffix}`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}

export function getLatestDay(dataset: Dataset) {
  return dataset.days[dataset.days.length - 1];
}

export function getMetricDefinition(dataset: Dataset, key: string) {
  return dataset.metadata.metrics.find((metric) => metric.key === key);
}

export function getMetricSeries(dataset: Dataset, key: string, days = 30) {
  return dataset.days.slice(-days).map((day) => ({
    date: day.date,
    value: day.metrics[key],
  }));
}

export function getMultiMetricSeries(dataset: Dataset, keys: string[], days = 30) {
  return dataset.days.slice(-days).map((day) => {
    const row: Record<string, string | number | null> = { date: day.date };

    keys.forEach((key) => {
      row[key] = day.metrics[key] ?? null;
    });

    return row;
  });
}

export function sum(values: Array<number | null | undefined>) {
  return values.reduce<number>((accumulator, current) => {
    if (typeof current !== 'number') {
      return accumulator;
    }

    return accumulator + current;
  }, 0);
}

export function average(values: Array<number | null | undefined>) {
  const validValues = values.filter((value): value is number => typeof value === 'number');

  if (validValues.length === 0) {
    return null;
  }

  const total = validValues.reduce((accumulator, current) => accumulator + current, 0);
  return total / validValues.length;
}

export function getWindowAverage(dataset: Dataset, key: string, days = 30) {
  return average(dataset.days.slice(-days).map((day) => day.metrics[key]));
}

export function getWindowSum(dataset: Dataset, key: string, days = 30) {
  return sum(dataset.days.slice(-days).map((day) => day.metrics[key]));
}

export function getWindowTrend(dataset: Dataset, key: string, days = 30) {
  const recentWindow = dataset.days.slice(-(days * 2), -days);
  const latestWindow = dataset.days.slice(-days);
  const previousAverage = average(recentWindow.map((day) => day.metrics[key]));
  const currentAverage = average(latestWindow.map((day) => day.metrics[key]));

  if (previousAverage === null || currentAverage === null || previousAverage === 0) {
    return null;
  }

  return ((currentAverage - previousAverage) / Math.abs(previousAverage)) * 100;
}

export function getConversionRate(dataset: Dataset, fromKey: string, toKey: string) {
  const fromTotal = sum(dataset.days.map((day) => day.metrics[fromKey]));
  const toTotal = sum(dataset.days.map((day) => day.metrics[toKey]));

  if (fromTotal === 0) {
    return null;
  }

  return (toTotal / fromTotal) * 100;
}

export function getWinRate(dataset: Dataset) {
  const closedWon = sum(dataset.days.map((day) => day.metrics.deals_won));
  const closedLost = sum(dataset.days.map((day) => day.metrics.deals_lost));
  const closedTotal = closedWon + closedLost;

  if (closedTotal === 0) {
    return null;
  }

  return (closedWon / closedTotal) * 100;
}

function directionLabel(metric: MetricDefinition, trend: number | null) {
  if (trend === null) {
    return 'sin cambio suficiente para evaluar tendencia';
  }

  const isGoodMovement = metric.direction === 'higher_is_better' ? trend >= 0 : trend <= 0;

  if (isGoodMovement) {
    return 'muestra una dirección favorable';
  }

  return 'muestra una dirección a revisar';
}

export function buildHighlightCards(dataset: Dataset) {
  return [
    {
      label: 'Win rate',
      value: getWinRate(dataset),
      unit: '%',
    },
    {
      label: 'Avg response',
      value: getWindowAverage(dataset, 'avg_response_time_min'),
      unit: 'min',
    },
    {
      label: 'Avg resolution',
      value: getWindowAverage(dataset, 'support_avg_resolution_hours'),
      unit: 'h',
    },
    {
      label: 'Stale deals',
      value: getLatestDay(dataset)?.metrics.stale_deals ?? null,
      unit: 'deals',
    },
  ];
}

type DecisionProposal = {
  title: string;
  decision: string;
  rationale: string[];
};

function classifyTrend(metric: MetricDefinition | undefined, trend: number | null) {
  if (!metric || trend === null) {
    return 'stable';
  }

  const isGoodMovement = metric.direction === 'higher_is_better' ? trend >= 0 : trend <= 0;
  return isGoodMovement ? 'good' : 'bad';
}

export function buildExecutiveSummary(datasetKey: string, dataset: Dataset) {
  const traffic = getWindowTrend(dataset, 'traffic');
  const leads = getWindowTrend(dataset, 'leads_created');
  const response = getWindowTrend(dataset, 'avg_response_time_min');
  const resolution = getWindowTrend(dataset, 'support_avg_resolution_hours');

  const trafficMetric = getMetricDefinition(dataset, 'traffic');
  const responseMetric = getMetricDefinition(dataset, 'avg_response_time_min');
  const resolutionMetric = getMetricDefinition(dataset, 'support_avg_resolution_hours');

  const trafficRate = getConversionRate(dataset, 'traffic', 'leads_created');
  const leadToQualified = getConversionRate(dataset, 'leads_created', 'leads_qualified');
  const qualifiedToDeals = getConversionRate(dataset, 'leads_qualified', 'deals_created');
  const dealsToWon = getConversionRate(dataset, 'deals_created', 'deals_won');
  const winRate = getWinRate(dataset);

  return {
    title: `Resumen ejecutivo simulado para el dataset ${datasetKey}`,
    paragraphs: [
      `Este mock de reporte resume el comportamiento general del periodo ${formatDate(dataset.metadata.start_date)} al ${formatDate(dataset.metadata.end_date)} y está pensado para que ventas entienda en segundos dónde mirar hoy.`,
      `El embudo convierte ${trafficRate === null ? 'N/A' : `${formatNumber(trafficRate)}%`} del tráfico en leads, ${leadToQualified === null ? 'N/A' : `${formatNumber(leadToQualified)}%`} de leads en calificados, ${qualifiedToDeals === null ? 'N/A' : `${formatNumber(qualifiedToDeals)}%`} de calificados en deals y ${dealsToWon === null ? 'N/A' : `${formatNumber(dealsToWon)}%`} de deals en ganados.`,
      `La señal operativa más sensible está en ${responseMetric ? responseMetric.label.toLowerCase() : 'respuesta'} (${response === null ? 'N/A' : `${formatNumber(response)}%`} de tendencia relativa) y ${resolutionMetric ? resolutionMetric.label.toLowerCase() : 'soporte'} (${resolution === null ? 'N/A' : `${formatNumber(resolution)}%`} de tendencia relativa); win rate del periodo: ${winRate === null ? 'N/A' : `${formatNumber(winRate)}%`}.`,
      `Lectura rápida: tráfico ${traffic === null || !trafficMetric ? 'sin tendencia suficiente' : directionLabel(trafficMetric, traffic)} y leads ${leads === null ? 'sin tendencia suficiente para evaluar' : leads >= 0 ? 'en mejora' : 'bajando'} respecto a la ventana previa.`,
    ],
  };
}

export function buildDecisionProposal(datasetKey: string, dataset: Dataset): DecisionProposal {
  const trafficTrend = getWindowTrend(dataset, 'traffic');
  const leadTrend = getWindowTrend(dataset, 'leads_created');
  const responseTrend = getWindowTrend(dataset, 'avg_response_time_min');
  const resolutionTrend = getWindowTrend(dataset, 'support_avg_resolution_hours');

  const responseMetric = getMetricDefinition(dataset, 'avg_response_time_min');
  const resolutionMetric = getMetricDefinition(dataset, 'support_avg_resolution_hours');

  const winRate = getWinRate(dataset);
  const leadToQualified = getConversionRate(dataset, 'leads_created', 'leads_qualified');
  const qualifiedToDeals = getConversionRate(dataset, 'leads_qualified', 'deals_created');
  const dealsToWon = getConversionRate(dataset, 'deals_created', 'deals_won');

  const responseState = classifyTrend(responseMetric, responseTrend);
  const resolutionState = classifyTrend(resolutionMetric, resolutionTrend);

  const weakLink =
    responseState === 'bad' || resolutionState === 'bad'
      ? 'acelerar la atención comercial y soporte'
      : leadToQualified !== null && leadToQualified < 50
        ? 'mejorar la calificación de leads'
        : dealsToWon !== null && dealsToWon < 30
          ? 'reforzar el cierre de oportunidades'
          : 'escala comercial con foco en conversión';

  const decision =
    responseState === 'bad' || resolutionState === 'bad'
      ? 'Prioridad de hoy: reducir fricción operativa y acelerar la primera respuesta.'
      : leadTrend !== null && leadTrend < 0
        ? 'Prioridad de hoy: revisar el origen y la calidad de los leads antes de invertir más en adquisición.'
        : 'Prioridad de hoy: empujar volumen con seguimiento comercial porque la conversión ya está sana.';

  return {
    title: `Conclusión y decisión propuesta para el dataset ${datasetKey}`,
    decision,
    rationale: [
      `Win rate del periodo: ${winRate === null ? 'N/A' : `${formatNumber(winRate)}%`}.`,
      `Conversión leads calificados -> deals: ${qualifiedToDeals === null ? 'N/A' : `${formatNumber(qualifiedToDeals)}%`}.`,
      `Conversión deals creados -> ganados: ${dealsToWon === null ? 'N/A' : `${formatNumber(dealsToWon)}%`}.`,
      `Tendencia de tráfico: ${trafficTrend === null ? 'N/A' : `${formatNumber(trafficTrend)}%`} y de leads: ${leadTrend === null ? 'N/A' : `${formatNumber(leadTrend)}%`}.`,
      `Recomendación operativa: ${weakLink}.`,
    ],
  };
}
