import type { Instrumentation } from 'next';

import { reportError } from '@/lib/report-error';

/** Errors of pages, route handlers and server actions go to Sentry (F-04). */
export const onRequestError: Instrumentation.onRequestError = async (error) => {
  if (process.env.NEXT_RUNTIME === 'nodejs') await reportError(error);
};
