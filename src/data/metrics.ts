import metricsJson from '../../metrics.json';

export type MetricDefinition = {
  key: string;
  label: string;
  unit: string;
  direction: 'higher_is_better' | 'lower_is_better';
  description: string;
};

export type DayRecord = {
  date: string;
  metrics: Record<string, number | null>;
};

export type Dataset = {
  metadata: {
    start_date: string;
    end_date: string;
    days: number;
    metrics: MetricDefinition[];
  };
  days: DayRecord[];
};

export type MetricsFile = Record<string, Dataset>;

export const datasets = metricsJson as MetricsFile;
export const datasetKeys = Object.keys(datasets);

export function isValidDatasetKey(datasetKey: string): datasetKey is keyof MetricsFile {
  return datasetKey in datasets;
}

export function validateMetricsFile(metricsFile: unknown) {
  const issues: string[] = [];

  if (typeof metricsFile !== 'object' || metricsFile === null) {
    return ['El archivo metrics.json no tiene la estructura esperada.'];
  }

  const entries = Object.entries(metricsFile as Record<string, unknown>);

  if (entries.length === 0) {
    issues.push('No se encontraron datasets en metrics.json.');
  }

  for (const [datasetKey, datasetValue] of entries) {
    if (typeof datasetValue !== 'object' || datasetValue === null) {
      issues.push(`El dataset ${datasetKey} no tiene la estructura esperada.`);
      continue;
    }

    const dataset = datasetValue as Partial<Dataset>;

    if (!dataset.metadata || !Array.isArray(dataset.days)) {
      issues.push(`El dataset ${datasetKey} no incluye metadata o days válidos.`);
      continue;
    }

    if (dataset.metadata.metrics.length === 0) {
      issues.push(`El dataset ${datasetKey} no tiene métricas definidas en metadata.`);
    }
  }

  return issues;
}