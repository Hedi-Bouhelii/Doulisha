import type * as Sentry from '@sentry/nextjs';

import { scrubReport } from './scrub';

/** Public by design: it can only receive reports. Empty turns error reporting off (F-04). */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

export const errorReportsOn = Boolean(dsn);

let sentry: Promise<typeof Sentry> | undefined;

/** Loads Sentry once, and only when its address is set, so it costs nothing otherwise. */
function loadSentry() {
  if (!dsn) return undefined;
  sentry ??= import('@sentry/nextjs').then((loaded) => {
    loaded.init({
      dsn,
      environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
      // Errors only: no performance traces, no session replay, no personal data.
      // Since version 11 Sentry collects all of this unless told not to.
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
        databaseQueryData: false,
        queues: false,
        stackFrameVariables: false,
      },
      maxBreadcrumbs: 0,
      beforeSend: scrubReport,
    });
    return loaded;
  });
  return sentry;
}

/** Reports an unexpected error to Sentry. Never throws. */
export async function reportError(error: unknown): Promise<void> {
  try {
    const loaded = await loadSentry();
    if (!loaded) return;
    loaded.captureException(error);
    // Serverless functions stop after the response: send it now.
    await loaded.flush(2000);
  } catch (failure) {
    console.error('reportError:', failure);
  }
}
