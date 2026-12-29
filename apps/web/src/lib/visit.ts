'use client';

const KEY = 'doulisha.visit';

/** True when funnel statistics are on (F-04). */
export const analyticsOn = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);

/** Random id for this browser tab, forgotten when it closes. No cookie, no account. */
export function visitId(): string | null {
  if (!analyticsOn) return null;
  try {
    let id = sessionStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Storage can be unavailable (private mode): this visit is not counted.
    return null;
  }
}
