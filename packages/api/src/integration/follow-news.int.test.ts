/**
 * Integration test on a real database: followers hear about new trips
 * (SOC-01): once per trip, one e-mail a day, and only who wants them.
 *
 * Run with `pnpm --filter @doulisha/api test:integration` (needs DATABASE_URL,
 * refuses the production branch). It creates its own events and cleans up.
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';

import type { FollowNews } from '../deps';
import type { Actor } from '../permissions';
import { newsEmailsOn, setNewsEmails, tellFollowers } from '../services/follow-news';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const run = `it-news-${Date.now()}`;
const userIds: string[] = [];
let profileId: string;
let ownerId: string;
let events = 0;

async function createUser(name: string, values: Partial<typeof schema.users.$inferInsert> = {}) {
  const [user] = await db
    .insert(schema.users)
    .values({
      name,
      email: `${run}-${userIds.length}@example.test`,
      emailVerified: true,
      ...values,
    })
    .returning();
  userIds.push(user!.id);
  return user!;
}
const follow = (followerId: string, createdAt = new Date(Date.now() - 2 * DAY)) =>
  db
    .insert(schema.follows)
    .values({ followerId, targetType: 'organizer', targetId: profileId, createdAt });

async function publish(values: Partial<typeof schema.events.$inferInsert> = {}) {
  const [template] = await db.select().from(schema.templates).limit(1);
  const title = `${run}-${events++}`;
  await db.insert(schema.events).values({
    slug: title,
    title,
    creatorId: ownerId,
    organizerProfileId: profileId,
    templateId: template!.id,
    categoryId: template!.categoryId,
    model: 'ticketed',
    status: 'published',
    startsAt: new Date(Date.now() + 20 * DAY),
    publishedAt: new Date(Date.now() - HOUR),
    venueName: 'Secret',
    city: 'Zaghouan',
    registrationType: 'free_rsvp',
    ...values,
  });
  return title;
}

/** Runs the job; only this test's members count, others may live in the database. */
async function tell(now = new Date(), broken = false) {
  const sent: FollowNews[] = [];
  await tellFollowers(
    db,
    {
      sendNews: (news) => {
        if (!news.to.startsWith(run)) return Promise.reject(new Error('not of this test'));
        if (broken) return Promise.reject(new Error('refused'));
        sent.push(news);
        return Promise.resolve();
      },
    },
    now,
  );
  return sent;
}
const titles = (sent: FollowNews[]) =>
  sent.map((news) => [news.to, news.trips.map((trip) => trip.title)] as const).sort();

beforeAll(async () => {
  ownerId = (await createUser('Owner')).id;
  const [profile] = await db
    .insert(schema.organizerProfiles)
    .values({ ownerUserId: ownerId, slug: run, name: run, legalStatus: 'independent' })
    .returning();
  profileId = profile!.id;
});

afterAll(async () => {
  await db.delete(schema.events).where(eq(schema.events.creatorId, ownerId));
  await db.delete(schema.organizerProfiles).where(eq(schema.organizerProfiles.id, profileId));
  await db.delete(schema.users).where(inArray(schema.users.id, userIds));
});

it('tells each follower once about each new public trip, one e-mail a day', async () => {
  const amel = await createUser('Amel');
  const silent = await createUser('Silent');
  const unproved = await createUser('Unproved', { emailVerified: false });
  const phone = await createUser('Phone', { email: `${run}@phone.doulisha.invalid` });
  const late = await createUser('Late');
  for (const user of [amel, silent, unproved, phone]) await follow(user.id);
  await follow(late.id, new Date());
  const actor: Actor = { userId: silent.id, roles: [], isAnonymous: false };
  expect(await newsEmailsOn(db, actor)).toBe(true);
  await setNewsEmails(db, silent.id, false);
  expect(await newsEmailsOn(db, actor)).toBe(false);

  const first = await publish({ startsAt: new Date(Date.now() + 9 * DAY) });
  await publish({ visibility: 'unlisted' });
  await publish({ visibility: 'private' });
  await publish({ status: 'draft', publishedAt: null });
  await publish({ hiddenAt: new Date() });
  await publish({ publishedAt: new Date(Date.now() - 10 * DAY) });

  // A refused e-mail is tried again.
  expect(await tell(new Date(), true)).toEqual([]);
  const [news, ...others] = await tell();
  expect(others).toEqual([]);
  expect(news).toMatchObject({ to: amel.email, locale: 'fr', more: 0 });
  expect(news!.trips).toMatchObject([{ title: first, organizer: run, city: 'Zaghouan' }]);
  expect(JSON.stringify(news)).not.toContain('Secret');

  // Later the same day: Amel had her e-mail, the trip waits for tomorrow.
  const second = await publish({ publishedAt: new Date() });
  expect(titles(await tell())).toEqual([[late.email, [second]]]);
  expect(titles(await tell(new Date(Date.now() + DAY)))).toEqual([[amel.email, [second]]]);
  expect(await tell(new Date(Date.now() + 2 * DAY))).toEqual([]);

  // A member who is gone, from an old e-mail.
  await setNewsEmails(db, '00000000-0000-4000-8000-000000000000', false);
});
