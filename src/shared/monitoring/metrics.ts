export interface MetricInput {
  name: string;
  value: number;
  labels?: Record<string, string>;
}

export function registerMetric(input: MetricInput) {
  // Ponto único para plugar OpenTelemetry/Prometheus no futuro.
  void input;
}
