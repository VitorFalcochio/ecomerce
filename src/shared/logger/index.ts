export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogPayload {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

export class StructuredLogger {
  log(level: LogLevel, message: string, context?: Record<string, unknown>) {
    const payload: LogPayload = {
      level,
      message,
      context,
      timestamp: new Date().toISOString()
    };

    // Pronto para integração com Datadog, ELK, OpenTelemetry Collector etc.
    console[level](JSON.stringify(payload));
  }
}

export const logger = new StructuredLogger();
