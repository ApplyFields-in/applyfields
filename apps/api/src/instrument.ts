import * as Sentry from '@sentry/nestjs';

/**
 * Initializes Sentry error & trace monitoring for the NestJS API when `SENTRY_DSN` is set.
 * Safely no-ops in local/test environments without a DSN.
 */
export function initApiSentry(): boolean {
  const dsn = process.env.SENTRY_DSN?.trim();
  if (!dsn) return false;
  if (Sentry.isInitialized()) return true;

  const parsedRate = Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1);
  const tracesSampleRate =
    Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 1
      ? parsedRate
      : 0.1;

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate,
  });

  return true;
}

initApiSentry();
