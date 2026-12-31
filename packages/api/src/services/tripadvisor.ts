import { schema, type Executor } from '@doulisha/db';
import { toTunisInput, type Locale } from '@doulisha/i18n';
import type { TripadvisorList } from '@doulisha/templates';
import { eq, sql } from 'drizzle-orm';

import type { Point } from '../domain/planner-rank';
import type { TravelAdvisor, TripadvisorPlace } from '../travel-advisor';

/**
 * Asks Travel Advisor when it is on and the month still has these requests.
 * They are counted before they leave, in one statement, so two visitors never
 * share the last one. Null in every other case, a failure included: the caller
 * then uses our own catalog.
 */
export async function askTripadvisor<T>(
  db: Executor,
  client: TravelAdvisor | undefined,
  requests: number,
  ask: (client: TravelAdvisor) => Promise<T>,
  now = new Date(),
): Promise<T | null> {
  if (!client) return null;
  const c = schema.tripadvisorCalls;
  const month = toTunisInput(now).slice(0, 7);
  const [counted] =
    requests > client.monthlyLimit
      ? []
      : await db
          .insert(c)
          .values({ month, count: requests })
          .onConflictDoUpdate({
            target: c.month,
            set: { count: sql`${c.count} + ${requests}` },
            setWhere: sql`${c.count} + ${requests} <= ${client.monthlyLimit}
              and (${c.remaining} is null or ${c.resetsAt} <= ${now.toISOString()}::timestamptz
                or ${c.remaining} >= ${requests})`,
          })
          .returning({ count: c.count });
  if (!counted) {
    console.warn(`travel advisor: the quota of ${month} is spent`);
    return null;
  }
  let answer: T | null = null;
  try {
    answer = await ask(client);
  } catch (error) {
    // Its message never holds the key, the search or a position.
    console.error('travel advisor:', error instanceof Error ? error.message : 'failed');
  }
  const quota = client.quota();
  if (quota) await db.update(c).set(quota).where(eq(c.month, month));
  return answer;
}

/** One of each list in turn, each place once. */
function interleave(lists: TripadvisorPlace[][]): TripadvisorPlace[] {
  const byId = new Map<string, TripadvisorPlace>();
  for (let i = 0; i < Math.max(0, ...lists.map((list) => list.length)); i++) {
    for (const list of lists) {
      const place = list[i];
      if (place && !byId.has(place.id)) byId.set(place.id, place);
    }
  }
  return [...byId.values()];
}

/**
 * Places of these lists around a point, those with a position first. The
 * lists have none, so one more request looks around the first place.
 */
export async function searchTripadvisor(
  db: Executor,
  client: TravelAdvisor | undefined,
  locale: Locale,
  lists: readonly TripadvisorList[],
  around: { center: Point; radiusKm: number },
): Promise<TripadvisorPlace[] | null> {
  if (lists.length === 0) return null;
  const found = await askTripadvisor(db, client, lists.length, async (service) => {
    const answers = await Promise.allSettled(
      lists.map((list) => service.list(list, { ...around, locale })),
    );
    const good = answers.flatMap((each) => (each.status === 'fulfilled' ? [each.value] : []));
    if (good.length === 0) throw (answers[0] as PromiseRejectedResult).reason;
    return interleave(good);
  });
  if (!found) return null;
  // Without a photo or a rating it is mostly noise, and says less than our own catalog.
  const places = found.filter(({ photo, rating }) => photo !== null || rating !== null);
  const [first] = places;
  if (!first) return [];
  const near = await askTripadvisor(db, client, 1, (service) => service.nearby(first.id, locale));
  const points = new Map(near?.map(({ id, point }) => [id, point]));
  const located = places.map((place) => ({ ...place, point: points.get(place.id) ?? null }));
  return [...located.filter(({ point }) => point), ...located.filter(({ point }) => !point)];
}

/** One of their places, read again by its id: one request for a restaurant, two for an attraction. */
export async function readTripadvisorPlace(
  db: Executor,
  client: TravelAdvisor | undefined,
  locale: Locale,
  id: string,
): Promise<TripadvisorPlace | null> {
  // The details of an attraction have no position; the places around it start with itself.
  const needsNearby = id.startsWith('attraction-');
  return askTripadvisor(db, client, needsNearby ? 2 : 1, async (service) => {
    const [details, nearby] = await Promise.allSettled([
      service.details(id, locale),
      needsNearby ? service.nearby(id, locale) : [],
    ]);
    const card =
      nearby.status === 'fulfilled' ? nearby.value.find((place) => place.id === id) : undefined;
    const place = details.status === 'fulfilled' ? details.value : null;
    if (place) {
      return {
        ...place,
        point: place.point ?? card?.point ?? null,
        photo: place.photo ?? card?.photo ?? null,
      };
    }
    if (!card && details.status === 'rejected') throw details.reason;
    return card ?? null;
  });
}
