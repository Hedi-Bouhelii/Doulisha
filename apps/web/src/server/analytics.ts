import 'server-only';

import { createHmac } from 'node:crypto';

import type { TrackedEvent } from '@doulisha/api';
import { after } from 'next/server';

import type { ServerEnv } from '@/env';

/**
 * Funnel events for PostHog (F-04), sent by our server: no script, no cookie
 * and no address of the visitor. People appear as a keyed hash of their
 * account id, or as the random id of a browser tab. Null without a key.
 */
export function createTracker(env: ServerEnv): ((event: TrackedEvent) => void) | undefined {
  const apiKey = env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) return undefined;
  const person = (userId: string) =>
    createHmac('sha256', env.BETTER_AUTH_SECRET)
      .update(`analytics:${userId}`)
      .digest('hex')
      .slice(0, 32);

  const send = async (event: string, distinctId: string, properties: Record<string, unknown>) => {
    try {
      const response = await fetch(`${env.NEXT_PUBLIC_POSTHOG_HOST}/i/v0/e/`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          event,
          distinct_id: distinctId,
          timestamp: new Date().toISOString(),
          // The request comes from our server: its address says nothing about the visitor.
          properties: { ...properties, $ip: null, $geoip_disable: true },
        }),
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) console.error(`PostHog answered ${response.status}`);
    } catch (error) {
      console.error('PostHog:', error);
    }
  };

  return ({ name, by, eventId, detail, source, visit }) => {
    const id = 'userId' in by ? person(by.userId) : by.visit;
    after(async () => {
      // Joins what the tab did before booking with the buyer's account.
      if (visit && 'userId' in by) await send('$identify', id, { $anon_distinct_id: visit });
      if (name) {
        await send(name, id, {
          ...(eventId && { event_id: eventId }),
          ...(detail && { detail }),
          ...(source && { source }),
        });
      }
    });
  };
}
