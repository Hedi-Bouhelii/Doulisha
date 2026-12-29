import { errorReportsOn, reportError } from '@/lib/report-error';

/**
 * Unhandled browser errors go to Sentry (F-04). Its code is large for a phone
 * on 4G, so it loads with the first error, then listens by itself.
 */
if (errorReportsOn) {
  const first = (event: ErrorEvent | PromiseRejectionEvent) => {
    window.removeEventListener('error', first);
    window.removeEventListener('unhandledrejection', first);
    void reportError('reason' in event ? event.reason : (event.error ?? event.message));
  };
  window.addEventListener('error', first);
  window.addEventListener('unhandledrejection', first);
}
