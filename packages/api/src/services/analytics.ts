import type { ServiceDeps, TrackedEvent } from '../deps';

/** Reports a funnel step (F-04). Statistics never break or slow down the action they describe. */
export function track(deps: Pick<ServiceDeps, 'track'>, event: TrackedEvent) {
  try {
    deps.track?.(event);
  } catch (error) {
    console.error('track:', error);
  }
}

/** Random id of a browser tab's visit, sent by the web app; anything else is ignored. */
export function readVisit(headers: Headers): string | null {
  const value = headers.get('x-doulisha-visit') ?? '';
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value) ? value : null;
}
