/**
 * Integration test on a real database: the Planner shows only what the
 * database holds (cahier 3.8, R3 and R4), and answers quickly (R1).
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). Reads the places catalog when it is imported.
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { cityName, cityNames, GOVERNORATES, locales } from '@doulisha/i18n';
import {
  BUDGETS,
  INTENT_ACTIVITIES,
  LEVELS,
  PLANNER_INTENTS,
  questionBank,
  readPlannerAnswers,
  REFINEMENTS,
  WHO,
} from '@doulisha/templates';
import { count, eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { distanceKm } from '../domain/planner-rank';
import type { Actor } from '../permissions';
import {
  deletePlan,
  getPlan,
  listPlans,
  loadQuestionBank,
  plannerResults,
  savePlan,
  sharePlan,
  wantTrip,
  type PlannerResults,
} from '../services/planner';
import { placeName } from '../services/places';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));

const run = `it-planner-${Date.now()}`;
const HIDDEN = { lat: 36.3712, lng: 10.1234 };
let userId = '';
let hidden: typeof schema.events.$inferSelect;
let catalog = 0;

beforeAll(async () => {
  const [user] = await db
    .insert(schema.users)
    .values({ name: 'Organizer', email: `${run}@phone.doulisha.invalid` })
    .returning();
  userId = user!.id;
  const [template] = await db.select().from(schema.templates).limit(1);
  const values = {
    creatorId: userId,
    templateId: template!.id,
    categoryId: template!.categoryId,
    model: 'group_trip' as const,
    status: 'published' as const,
    startsAt: new Date(Date.now() + 5 * 86_400_000),
    city: 'Zaghouan',
    registrationType: 'free_rsvp' as const,
    activity: 'hiking' as const,
    level: 'easy' as const,
    location: HIDDEN,
  };
  [hidden] = (await db
    .insert(schema.events)
    .values({ ...values, slug: run, title: run, locationHiddenUntilBooking: true })
    .returning()) as [typeof hidden];
  await db
    .insert(schema.events)
    .values({ ...values, slug: `${run}-private`, title: `${run} privé`, visibility: 'private' });
  const [row] = await db.select({ n: count() }).from(schema.places);
  catalog = row!.n;
});

afterAll(async () => {
  await db.delete(schema.events).where(eq(schema.events.creatorId, userId));
  await db.delete(schema.users).where(eq(schema.users.id, userId));
});

/** Every session is reproducible: a failure can be run again. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

/** Compares everything shown with the rows it claims to come from. */
async function expectGrounded(results: PlannerResults, locale: 'ar' | 'fr' | 'en') {
  const { trips, places, plan, center } = results;
  const shownPlaces = [...places, ...(plan?.stops ?? [])];
  const eventIds = trips.map((t) => t.event.id);
  const [events, rows] = await Promise.all([
    eventIds.length
      ? db.select().from(schema.events).where(inArray(schema.events.id, eventIds))
      : [],
    shownPlaces.length
      ? db
          .select()
          .from(schema.places)
          .where(
            inArray(
              schema.places.id,
              shownPlaces.map((p) => p.id),
            ),
          )
      : [],
  ]);
  for (const { event, reasons, point } of trips) {
    const row = events.find((e) => e.id === event.id)!;
    expect(row).toMatchObject({ visibility: 'public', deletedAt: null, hiddenAt: null });
    expect(event).toMatchObject({
      title: row.title,
      startsAt: row.startsAt,
      priceFromMillimes: row.priceFromMillimes,
      city: row.city,
      placesTaken: row.placesTaken,
    });
    for (const reason of reasons) {
      if (reason.code === 'free') expect(row.priceFromMillimes ?? 0).toBe(0);
      if (reason.code === 'level') expect(row.level).toBe(reason.level);
      if (reason.code === 'placesLeft') {
        expect(reason.count).toBe(row.capacity! - row.placesTaken);
      }
      if (reason.code === 'distance') {
        expect(Math.abs(distanceKm(center!, point!) - reason.km)).toBeLessThan(1);
      }
    }
  }
  for (const place of shownPlaces) {
    const row = rows.find((p) => p.id === place.id)!;
    expect(row.status).not.toBe('hidden');
    expect(row.missingSince).toBeNull();
    expect(place).toMatchObject({
      name: placeName(row, locale),
      kind: row.kind,
      point: row.location,
    });
    expect(place.governorate).toBe(cityName(GOVERNORATES[row.governorate]!, locale));
  }
  for (const { reasons, id } of places) {
    const { tags } = rows.find((p) => p.id === id)!;
    const codes = reasons.map((r) => r.code);
    if (codes.includes('free')) expect(tags.fee).toBe('no');
    if (codes.includes('famous')) expect(tags.wikidata ?? tags.wikipedia).toBeTruthy();
  }
  if (plan?.trip) expect(eventIds).toContain(plan.trip.id);
}

describe('Planner results', () => {
  it('invent nothing in 50 sessions (R3), and take less than 2 s (R1)', async () => {
    const next = random(20_270_101);
    const pick = <T>(list: readonly T[]) => list[Math.floor(next() * list.length)]!;
    const maybe = <T>(list: readonly T[]) => (next() < 0.6 ? pick(list) : undefined);
    const times: number[] = [];
    for (let i = 0; i < 50; i++) {
      const intent = pick(PLANNER_INTENTS);
      const locale = pick(locales);
      const answers = readPlannerAnswers({
        intent,
        activity: intent === 'surprise' ? undefined : maybe(INTENT_ACTIVITIES[intent]),
        when: maybe(['today', 'tomorrow', 'weekend']),
        who: maybe(WHO),
        level: maybe(LEVELS),
        budget: maybe(BUDGETS),
        area: maybe(cityNames('fr')),
        radiusKm: maybe([3, 15, 50]),
        refine: next() < 0.3 ? [pick(REFINEMENTS)] : [],
      });
      const start = performance.now();
      const results = await plannerResults(db, {}, locale, { answers });
      times.push(performance.now() - start);
      await expectGrounded(results, locale);
    }
    expect(Math.max(...times)).toBeLessThan(2000);
  });

  it('always has somewhere to go, even far from everything (R4)', async (test) => {
    if (catalog === 0) return test.skip();
    for (const intent of PLANNER_INTENTS) {
      const answers = readPlannerAnswers({ intent, area: 'Ben Gardane', radiusKm: 3 });
      const { places } = await plannerResults(db, {}, 'fr', { answers });
      expect(places.length, intent).toBeGreaterThan(0);
    }
  });

  it('never tell where a trip with a hidden address is, nor show a private one', async () => {
    const answers = readPlannerAnswers({
      activity: 'hiking',
      level: 'easy',
      budget: 'free',
      area: 'Zaghouan',
      radiusKm: 3,
      refine: ['closer', 'easier', 'cheaper'],
    });
    const results = await plannerResults(db, {}, 'fr', { answers });
    const mine = results.trips.find((t) => t.event.id === hidden.id);
    expect(mine).toBeDefined();
    expect(mine!.point).not.toEqual(HIDDEN);
    expect(JSON.stringify(results)).not.toContain(String(HIDDEN.lat));
    expect(JSON.stringify(results)).not.toContain('privé');
  });

  it('uses the position only when the visitor chose it', async () => {
    const position = { lat: 36.8, lng: 10.18 };
    const at = (area?: string) =>
      plannerResults(db, {}, 'fr', {
        answers: readPlannerAnswers({ intent: 'nature', area }),
        position,
      });
    expect((await at('here')).center).toEqual(position);
    expect((await at()).center).toBeNull();
    expect((await at('Sfax')).center!.lat).toBeCloseTo(34.7, 1);
  });

  it('reads the questions admins edited, and leaves out what it cannot understand', async () => {
    const bank = await loadQuestionBank(db);
    expect(bank.map((q) => q.key)).toEqual(
      expect.arrayContaining(questionBank.filter((q) => q.field === 'area').map((q) => q.key)),
    );
  });
});

describe('saved plans (REC-06, R7)', () => {
  const answers = readPlannerAnswers({ activity: 'hiking', area: 'here', radiusKm: 15 });
  const owner = (): Actor => ({ userId, roles: ['participant'], isAnonymous: false });
  const save = (share: boolean) =>
    savePlan(db, {}, owner(), { answers, placeIds: [], eventId: hidden.id, share }, 'fr');

  it('open for their owner only, until they are shared, and never say where the owner was', async () => {
    const { id } = await save(false);
    await expect(getPlan(db, {}, 'fr', null, id)).rejects.toThrow('errors.notFound');
    const mine = await getPlan(db, {}, 'fr', owner(), id);
    expect(mine).toMatchObject({ isOwner: true, shared: false, trip: { state: 'open' } });
    expect(mine.answers).toMatchObject({ intent: 'nature', activity: 'hiking' });
    expect(mine.answers.area).toBeUndefined();

    await sharePlan(db, owner(), id);
    const read = await getPlan(db, {}, 'ar', null, id);
    expect(read).toMatchObject({ isOwner: false, shared: true });
    // The hidden address of the trip stays hidden here too.
    expect(JSON.stringify(read)).not.toContain(String(HIDDEN.lat));
    expect((await listPlans(db, owner())).map((plan) => plan.id)).toContain(id);

    await deletePlan(db, owner(), id);
    await expect(getPlan(db, {}, 'fr', owner(), id)).rejects.toThrow('errors.notFound');
  });

  it('follow the trip: cancelled is said, taken off the site disappears', async () => {
    const { id } = await save(true);
    const set = (values: Partial<typeof schema.events.$inferInsert>) =>
      db.update(schema.events).set(values).where(eq(schema.events.id, hidden.id));
    await set({ status: 'cancelled' });
    expect((await getPlan(db, {}, 'fr', null, id)).trip?.state).toBe('cancelled');
    await set({ status: 'published', hiddenAt: new Date() });
    expect((await getPlan(db, {}, 'fr', null, id)).trip).toBeNull();
    await set({ hiddenAt: null });
  });

  it('belong to one member', async () => {
    const { id } = await save(false);
    const other: Actor = { ...owner(), userId: '00000000-0000-7000-8000-000000000000' };
    await expect(sharePlan(db, other, id)).rejects.toThrow('errors.notFound');
    await deletePlan(db, other, id);
    expect((await getPlan(db, {}, 'fr', owner(), id)).shared).toBe(false);
  });

  it('keep a wish once per member, without the position', async () => {
    await wantTrip(db, {}, owner(), answers, 'fr');
    await wantTrip(db, {}, owner(), { ...answers, refine: ['closer'] }, 'fr');
    const rows = await db
      .select()
      .from(schema.demandAlerts)
      .where(eq(schema.demandAlerts.userId, userId));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.answers.area).toBeUndefined();
  });
});
