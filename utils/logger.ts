/**
 * Production-safe logger utility
 * Replaces console.log throughout the app to prevent information leakage
 */

const isDev = (import.meta as any).env?.DEV;
const isDebugMode = (import.meta as any).env?.VITE_DEBUG === 'true';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

// In production, you would send errors to a service like Sentry
const reportToErrorService = (entry: LogEntry) => {
  // TODO: Integrate with Sentry or similar service
  // Sentry.captureMessage(entry.message, { level: entry.level, extra: entry.data });
};

const formatMessage = (level: LogLevel, message: string, data?: unknown): LogEntry => ({
  level,
  message,
  timestamp: new Date().toISOString(),
  data,
});

export const logger = {
  /**
   * Debug logs - only shown in development
   */
  debug: (message: string, data?: unknown) => {
    if (isDev || isDebugMode) {
      console.log(`[DEBUG] ${message}`, data ?? '');
    }
  },

  /**
   * Info logs - only shown in development
   */
  info: (message: string, data?: unknown) => {
    if (isDev || isDebugMode) {
      console.info(`[INFO] ${message}`, data ?? '');
    }
  },

  /**
   * Warning logs - shown in development, optionally reported in production
   */
  warn: (message: string, data?: unknown) => {
    if (isDev) {
      console.warn(`[WARN] ${message}`, data ?? '');
    } else {
      // Optionally report warnings in production
      reportToErrorService(formatMessage('warn', message, data));
    }
  },

  /**
   * Error logs - always captured, reported to error service in production
   */
  error: (message: string, error?: Error | unknown, data?: unknown) => {
    const entry = formatMessage('error', message, {
      error: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : error,
      ...data as object,
    });

    if (isDev) {
      console.error(`[ERROR] ${message}`, error, data ?? '');
    } else {
      // Always report errors in production
      reportToErrorService(entry);
    }
  },

  /**
   * Group logs for related operations
   */
  group: (label: string, fn: () => void) => {
    if (isDev) {
      console.group(label);
      fn();
      console.groupEnd();
    }
  },

  /**
   * Time operations for performance monitoring
   */
  time: (label: string) => {
    if (isDev) {
      console.time(label);
    }
  },

  timeEnd: (label: string) => {
    if (isDev) {
      console.timeEnd(label);
    }
  },
};

export default logger;
