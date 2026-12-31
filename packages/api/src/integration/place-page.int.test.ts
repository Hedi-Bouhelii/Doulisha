/**
 * Integration test on a real database: a place's page, what admins add to it,
 * reports about it, and planning around it (DSC-04, PLC-02).
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own places and cleans up.
 */
import { createHttpDb, schema, withTransaction } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { savePlaces } from '@doulisha/db/places';
import { anchorArea, readPlannerAnswers } from '@doulisha/templates';
import { placeDetailsSchema } from '@doulisha/validators';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { Actor } from '../permissions';
import { listUpcomingPublicEvents } from '../services/events';
import { answerReports, listReports, restoreReported } from '../services/moderation';
import {
  getPlaceForAdmin,
  getPlacePage,
  listPlacesForAdmin,
  placesForSitemap,
  updatePlace,
} from '../services/place-page';
import { findAnchor, getPlan, plannerResults, savePlan } from '../services/planner';
import { createReport } from '../services/reports';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const url = requireEnv('DATABASE_URL');
const db = createHttpDb(url);
const deps = {
  transaction: <T>(fn: Parameters<typeof withTransaction<T>>[1]) => withTransaction(url, fn),
};

const run = `it-place-${Date.now()}`;
/** Out at sea, north of the country: nothing of the real catalog is near. */
const SEA = { lat: 38.6, lng: 9.2 };
/** Negative ids: OpenStreetMap never uses them. */
const osmIds = [-101, -102];
const userIds: string[] = [];
let admin: Actor;
let otherAdmin: Actor;
let member: Actor;
let place = '';
let museum = '';
let hiddenTrip = '';

const nothing = {
  description: { ar: null, fr: null, en: null },
  access: [],
  parking: null,
  seasons: [],
  difficulty: null,
  shade: null,
  familyFriendly: null,
  feeMillimes: null,
  photoIds: [],
  photoCredit: null,
  status: 'imported' as const,
};

async function createUser(name: string, roles: Actor['roles'] = []): Promise<Actor> {
  const [user] = await db
    .insert(schema.users)
    .values({ name, email: `${run}-${userIds.length}@phone.doulisha.invalid` })
    .returning();
  userIds.push(user!.id);
  return { userId: user!.id, isAnonymous: false, roles };
}

async function photoOf(owner: Actor, purpose: 'place' | 'cover') {
  const [row] = await db
    .insert(schema.media)
    .values({
      ownerId: owner.userId,
      kind: 'image',
      bucket: 'public',
      provider: 'local',
      key: `${run}-${owner.userId}-${purpose}`,
      purpose,
      width: 1600,
      height: 1200,
    })
    .returning();
  return row!.id;
}

beforeAll(async () => {
  admin = await createUser('Admin', ['admin']);
  otherAdmin = await createUser('Other admin', ['admin']);
  member = await createUser('Member');
  const rows = await db
    .insert(schema.places)
    .values([
      {
        osmType: 'node',
        osmId: osmIds[0]!,
        category: 'nature',
        kind: 'cave',
        name: `${run} grotte`,
        nameFr: `${run} grotte`,
        location: SEA,
        governorate: 'TN-23',
        tags: { opening_hours: 'Mo-Fr 08:00-17:00', website: 'grotte.example.tn', fee: 'yes' },
        lastSeenAt: new Date(),
      },
      {
        osmType: 'node',
        osmId: osmIds[1]!,
        category: 'culture',
        kind: 'museum',
        name: `${run} musée`,
        location: { lat: SEA.lat + 0.05, lng: SEA.lng },
        governorate: 'TN-23',
        tags: { website: 'javascript:alert(1)' },
        lastSeenAt: new Date(),
      },
    ])
    .returning({ id: schema.places.id });
  [place, museum] = rows.map((row) => row.id) as [string, string];
  const [template] = await db.select().from(schema.templates).limit(1);
  const [event] = await db
    .insert(schema.events)
    .values({
      creatorId: member.userId,
      templateId: template!.id,
      categoryId: template!.categoryId,
      model: 'group_trip',
      status: 'published',
      slug: run,
      title: run,
      startsAt: new Date(Date.now() + 5 * 86_400_000),
      city: 'Bizerte',
      registrationType: 'free_rsvp',
      location: { lat: SEA.lat + 0.03, lng: SEA.lng + 0.03 },
      locationHiddenUntilBooking: true,
    })
    .returning({ id: schema.events.id });
  hiddenTrip = event!.id;
});

afterAll(async () => {
  await db.delete(schema.reports).where(inArray(schema.reports.targetId, [place, museum]));
  await db.delete(schema.events).where(eq(schema.events.id, hiddenTrip));
  await db.delete(schema.places).where(inArray(schema.places.osmId, osmIds));
  await db.delete(schema.media).where(inArray(schema.media.ownerId, userIds));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

describe('the page of a place', () => {
  it('shows what mappers wrote and what is around', async () => {
    const page = await getPlacePage(db, 'fr', place);
    expect(page).toMatchObject({
      name: `${run} grotte`,
      verified: false,
      description: null,
      details: null,
      facts: {
        openingHours: 'Mo-Fr 08:00-17:00',
        website: 'https://grotte.example.tn/',
        fee: true,
        phone: null,
      },
    });
    expect(page.nearby.map(({ id }) => id)).toEqual([museum]);
    // Not an address of the web: never a link.
    expect((await getPlacePage(db, 'fr', museum)).facts.website).toBeNull();
    expect((await placesForSitemap(db, 'fr')).map(({ id }) => id)).not.toContain(place);
  });

  it('shows what the team adds, which the import leaves alone', async () => {
    const photo = await photoOf(admin, 'place');
    const details = placeDetailsSchema.parse({
      ...nothing,
      description: { ar: '', fr: 'Une grotte fraîche.', en: '' },
      access: ['foot', 'car'],
      feeMillimes: 5000,
      photoIds: [photo],
      status: 'verified',
    });
    await updatePlace(deps, admin, place, details);
    // Someone else of the team can save again without owning the photo.
    await updatePlace(deps, otherAdmin, place, { ...details, familyFriendly: true });

    const page = await getPlacePage(db, 'ar', place);
    expect(page).toMatchObject({
      verified: true,
      description: { text: 'Une grotte fraîche.', language: 'fr' },
      details: { access: ['car', 'foot'], feeMillimes: 5000, familyFriendly: true },
    });
    expect(page.photos).toHaveLength(1);
    expect((await placesForSitemap(db, 'fr')).map(({ id }) => id)).toContain(place);
    expect(await listPlacesForAdmin(db, 'fr', `${run} grotte`)).toMatchObject([
      { id: place, photos: 1, described: true, status: 'verified' },
    ]);

    const [before] = await db.select().from(schema.places).where(eq(schema.places.id, place));
    await withTransaction(url, (tx) =>
      savePlaces(
        tx,
        [
          {
            osmType: before!.osmType,
            osmId: before!.osmId,
            category: before!.category,
            kind: before!.kind,
            name: `${run} grotte renommée`,
            nameAr: null,
            nameFr: null,
            nameEn: null,
            location: before!.location,
            governorate: before!.governorate,
            tags: before!.tags,
          },
        ],
        { complete: false, startedAt: new Date() },
      ),
    );
    expect(await getPlacePage(db, 'fr', place)).toMatchObject({
      name: `${run} grotte renommée`,
      description: { text: 'Une grotte fraîche.' },
      verified: true,
    });
  });

  it('takes only photos the admin uploaded for places', async () => {
    const theirs = await photoOf(member, 'place');
    const cover = await photoOf(admin, 'cover');
    for (const photo of [theirs, cover]) {
      await expect(
        updatePlace(deps, admin, museum, { ...nothing, photoIds: [photo] }),
      ).rejects.toThrow('errors.forbidden');
    }
    expect((await getPlaceForAdmin(db, 'fr', museum)).details).toBeNull();
  });
});

describe('planning around a place', () => {
  const answers = readPlannerAnswers({ intent: 'culture', activity: 'museum' });

  it('starts from the place, and a saved plan keeps only its town', async () => {
    const area = anchorArea('place', place);
    expect(await findAnchor(db, {}, 'fr', area)).toMatchObject({ kind: 'place', point: SEA });
    const found = await plannerResults(db, {}, 'fr', { answers: { ...answers, area } });
    expect(found.center).toEqual(SEA);
    expect(found.places[0]?.id).toBe(museum);
    expect(found.plan?.stops.map(({ id }) => id)).toEqual([place, museum]);

    const { id } = await savePlan(
      db,
      {},
      member,
      { answers: { ...answers, area }, placeIds: [museum], share: false },
      'fr',
    );
    expect((await getPlan(db, {}, 'fr', member, id)).answers.area).toBe('Bizerte');
  });

  it('uses the town of a trip whose address is given after booking', async () => {
    const anchor = await findAnchor(db, {}, 'fr', anchorArea('trip', hiddenTrip));
    expect(anchor?.point?.lat).toBeLessThan(37.5);
    expect(await findAnchor(db, {}, 'fr', anchorArea('trip', place))).toBeNull();
  });

  it('never finds a hidden address by asking closer and closer', async () => {
    const near = (lat: number, lng: number, radiusKm: number) =>
      listUpcomingPublicEvents(db, 'fr', { limit: 50, near: { lat, lng, radiusKm } }).then((all) =>
        all.some(({ id }) => id === hiddenTrip),
      );
    expect(await near(SEA.lat + 0.03, SEA.lng + 0.03, 1)).toBe(false);
    expect(await near(SEA.lat, SEA.lng, 30)).toBe(true);
  });
});

describe('a report about a place', () => {
  it('lets admins take it off the site and put it back as it was', async () => {
    const target = { targetType: 'place' as const, targetId: place };
    await createReport(db, member, { ...target, reason: 'closed' });
    const { open } = await listReports(db);
    expect(open.find((item) => item.targetId === place)).toMatchObject({
      removable: true,
      target: { href: `/places/${place}`, removed: false },
    });

    await answerReports(deps, admin, { ...target, remove: true });
    await expect(getPlacePage(db, 'fr', place)).rejects.toThrow('errors.notFound');
    expect(await findAnchor(db, {}, 'fr', anchorArea('place', place))).toBeNull();
    await expect(createReport(db, admin, { ...target, reason: 'closed' })).rejects.toThrow(
      'errors.notFound',
    );
    await restoreReported(db, target);
    expect((await getPlacePage(db, 'fr', place)).verified).toBe(true);
  });
});
