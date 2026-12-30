import { schema, type Executor } from '@doulisha/db';
import { toTunisInput } from '@doulisha/i18n';
import { eq, sql } from 'drizzle-orm';

import type { GoogleMaps } from '../google-maps';

/** Price of one call in millionths of a dollar, before the free monthly amounts (December 2026). */
const COST_MICROS = {
  search: 35_000,
  details: 20_000,
  reviews: 25_000,
  photo: 7_000,
  geocode: 5_000,
  suggest: 2_830,
} as const;
export type GoogleCallKind = keyof typeof COST_MICROS;

export function costMicros(rows: { kind: string; count: number }[]): number {
  return rows.reduce(
    (sum, { kind, count }) => sum + (COST_MICROS[kind as GoogleCallKind] ?? 0) * count,
    0,
  );
}

/**
 * Asks Google when its key is set and today's budget is not spent. Null in
 * every other case, a failure included: the caller then uses our own catalog.
 */
export async function askGoogle<T>(
  db: Executor,
  maps: GoogleMaps | undefined,
  kind: GoogleCallKind,
  ask: (maps: GoogleMaps) => Promise<T>,
  now = new Date(),
): Promise<T | null> {
  if (!maps) return null;
  const c = schema.googleCalls;
  const day = toTunisInput(now).slice(0, 10);
  const spent = await db.select().from(c).where(eq(c.day, day));
  if (costMicros(spent) + COST_MICROS[kind] > maps.dailyBudgetUsd * 1_000_000) {
    console.warn(`google maps: the budget of ${day} is spent`);
    return null;
  }
  await db
    .insert(c)
    .values({ day, kind, count: 1 })
    .onConflictDoUpdate({ target: [c.day, c.kind], set: { count: sql`${c.count} + 1` } });
  try {
    return await ask(maps);
  } catch (error) {
    // Its message never holds the key, the search or a position.
    console.error(`google maps, ${kind}:`, error instanceof Error ? error.message : 'failed');
    return null;
  }
}
