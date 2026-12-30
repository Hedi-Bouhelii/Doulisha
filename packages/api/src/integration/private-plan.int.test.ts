/**
 * Integration test on a real database: the plan of a private event (INV-04).
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own data and cleans up.
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { ServiceDeps } from '../deps';
import type { Actor } from '../permissions';
import {
  createQuickPrivateEvent,
  getInvitation,
  respondToInvitation,
  setEventPlan,
} from '../services/invitations';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));
const deps: Pick<ServiceDeps, 'storage'> = {
  storage: {
    id: 'local',
    createUpload: () => Promise.reject(new Error('unused')),
    publicUrl: (key) => `/uploads/${key}`,
  },
};

const run = `it-plan-${Date.now()}`;
const userIds: string[] = [];
const placeIds: string[] = [];
const member = (userId: string): Actor => ({ userId, roles: ['participant'], isAnonymous: false });
let host: Actor;
let guest: Actor;
const startsAt = new Date(Date.now() + 3 * 86_400_000);
const event = {
  templateKey: 'private_gathering' as const,
  title: run,
  startsAt,
  locationHiddenUntilBooking: false,
};

beforeAll(async () => {
  const users = await db
    .insert(schema.users)
    .values(
      ['host', 'guest'].map((name) => ({ name, email: `${run}-${name}@test.doulisha.invalid` })),
    )
    .returning();
  userIds.push(...users.map((u) => u.id));
  host = member(userIds[0]!);
  guest = member(userIds[1]!);
  const places = await db
    .insert(schema.places)
    .values(
      ['Temple', 'Belvédère'].map((name, i) => ({
        osmType: 'node' as const,
        // Ids no real place has.
        osmId: -(Date.now() + i),
        category: 'culture' as const,
        kind: 'historic_site',
        name: `${name} ${run}`,
        location: { lat: 36.4 + i / 100, lng: 10.14 },
        governorate: 'TN-22',
        lastSeenAt: new Date(),
      })),
    )
    .returning();
  placeIds.push(...places.map((p) => p.id));
});

afterAll(async () => {
  await db.delete(schema.events).where(inArray(schema.events.creatorId, userIds));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
  await db.delete(schema.places).where(inArray(schema.places.id, placeIds));
});

const stop = (title: string, placeId: string | null = null) => ({ title, placeId, startsAt: null });

describe('the plan of a private event (INV-04)', () => {
  it('comes with positions, and only the host edits it', async () => {
    const { eventId, token } = await createQuickPrivateEvent(
      db,
      deps,
      host,
      {
        ...event,
        placeId: placeIds[0],
        stops: [stop('Le temple', placeIds[0]), stop('La vue', placeIds[1]), stop('Un café')],
      },
      'fr',
    );
    const seen = await getInvitation(db, guest, token);
    expect(seen.point).toMatchObject({ lat: 36.4, fromCatalog: true });
    expect(seen.plan.map((s) => [s.title, s.point?.lat ?? null])).toEqual([
      ['Le temple', 36.4],
      ['La vue', 36.41],
      ['Un café', null],
    ]);

    const stops = [{ ...stop('Un café'), startsAt }, stop('La vue', placeIds[1])];
    await expect(setEventPlan(db, guest, { eventId, stops }, 'fr')).rejects.toThrow(
      'errors.forbidden',
    );
    await setEventPlan(db, host, { eventId, stops }, 'fr');
    const { plan } = await getInvitation(db, guest, token);
    expect(plan.map((s) => [s.title, s.startsAt])).toEqual([
      ['Un café', startsAt],
      ['La vue', null],
    ]);
  });

  it('stays hidden with the address until a guest says they are going', async () => {
    const { token } = await createQuickPrivateEvent(
      db,
      deps,
      host,
      {
        ...event,
        locationHiddenUntilBooking: true,
        placeId: placeIds[0],
        stops: [stop('Le temple', placeIds[0])],
      },
      'fr',
    );
    const before = await getInvitation(db, guest, token);
    expect(before).toMatchObject({ point: null, plan: [], addressHidden: true });
    await respondToInvitation(db, guest, { token, status: 'going', plusOnes: 0 });
    const after = await getInvitation(db, guest, token);
    expect(after.plan).toHaveLength(1);
    expect(after.point).not.toBeNull();
  });

  it('keeps the words of a stop whose place left the catalog', async () => {
    const { eventId, token } = await createQuickPrivateEvent(
      db,
      deps,
      host,
      { ...event, stops: [stop('La vue', placeIds[1])] },
      'fr',
    );
    await db
      .update(schema.places)
      .set({ status: 'hidden' })
      .where(eq(schema.places.id, placeIds[1]!));
    await setEventPlan(db, host, { eventId, stops: [stop('La vue', placeIds[1])] }, 'fr');
    const { plan } = await getInvitation(db, host, token);
    expect(plan).toMatchObject([{ title: 'La vue', placeId: null, point: null }]);
  });
});
