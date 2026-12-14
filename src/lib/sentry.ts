import * as Sentry from '@sentry/react';

// Sentry DSN is a public/publishable key, safe to include in client code
// DSN loaded from environment variable (set via Cloud secrets)
const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN || '';

export function initSentry() {
  if (!SENTRY_DSN) {
    console.info('[Sentry] DSN not configured. Set your DSN in src/lib/sentry.ts');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration(),
    ],
    tracesSampleRate: 0.3,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    environment: import.meta.env.MODE,
  });
}

export { Sentry };
