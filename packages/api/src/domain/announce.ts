import type { schema } from '@doulisha/db';

type EventRow = typeof schema.events.$inferSelect;
type Announced = NonNullable<EventRow['announced']>;
type Facts = Pick<EventRow, 'startsAt' | 'venueName' | 'address' | 'city'>;

const factsOf = (event: Facts): Announced => ({
  startsAt: event.startsAt.toISOString(),
  venueName: event.venueName,
  address: event.address,
  city: event.city,
});

/**
 * What participants were last told, kept while it differs from the event
 * (F-05). The editor saves every keystroke, so changes are gathered here and
 * announced once; undoing a change leaves nothing to announce. Undefined: keep
 * what is stored.
 */
export function pendingAnnouncement(
  before: Facts & Pick<EventRow, 'announced' | 'status' | 'placesTaken'>,
  after: Facts,
): Announced | null | undefined {
  if (before.status !== 'published' && before.status !== 'full') return undefined;
  const told = before.announced ?? factsOf(before);
  const now = factsOf(after);
  const same = (Object.keys(now) as (keyof Announced)[]).every(
    (key) => (told[key] ?? '') === (now[key] ?? ''),
  );
  if (same) return null;
  return before.announced ?? (before.placesTaken > 0 ? told : null);
}
