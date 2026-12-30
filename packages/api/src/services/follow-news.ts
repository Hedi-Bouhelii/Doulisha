import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import { isPlaceholderEmail } from '@doulisha/validators';
import { and, asc, eq, gt, inArray, isNull, sql } from 'drizzle-orm';

import type { FollowNews, ServiceDeps } from '../deps';
import { startOfTunisDay } from '../domain/dates';
import type { Actor } from '../permissions';
import { publicListingConditions } from './events';

const DAY = 86_400_000;
/** Older trips are no news: they are left out when e-mail starts working, or after an outage. */
const NEWS_DAYS = 3;
/** Trips named in one e-mail; the others are in the feed. */
const LISTED = 8;

const n = schema.followNotices;
const p = schema.notificationPreferences;
const preference = and(eq(p.type, 'new_trips'), eq(p.channel, 'email'));

/** Whether a member hears by e-mail about new trips of those they follow: yes, until they say no. */
export async function newsEmailsOn(db: Executor, actor: Actor) {
  const [row] = await db
    .select({ enabled: p.enabled })
    .from(p)
    .where(and(eq(p.userId, actor.userId), preference));
  return row?.enabled ?? true;
}

/** `userId` comes from the session, or from the signed link of an e-mail. */
export async function setNewsEmails(db: Executor, userId: string, enabled: boolean) {
  const [user] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.id, userId));
  // The account of an old e-mail may be gone: nothing to stop.
  if (!user) return;
  await db
    .insert(p)
    .values({ userId, type: 'new_trips', channel: 'email', enabled })
    .onConflictDoUpdate({
      target: [p.userId, p.type, p.channel],
      set: { enabled, updatedAt: new Date() },
    });
}

/**
 * SOC-01, once a day: one e-mail per member with the new public trips of the
 * organizers they follow. Each trip is told once, and nobody gets two e-mails
 * on a day, even when the job runs again. Returns how many people were told.
 */
export async function tellFollowers(
  db: Executor,
  deps: Pick<ServiceDeps, 'sendNews'>,
  now = new Date(),
): Promise<{ told: number; failures: number }> {
  const result = { told: 0, failures: 0 };
  if (!deps.sendNews) return result;
  const e = schema.events;
  const f = schema.follows;
  const o = schema.organizerProfiles;
  const rows = await db
    .select({
      userId: schema.users.id,
      email: schema.users.email,
      locale: schema.profiles.locale,
      trip: {
        id: e.id,
        slug: e.slug,
        title: e.title,
        startsAt: e.startsAt,
        city: e.city,
        organizer: o.name,
      },
    })
    .from(f)
    .innerJoin(o, and(eq(o.id, f.targetId), isNull(o.deletedAt)))
    .innerJoin(e, eq(e.organizerProfileId, o.id))
    .innerJoin(schema.users, eq(schema.users.id, f.followerId))
    .leftJoin(schema.profiles, eq(schema.profiles.userId, schema.users.id))
    .leftJoin(p, and(eq(p.userId, schema.users.id), preference))
    .where(
      and(
        eq(f.targetType, 'organizer'),
        ...publicListingConditions(now),
        gt(e.publishedAt, new Date(now.getTime() - NEWS_DAYS * DAY)),
        // What was there when they followed is what they saw.
        sql`${e.publishedAt} > ${f.createdAt}`,
        // Only an address they proved is theirs.
        eq(schema.users.emailVerified, true),
        sql`${p.enabled} is not false`,
        sql`not exists (select 1 from ${n} where ${n.userId} = ${schema.users.id}
          and (${n.eventId} = ${e.id} or ${n.createdAt} >= ${new Date(startOfTunisDay(now)).toISOString()}))`,
      ),
    )
    .orderBy(asc(e.startsAt));

  const people = new Map<string, FollowNews & { ids: string[] }>();
  for (const { userId, email, locale, trip } of rows) {
    if (isPlaceholderEmail(email)) continue;
    const news = people.get(userId) ?? {
      userId,
      to: email,
      locale: (locale ?? 'fr') as Locale,
      trips: [],
      more: 0,
      ids: [],
    };
    const { id, ...shown } = trip;
    news.ids.push(id);
    if (news.trips.length < LISTED) news.trips.push(shown);
    else news.more++;
    people.set(userId, news);
  }

  for (const { ids, ...news } of people.values()) {
    const claimed = await db
      .insert(n)
      .values(ids.map((eventId) => ({ userId: news.userId, eventId, createdAt: now })))
      .onConflictDoNothing()
      .returning({ eventId: n.eventId });
    // Another run is telling them.
    if (claimed.length < ids.length) continue;
    try {
      await deps.sendNews(news);
      result.told++;
    } catch (error) {
      await db.delete(n).where(and(eq(n.userId, news.userId), inArray(n.eventId, ids)));
      result.failures++;
      console.error('Follower news:', error instanceof Error ? error.message : 'failed');
    }
  }
  return result;
}
