import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { staffInviteSchema } from '@doulisha/validators';
import { and, asc, eq, isNull, ne, sql } from 'drizzle-orm';
import type { z } from 'zod';

import { AppError } from '../errors';
import { type Actor, canManageEvent } from '../permissions';
import { loadManagedEvent } from './event-editor';
import { invitationToken } from './invitations';

const e = schema.events;
const s = schema.eventStaff;
const o = schema.organizerProfiles;

/** Enough for several doors, too few to hand the list around. */
export const STAFF_PER_EVENT = 10;

/** Names and phones are of no use to a helper once the trip is over: one day later they are closed. */
const stillOn = sql`coalesce(${e.endsAt}, ${e.startsAt}) + interval '1 day' > now()`;
const open = and(isNull(e.deletedAt), ne(e.status, 'cancelled'), stillOn);

/**
 * The trip, for someone who may check people in: whoever manages it, or a
 * helper who accepted the organizer's link.
 */
export async function loadDoor(db: Executor, actor: Actor, eventId: string) {
  const [row] = await db
    .select({
      event: { id: e.id, title: e.title, startsAt: e.startsAt, creatorId: e.creatorId },
      organizerOwnerId: o.ownerUserId,
      helper: sql<boolean>`${s.id} is not null and ${open}`,
    })
    .from(e)
    .leftJoin(o, eq(o.id, e.organizerProfileId))
    .leftJoin(s, and(eq(s.eventId, e.id), eq(s.userId, actor.userId)))
    .where(and(eq(e.id, eventId), isNull(e.deletedAt)));
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
  const { creatorId, ...event } = row.event;
  const manages = canManageEvent(actor, { creatorId, organizerOwnerId: row.organizerOwnerId });
  if (!manages && !row.helper) throw new AppError('FORBIDDEN', 'errors.forbidden');
  return { event, manages };
}

/**
 * TKT-05: who is expected at the door. Only what the door needs: no e-mail, no
 * answers, no notes, no receipts, whoever reads it.
 */
export async function doorList(db: Executor, actor: Actor, eventId: string) {
  const { event, manages } = await loadDoor(db, actor, eventId);
  const people = await db
    .select({
      id: schema.attendees.id,
      fullName: schema.attendees.fullName,
      phone: schema.attendees.phone,
      ticketCode: schema.attendees.ticketCode,
      checkedInAt: schema.attendees.checkedInAt,
      ticketName: schema.ticketTypes.name,
      meetingPoint: schema.meetingPoints.name,
    })
    .from(schema.attendees)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.attendees.bookingId))
    .innerJoin(schema.orders, eq(schema.orders.id, schema.bookings.orderId))
    .leftJoin(schema.ticketTypes, eq(schema.ticketTypes.id, schema.bookings.ticketTypeId))
    .leftJoin(schema.meetingPoints, eq(schema.meetingPoints.id, schema.bookings.meetingPointId))
    .where(and(eq(schema.attendees.eventId, eventId), eq(schema.bookings.status, 'confirmed')))
    .orderBy(asc(schema.orders.createdAt), asc(schema.attendees.createdAt));
  return { event, manages, people };
}

/** The helpers of a trip, for the people who manage it. */
export async function listStaff(db: Executor, actor: Actor, eventId: string) {
  await loadManagedEvent(db, actor, eventId);
  return db
    .select({
      id: s.id,
      label: s.label,
      /** The link still waits for someone. */
      token: sql<string | null>`case when ${s.userId} is null then ${s.token} end`,
      member: schema.users.name,
    })
    .from(s)
    .leftJoin(schema.users, eq(schema.users.id, s.userId))
    .where(eq(s.eventId, eventId))
    .orderBy(asc(s.createdAt));
}

/** Makes a link for one helper; the organizer sends it themselves. */
export async function inviteStaff(
  db: Executor,
  actor: Actor,
  { eventId, label }: z.output<typeof staffInviteSchema>,
) {
  await loadManagedEvent(db, actor, eventId);
  if ((await db.$count(s, eq(s.eventId, eventId))) >= STAFF_PER_EVENT) {
    throw new AppError('BAD_REQUEST', 'errors.tooManyStaff');
  }
  await db
    .insert(s)
    .values({ eventId, label, token: invitationToken(), invitedById: actor.userId });
}

/** Ends the help, or the link nobody took: the list closes at once. */
export async function removeStaff(db: Executor, actor: Actor, staffId: string) {
  const [row] = await db.select({ eventId: s.eventId }).from(s).where(eq(s.id, staffId));
  if (!row) return;
  await loadManagedEvent(db, actor, row.eventId);
  await db.delete(s).where(eq(s.id, staffId));
}

/** What the link shows before accepting. A link that was taken opens for its helper only. */
export async function staffInvitation(db: Executor, actor: Actor | null, token: string) {
  const [row] = await db
    .select({
      eventId: e.id,
      title: e.title,
      startsAt: e.startsAt,
      city: e.city,
      organizer: sql<string>`coalesce(${o.name}, ${schema.users.name})`,
      creatorId: e.creatorId,
      organizerOwnerId: o.ownerUserId,
      userId: s.userId,
    })
    .from(s)
    .innerJoin(e, eq(e.id, s.eventId))
    .innerJoin(schema.users, eq(schema.users.id, e.creatorId))
    .leftJoin(o, eq(o.id, e.organizerProfileId))
    .where(and(eq(s.token, token), open));
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
  const { userId, creatorId, organizerOwnerId, ...trip } = row;
  const accepted = userId !== null && userId === actor?.userId;
  if (userId !== null && !accepted) throw new AppError('NOT_FOUND', 'errors.notFound');
  return {
    ...trip,
    accepted,
    /** Their own trip: the link is for someone else. */
    manages: canManageEvent(actor, { creatorId, organizerOwnerId }),
  };
}

export async function acceptStaffInvitation(db: Executor, actor: Actor, token: string) {
  const { eventId, accepted, manages } = await staffInvitation(db, actor, token);
  if (accepted || manages) return { eventId };
  const already = await db.$count(s, and(eq(s.eventId, eventId), eq(s.userId, actor.userId)));
  // A second link for the same person stays free for another one.
  if (already > 0) return { eventId };
  const [taken] = await db
    .update(s)
    .set({ userId: actor.userId, acceptedAt: new Date() })
    .where(and(eq(s.token, token), isNull(s.userId)))
    .returning({ id: s.id });
  if (!taken) throw new AppError('NOT_FOUND', 'errors.notFound');
  return { eventId };
}

/** Trips where the member helps at the door, the next one first. */
export async function helpingAt(db: Executor, actor: Actor) {
  return db
    .select({ id: e.id, title: e.title, startsAt: e.startsAt, city: e.city })
    .from(s)
    .innerJoin(e, eq(e.id, s.eventId))
    .where(and(eq(s.userId, actor.userId), open))
    .orderBy(asc(e.startsAt));
}
