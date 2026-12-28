import type { captureRouterTransitionStart } from '@sentry/nextjs';

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
const parsedRate = Number(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? 0.1);
const tracesSampleRate =
  Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 1 ? parsedRate : 0.1;

// Loaded on its own, and only when a DSN is set: without one no visitor downloads it.
// ponytail: an error in the moment before it has loaded is not reported; import it directly if that matters.
const sentry = dsn
  ? import('@sentry/nextjs').then((Sentry) => {
      if (!Sentry.isInitialized()) Sentry.init({ dsn, tracesSampleRate });
      return Sentry;
    })
  : null;
sentry?.catch(() => {}); // blocked or offline: the site works without it

export const onRouterTransitionStart: typeof captureRouterTransitionStart = (...args) => {
  void sentry?.then((Sentry) => Sentry.captureRouterTransitionStart(...args)).catch(() => {});
};
