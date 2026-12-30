import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { and, asc, count, desc, eq, inArray, isNull, ne, sql } from 'drizzle-orm';

import type { ServiceDeps } from '../deps';
import type { ReportTarget } from '../domain/wall-rules';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { publicListingConditions, textSearchCondition } from './events';
import { setPlaceHidden } from './place-page';

const r = schema.reports;
const e = schema.events;

/** What an admin can take off the site from a report; people are only looked into. */
export const REMOVABLE = ['event', 'post', 'comment', 'message', 'place', 'review'] as const;
type Removable = (typeof REMOVABLE)[number];
const isRemovable = (type: string): type is Removable =>
  (REMOVABLE as readonly string[]).includes(type);

export interface ReportedItem {
  targetType: (typeof r.$inferSelect)['targetType'];
  targetId: string;
  reports: { reason: string; details: string | null; reporter: string; createdAt: Date }[];
  /** What was reported; null when it no longer exists. */
  target: {
    text: string;
    author: string | null;
    /** Path on the site, without the language. */
    href: string | null;
    removed: boolean;
  } | null;
  removable: boolean;
}

/** TRS-01: reports waiting for an answer and the latest answered ones, one line per thing reported. */
export async function listReports(db: Executor) {
  const reporter = schema.users;
  const read = (open: boolean) =>
    db
      .select({ report: r, reporter: reporter.name })
      .from(r)
      .innerJoin(reporter, eq(reporter.id, r.reporterId))
      .where(open ? eq(r.status, 'open') : ne(r.status, 'open'))
      .orderBy(open ? asc(r.createdAt) : desc(r.handledAt))
      .limit(open ? 200 : 50);
  const [open, handled] = await Promise.all([read(true), read(false)]);
  const targets = await loadTargets(
    db,
    [...open, ...handled].map(({ report }) => report),
  );
  const group = (rows: typeof open) => {
    const items = new Map<string, ReportedItem>();
    for (const { report, reporter: name } of rows) {
      const key = `${report.targetType}:${report.targetId}`;
      const item = items.get(key) ?? {
        targetType: report.targetType,
        targetId: report.targetId,
        reports: [],
        target: targets.get(report.targetId) ?? null,
        removable: isRemovable(report.targetType),
      };
      item.reports.push({
        reason: report.reason,
        details: report.details,
        reporter: name,
        createdAt: report.createdAt,
      });
      items.set(key, item);
    }
    return [...items.values()];
  };
  const waiting = group(open);
  const keys = new Set(waiting.map((item) => item.targetId));
  return { open: waiting, handled: group(handled).filter((item) => !keys.has(item.targetId)) };
}

async function loadTargets(db: Executor, reports: (typeof r.$inferSelect)[]) {
  const found = new Map<string, NonNullable<ReportedItem['target']>>();
  const idsOf = (type: ReportTarget) => [
    ...new Set(reports.filter((x) => x.targetType === type).map((x) => x.targetId)),
  ];
  const u = schema.users;
  const page = (event: { slug: string; visibility: string } | null) =>
    event && event.visibility !== 'private' ? `/events/${event.slug}` : null;
  const load = async (type: ReportTarget, read: (ids: string[]) => Promise<void>) => {
    const ids = idsOf(type);
    if (ids.length > 0) await read(ids);
  };
  await Promise.all([
    load('event', async (ids) => {
      const rows = await db
        .select({
          id: e.id,
          title: e.title,
          slug: e.slug,
          visibility: e.visibility,
          hiddenAt: e.hiddenAt,
          deletedAt: e.deletedAt,
          author: u.name,
        })
        .from(e)
        .innerJoin(u, eq(u.id, e.creatorId))
        .where(inArray(e.id, ids));
      for (const row of rows) {
        const removed = Boolean(row.hiddenAt ?? row.deletedAt);
        const href = removed ? null : page(row);
        found.set(row.id, { text: row.title, author: row.author, href, removed });
      }
    }),
    load('post', async (ids) => {
      const p = schema.posts;
      const rows = await db
        .select({
          id: p.id,
          body: p.body,
          deletedAt: p.deletedAt,
          author: u.name,
          event: { slug: e.slug, visibility: e.visibility },
        })
        .from(p)
        .innerJoin(u, eq(u.id, p.authorId))
        .leftJoin(e, eq(e.id, p.eventId))
        .where(inArray(p.id, ids));
      for (const row of rows) {
        found.set(row.id, {
          text: row.body,
          author: row.author,
          href: page(row.event),
          removed: row.deletedAt !== null,
        });
      }
    }),
    load('comment', async (ids) => {
      const c = schema.comments;
      const rows = await db
        .select({
          id: c.id,
          body: c.body,
          deletedAt: c.deletedAt,
          author: u.name,
          event: { slug: e.slug, visibility: e.visibility },
        })
        .from(c)
        .innerJoin(u, eq(u.id, c.authorId))
        .innerJoin(schema.posts, eq(schema.posts.id, c.postId))
        .leftJoin(e, eq(e.id, schema.posts.eventId))
        .where(inArray(c.id, ids));
      for (const row of rows) {
        found.set(row.id, {
          text: row.body,
          author: row.author,
          href: page(row.event),
          removed: row.deletedAt !== null,
        });
      }
    }),
    load('message', async (ids) => {
      const m = schema.messages;
      const rows = await db
        .select({ id: m.id, body: m.body, deletedAt: m.deletedAt, author: u.name })
        .from(m)
        .innerJoin(u, eq(u.id, m.senderId))
        .where(inArray(m.id, ids));
      for (const row of rows) {
        found.set(row.id, {
          text: row.body,
          author: row.author,
          href: null,
          removed: row.deletedAt !== null,
        });
      }
    }),
    load('review', async (ids) => {
      const v = schema.reviews;
      const rows = await db
        .select({
          id: v.id,
          rating: v.rating,
          body: v.body,
          reply: v.reply,
          deletedAt: v.deletedAt,
          author: u.name,
          event: { slug: e.slug, visibility: e.visibility },
        })
        .from(v)
        .innerJoin(u, eq(u.id, v.authorId))
        .innerJoin(e, eq(e.id, v.eventId))
        .where(inArray(v.id, ids));
      for (const row of rows) {
        const href = page(row.event);
        found.set(row.id, {
          // The answer is part of what readers see, so of what they report.
          text: [`${row.rating}/5`, row.body, row.reply && `↩ ${row.reply}`]
            .filter(Boolean)
            .join('\n'),
          author: row.author,
          href: href && `${href}?tab=reviews`,
          removed: row.deletedAt !== null,
        });
      }
    }),
    load('place', async (ids) => {
      const p = schema.places;
      const rows = await db.select().from(p).where(inArray(p.id, ids));
      for (const row of rows) {
        const removed = row.status === 'hidden';
        found.set(row.id, {
          text: row.name ?? row.kind,
          author: null,
          href: removed || row.missingSince ? null : `/places/${row.id}`,
          removed,
        });
      }
    }),
    load('user', async (ids) => {
      const rows = await db.select({ id: u.id, name: u.name }).from(u).where(inArray(u.id, ids));
      for (const row of rows) {
        found.set(row.id, {
          text: row.name,
          author: null,
          href: `/members/${row.id}`,
          removed: false,
        });
      }
    }),
    load('organizer', async (ids) => {
      const o = schema.organizerProfiles;
      const rows = await db
        .select({ id: o.id, name: o.name, slug: o.slug })
        .from(o)
        .where(inArray(o.id, ids));
      for (const row of rows) {
        found.set(row.id, {
          text: row.name,
          author: null,
          href: `/organizers/${row.slug}`,
          removed: false,
        });
      }
    }),
  ]);
  return found;
}

/**
 * Admins: answers every open report on one thing. `remove` takes it off the
 * site: an event is hidden (its bookings stay), a post, comment or message is
 * removed. The date of the answer marks what was removed here, so that
 * `restoreReported` never brings back what its author deleted.
 */
export async function answerReports(
  deps: Pick<ServiceDeps, 'transaction'>,
  actor: Actor,
  input: { targetType: ReportTarget; targetId: string; remove: boolean },
  now = new Date(),
) {
  if (input.remove && !isRemovable(input.targetType)) {
    throw new AppError('BAD_REQUEST', 'errors.generic');
  }
  await deps.transaction(async (tx) => {
    const answered = await tx
      .update(r)
      .set({
        status: input.remove ? 'actioned' : 'dismissed',
        handledBy: actor.userId,
        handledAt: now,
      })
      .where(
        and(
          eq(r.targetType, input.targetType),
          eq(r.targetId, input.targetId),
          eq(r.status, 'open'),
        ),
      )
      .returning({ id: r.id });
    if (answered.length === 0) throw new AppError('NOT_FOUND', 'errors.notFound');
    if (!input.remove) return;
    if (input.targetType === 'event') {
      await tx
        .update(e)
        .set({ hiddenAt: now, featuredAt: null })
        .where(and(eq(e.id, input.targetId), isNull(e.hiddenAt)));
      return;
    }
    if (input.targetType === 'place') {
      await setPlaceHidden(tx, input.targetId, true);
      return;
    }
    const table = contentTable(input.targetType);
    await tx
      .update(table)
      .set({ deletedAt: now })
      .where(and(eq(table.id, input.targetId), isNull(table.deletedAt)));
  });
}

function contentTable(type: ReportTarget) {
  if (type === 'post') return schema.posts;
  if (type === 'comment') return schema.comments;
  if (type === 'review') return schema.reviews;
  return schema.messages;
}

/** Admins: puts back what a report removed. */
export async function restoreReported(
  db: Executor,
  input: { targetType: ReportTarget; targetId: string },
) {
  if (input.targetType === 'event') {
    return setEventHidden(db, { eventId: input.targetId, hidden: false });
  }
  if (input.targetType === 'place') return setPlaceHidden(db, input.targetId, false);
  if (!isRemovable(input.targetType)) throw new AppError('BAD_REQUEST', 'errors.generic');
  const table = contentTable(input.targetType);
  const removedHere = db
    .select({ at: r.handledAt })
    .from(r)
    .where(
      and(
        eq(r.targetType, input.targetType),
        eq(r.targetId, input.targetId),
        eq(r.status, 'actioned'),
      ),
    );
  const [row] = await db
    .update(table)
    .set({ deletedAt: null })
    .where(and(eq(table.id, input.targetId), inArray(table.deletedAt, removedHere)))
    .returning({ id: table.id });
  if (!row) throw new AppError('BAD_REQUEST', 'errors.cannotRestore');
}

/** Admins: takes an event off the site, or puts it back. Bookings and tickets stay valid. */
export async function setEventHidden(
  db: Executor,
  input: { eventId: string; hidden: boolean },
  now = new Date(),
) {
  const [row] = await db
    .update(e)
    .set(input.hidden ? { hiddenAt: now, featuredAt: null } : { hiddenAt: null })
    .where(and(eq(e.id, input.eventId), isNull(e.deletedAt)))
    .returning({ id: e.id });
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
}

/** Admins: puts a trip first on the home page, or takes it back. Only trips anyone can book. */
export async function setEventFeatured(
  db: Executor,
  input: { eventId: string; featured: boolean },
  now = new Date(),
) {
  const [row] = await db
    .update(e)
    .set({ featuredAt: input.featured ? now : null })
    .where(and(eq(e.id, input.eventId), ...(input.featured ? publicListingConditions(now) : [])))
    .returning({ id: e.id });
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
}

/** Admins: upcoming public events, featured ones first, hidden ones included. */
export async function listEventsForAdmin(db: Executor, query?: string, now = new Date()) {
  return db
    .select({
      id: e.id,
      slug: e.slug,
      title: e.title,
      startsAt: e.startsAt,
      city: e.city,
      featuredAt: e.featuredAt,
      hiddenAt: e.hiddenAt,
      organizer: sql<string>`coalesce(${schema.organizerProfiles.name}, ${schema.users.name})`,
    })
    .from(e)
    .innerJoin(schema.users, eq(schema.users.id, e.creatorId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(
      and(
        ...publicListingConditions(now, { hidden: true }),
        query?.trim() ? textSearchCondition(query) : undefined,
      ),
    )
    .orderBy(sql`${e.featuredAt} desc nulls last`, asc(e.startsAt))
    .limit(100);
}

/** Admins: what waits for an answer, for the back office's first page. */
export async function adminQueues(db: Executor) {
  const [[reports], [verifications], [feedback]] = await Promise.all([
    db
      .select({
        n: sql<number>`count(distinct (${r.targetType}, ${r.targetId}))::int`,
      })
      .from(r)
      .where(eq(r.status, 'open')),
    db
      .select({ n: count() })
      .from(schema.verifications)
      .where(eq(schema.verifications.status, 'pending')),
    db.select({ n: count() }).from(schema.feedback).where(eq(schema.feedback.status, 'open')),
  ]);
  return {
    reports: reports?.n ?? 0,
    verifications: verifications?.n ?? 0,
    feedback: feedback?.n ?? 0,
  };
}
