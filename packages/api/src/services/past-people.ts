import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { tripInviteSchema } from '@doulisha/validators';
import { and, asc, desc, eq, exists, gt, inArray, isNull, ne, or, sql } from 'drizzle-orm';
import type { z } from 'zod';

import type { ServiceDeps, TripInvite } from '../deps';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { isBookable } from './booking';
import { loadManagedEvent } from './event-editor';
import { buyerContact, inBackground, type NoticeDeps } from './notices';

const e = schema.events;
const a = schema.attendees;
const b = schema.bookings;
const o = schema.organizerProfiles;
const c = schema.organizerContacts;
const i = schema.tripInvites;
const k = schema.blocks;

const DAY = 86_400_000;
/** One organizer writes to a person once a week at most, whatever the number of trips. */
export const INVITE_EVERY_DAYS = 7;
/** Participants read at once, the latest first: several seasons of a busy club. */
const ROWS = 5000;

const over = sql`coalesce(${e.endsAt}, ${e.startsAt}) <= now()`;

/** Trips the member runs. An admin's own only: this is not a list of everyone. */
const ownTrips = (actor: Actor) =>
  and(
    or(eq(e.creatorId, actor.userId), eq(o.ownerUserId, actor.userId)),
    ne(e.visibility, 'private'),
    isNull(e.deletedAt),
  );

export interface PastPerson {
  id: string;
  name: string;
  trips: number;
  /** Trips they had a place on and did not come to. */
  missed: number;
  last: { id: string; title: string; startsAt: Date };
  /** They agreed to hear about the next trips. */
  agreed: boolean;
}

/**
 * PRT-06: everyone who had a confirmed place on a finished trip, one line per
 * person. An account, a phone or an e-mail tells it is the same person; those
 * who came with someone and left no contact are only counted. An absence
 * counts when the door was run with Doulisha, or everybody would be missing.
 */
export async function pastPeople(
  db: Executor,
  actor: Actor,
): Promise<{ people: PastPerson[]; withoutContact: number }> {
  const agreed = db
    .select({ one: sql`1` })
    .from(c)
    .where(and(eq(c.organizerProfileId, e.organizerProfileId), eq(c.userId, a.userId)));
  const rows = await db
    .select({
      id: a.id,
      userId: a.userId,
      name: a.fullName,
      phone: a.phone,
      email: a.email,
      came: sql<boolean>`${a.checkedInAt} is not null`,
      agreed: sql<boolean>`${exists(agreed)}`,
      trip: { id: e.id, title: e.title, startsAt: e.startsAt },
    })
    .from(a)
    .innerJoin(b, eq(b.id, a.bookingId))
    .innerJoin(e, eq(e.id, a.eventId))
    .leftJoin(o, eq(o.id, e.organizerProfileId))
    .where(and(ownTrips(actor), eq(b.status, 'confirmed'), ne(e.status, 'cancelled'), over))
    .orderBy(desc(e.startsAt), asc(a.createdAt))
    .limit(ROWS);

  const doorRun = new Set(rows.filter((row) => row.came).map((row) => row.trip.id));
  type Entry = PastPerson & { tripIds: Set<string>; missedIds: Set<string> };
  const known = new Map<string, Entry>();
  const people: Entry[] = [];
  let withoutContact = 0;
  for (const row of rows) {
    const keys = [
      row.userId && `u:${row.userId}`,
      row.phone && `p:${row.phone}`,
      row.email && `e:${row.email.toLowerCase()}`,
    ].filter((key): key is string => Boolean(key));
    if (keys.length === 0) {
      withoutContact++;
      continue;
    }
    let person = keys.map((key) => known.get(key)).find(Boolean);
    if (!person) {
      person = {
        id: row.id,
        name: row.name,
        trips: 0,
        missed: 0,
        last: row.trip,
        agreed: false,
        tripIds: new Set(),
        missedIds: new Set(),
      };
      people.push(person);
    }
    for (const key of keys) if (!known.has(key)) known.set(key, person);
    person.tripIds.add(row.trip.id);
    if (!row.came && doorRun.has(row.trip.id)) person.missedIds.add(row.trip.id);
    person.agreed ||= row.agreed;
  }
  return {
    people: people.map(({ tripIds, missedIds, ...person }) => ({
      ...person,
      trips: tripIds.size,
      missed: missedIds.size,
    })),
    withoutContact,
  };
}

/** Trips to come that people can be invited to, the next one first. */
export async function invitableTrips(db: Executor, actor: Actor, now = new Date()) {
  const rows = await db
    .select({ event: e })
    .from(e)
    .innerJoin(o, eq(o.id, e.organizerProfileId))
    .where(and(ownTrips(actor), inArray(e.status, ['published', 'full']), gt(e.startsAt, now)))
    .orderBy(asc(e.startsAt));
  return rows
    .filter(({ event }) => isBookable(event, now))
    .map(({ event }) => ({ id: event.id, title: event.title, startsAt: event.startsAt }));
}

/** The people this trip can still be told to: they agreed, came before, and have no place on it. */
async function loadAudience(
  db: Executor,
  deps: InviteDeps,
  actor: Actor,
  eventId: string,
  now: Date,
) {
  const event = await loadManagedEvent(db, actor, eventId);
  if (!event.organizerProfileId || !isBookable(event, now)) {
    throw new AppError('BAD_REQUEST', 'errors.eventNotBookable');
  }
  const [organizer] = await db
    .select({ id: o.id, name: o.name, ownerId: o.ownerUserId })
    .from(o)
    .where(eq(o.id, event.organizerProfileId));
  if (!organizer) throw new AppError('NOT_FOUND', 'errors.notFound');
  const orders = schema.orders;
  const past = await db
    .selectDistinctOn([c.userId], { userId: c.userId, orderId: orders.id })
    .from(c)
    .innerJoin(orders, and(eq(orders.buyerId, c.userId), ne(orders.source, 'manual')))
    .innerJoin(b, and(eq(b.orderId, orders.id), eq(b.status, 'confirmed')))
    .innerJoin(e, and(eq(e.id, orders.eventId), eq(e.organizerProfileId, c.organizerProfileId)))
    .where(and(eq(c.organizerProfileId, organizer.id), ne(e.status, 'cancelled'), over))
    .orderBy(c.userId, desc(e.startsAt));
  const [booked, invited, blocked] = await Promise.all([
    db
      .select({ userId: orders.buyerId })
      .from(b)
      .innerJoin(orders, eq(orders.id, b.orderId))
      .where(
        and(
          eq(b.eventId, eventId),
          inArray(b.status, ['held', 'confirmed', 'waitlisted', 'offered']),
        ),
      ),
    db
      .select({ userId: i.userId })
      .from(i)
      .innerJoin(e, eq(e.id, i.eventId))
      .where(
        or(
          eq(i.eventId, eventId),
          and(
            eq(e.organizerProfileId, organizer.id),
            gt(i.createdAt, new Date(now.getTime() - INVITE_EVERY_DAYS * DAY)),
          ),
        ),
      ),
    // Whoever blocked whom, they do not write to each other.
    db
      .select({
        userId: sql<string>`case when ${k.blockerId} = ${organizer.ownerId} then ${k.blockedId} else ${k.blockerId} end`,
      })
      .from(k)
      .where(or(eq(k.blockerId, organizer.ownerId), eq(k.blockedId, organizer.ownerId))),
  ]);
  const gone = new Set([...booked, ...blocked].map((row) => row.userId));
  const recent = new Set(invited.map((row) => row.userId));

  const byEmail: { userId: string; to: string; locale: TripInvite['locale'] }[] = [];
  const yourself: { name: string; phone: string }[] = [];
  let already = 0;
  for (const { userId, orderId } of past) {
    if (gone.has(userId)) continue;
    if (recent.has(userId)) {
      already++;
      continue;
    }
    const contact = await buyerContact(db, orderId);
    if (!contact) continue;
    if (deps.sendInvite && contact.to.email) {
      byEmail.push({ userId, to: contact.to.email, locale: contact.locale });
    } else if (contact.to.phone) {
      yourself.push({ name: contact.name, phone: contact.to.phone });
    }
  }
  return { event, organizer, byEmail, yourself, already };
}

type InviteDeps = Pick<ServiceDeps, 'sendInvite'> & NoticeDeps;

/** Before sending: how many get an e-mail, and whom the organizer writes to on WhatsApp. */
export async function inviteAudience(
  db: Executor,
  deps: InviteDeps,
  actor: Actor,
  eventId: string,
  now = new Date(),
) {
  const { event, byEmail, yourself, already } = await loadAudience(db, deps, actor, eventId, now);
  return {
    slug: event.slug,
    byEmail: byEmail.length,
    yourself,
    /** Invited to this trip, or to another one this week. */
    already,
  };
}

/** PRT-06: invites past participants who agreed. Returns how many are written to. */
export async function inviteToTrip(
  db: Executor,
  deps: InviteDeps,
  actor: Actor,
  { eventId, note }: z.output<typeof tripInviteSchema>,
  now = new Date(),
): Promise<{ told: number }> {
  const { event, organizer, byEmail } = await loadAudience(db, deps, actor, eventId, now);
  const { sendInvite } = deps;
  if (!sendInvite || byEmail.length === 0) return { told: 0 };
  // Claimed first: two clicks send one e-mail.
  const claimed = await db
    .insert(i)
    .values(byEmail.map(({ userId }) => ({ eventId, userId, createdAt: now })))
    .onConflictDoNothing()
    .returning({ userId: i.userId });
  const mine = new Set(claimed.map((row) => row.userId));
  const people = byEmail.filter(({ userId }) => mine.has(userId));
  await inBackground(deps, async () => {
    for (const person of people) {
      try {
        await sendInvite({
          ...person,
          organizer: { id: organizer.id, name: organizer.name },
          trip: {
            slug: event.slug,
            title: event.title,
            startsAt: event.startsAt,
            city: event.city,
          },
          note,
        });
      } catch (error) {
        // Not told: the organizer can try again.
        await db.delete(i).where(and(eq(i.eventId, eventId), eq(i.userId, person.userId)));
        console.error('Trip invitation:', error instanceof Error ? error.message : 'failed');
      }
    }
  });
  return { told: people.length };
}

/** Organizers the member lets write to them ("My account"). */
export async function contactingOrganizers(db: Executor, actor: Actor) {
  return db
    .select({ id: o.id, name: o.name })
    .from(c)
    .innerJoin(o, eq(o.id, c.organizerProfileId))
    .where(eq(c.userId, actor.userId))
    .orderBy(asc(o.name));
}

/** `userId` comes from the session, or from the signed link of an e-mail. */
export async function stopContact(db: Executor, userId: string, organizerProfileId: string) {
  await db.delete(c).where(and(eq(c.userId, userId), eq(c.organizerProfileId, organizerProfileId)));
}
