/**
 * Error Logger — Centralized error reporting with context.
 *
 * Currently logs to console with structured context.
 * Drop-in Sentry integration: replace the `report` body with
 * `Sentry.captureException(err, { extra: context })` when ready.
 */

type ErrorSeverity = "fatal" | "error" | "warning" | "info";

interface ErrorContext {
  component?: string;
  userId?: string;
  action?: string;
  extra?: Record<string, unknown>;
}

const IS_PROD = typeof window !== "undefined"
  ? window.location.hostname !== "localhost"
  : process.env.NODE_ENV === "production";

/**
 * Report an error with context.
 *
 * @example
 * reportError(err, { component: "AiChatClient", action: "handleSendMessage", userId });
 */
export function reportError(
  err: unknown,
  context: ErrorContext = {},
  severity: ErrorSeverity = "error"
): void {
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;

  const structured = {
    severity,
    message,
    timestamp: new Date().toISOString(),
    ...context,
    stack,
  };

  if (!IS_PROD) {
    // Dev: rich console output
    const style =
      severity === "fatal" || severity === "error"
        ? "color: #ef4444; font-weight: bold"
        : "color: #f59e0b";
    console.group(`%c[${severity.toUpperCase()}] ${context.component ?? "App"}`, style);
    console.error(message);
    if (context.action) console.log("Action:", context.action);
    if (context.extra) console.log("Extra:", context.extra);
    if (stack) console.log("Stack:", stack);
    console.groupEnd();
  } else {
    // Production: single JSON line (easy to grep in server logs / pipe to Sentry)
    console.error(JSON.stringify(structured));
    // TODO: Replace with Sentry when DSN is configured:
    // import * as Sentry from "@sentry/nextjs";
    // Sentry.captureException(err, { extra: context });
  }
}

/**
 * Report a non-critical warning.
 */
export function reportWarning(message: string, context: ErrorContext = {}): void {
  if (!IS_PROD) {
    console.warn(`[WARN] ${context.component ?? "App"}: ${message}`, context.extra ?? "");
  }
}

/**
 * Create a component-scoped logger.
 *
 * @example
 * const log = createLogger("AiChatClient", userId);
 * log.error(err, "handleSendMessage");
 */
export function createLogger(component: string, userId?: string) {
  return {
    error: (err: unknown, action?: string, extra?: Record<string, unknown>) =>
      reportError(err, { component, userId, action, extra }),
    warn: (message: string, extra?: Record<string, unknown>) =>
      reportWarning(message, { component, userId, extra }),
    info: (message: string, extra?: Record<string, unknown>) => {
      if (!IS_PROD) console.info(`[INFO] ${component}: ${message}`, extra ?? "");
    },
  };
}
