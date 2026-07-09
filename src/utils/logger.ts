/**
 * Logger centralizado para el framework de automatización.
 *
 * Proporciona métodos con niveles de severidad y formato consistente.
 * En CI, el nivel mínimo es 'info'. Localmente, se pueden ver 'debug'.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const COLORS: Record<LogLevel, string> = {
  debug: '\x1b[36m', // Cyan
  info: '\x1b[32m',  // Green
  warn: '\x1b[33m',  // Yellow
  error: '\x1b[31m', // Red
};

const RESET = '\x1b[0m';

class Logger {
  private readonly minLevel: LogLevel;

  constructor() {
    this.minLevel = (process.env['LOG_LEVEL'] as LogLevel) ?? (process.env['CI'] ? 'info' : 'debug');
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.minLevel];
  }

  private format(level: LogLevel, context: string, message: string, data?: unknown): string {
    const timestamp = new Date().toISOString();
    const color = COLORS[level];
    const levelTag = `${color}[${level.toUpperCase()}]${RESET}`;
    const contextTag = `\x1b[35m[${context}]${RESET}`;
    const dataStr = data !== undefined ? `\n${JSON.stringify(data, null, 2)}` : '';
    return `${timestamp} ${levelTag} ${contextTag} ${message}${dataStr}`;
  }

  debug(context: string, message: string, data?: unknown): void {
    if (this.shouldLog('debug')) {
      console.info(this.format('debug', context, message, data));
    }
  }

  info(context: string, message: string, data?: unknown): void {
    if (this.shouldLog('info')) {
      console.info(this.format('info', context, message, data));
    }
  }

  warn(context: string, message: string, data?: unknown): void {
    if (this.shouldLog('warn')) {
      console.warn(this.format('warn', context, message, data));
    }
  }

  error(context: string, message: string, data?: unknown): void {
    if (this.shouldLog('error')) {
      console.error(this.format('error', context, message, data));
    }
  }

  /** Loguea el inicio de un test o acción importante */
  step(stepName: string, details?: string): void {
    const details_ = details ? ` — ${details}` : '';
    this.info('STEP', `▶ ${stepName}${details_}`);
  }

  /** Loguea el resultado de una request HTTP */
  request(method: string, url: string, statusCode: number, durationMs?: number): void {
    const duration = durationMs !== undefined ? ` (${durationMs}ms)` : '';
    const level: LogLevel = statusCode >= 400 ? 'warn' : 'info';
    this[level]('HTTP', `${method.toUpperCase()} ${url} → ${statusCode}${duration}`);
  }
}

export const logger = new Logger();
