import { cityName } from '@doulisha/i18n';
import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { isPlaceholderEmail } from '@doulisha/validators';
import { and, asc, eq, inArray } from 'drizzle-orm';

import type { BuyerNotice, ServiceDeps } from '../deps';

export type NoticeDeps = Pick<ServiceDeps, 'notify' | 'background' | 'channels'>;

/**
 * What a message to the buyer of an order needs, and where to reach them: the
 * phone or e-mail they gave for themselves at checkout, else their account's
 * verified phone or e-mail. The account behind a booking the organizer typed in
 * is the organizer's: only the contact written for the person counts.
 */
export async function buyerContact(db: Executor, orderId: string) {
  const [row] = await db
    .select({
      locale: schema.orders.locale,
      reference: schema.orders.reference,
      source: schema.orders.source,
      event: {
        title: schema.events.title,
        startsAt: schema.events.startsAt,
        venueName: schema.events.venueName,
        address: schema.events.address,
        city: schema.events.city,
        hidden: schema.events.locationHiddenUntilBooking,
      },
      userPhone: schema.users.phoneNumber,
      userEmail: schema.users.email,
    })
    .from(schema.orders)
    .innerJoin(schema.users, eq(schema.users.id, schema.orders.buyerId))
    .innerJoin(schema.events, eq(schema.events.id, schema.orders.eventId))
    .where(eq(schema.orders.id, orderId));
  if (!row) return null;
  const people = await db
    .select({
      userId: schema.attendees.userId,
      fullName: schema.attendees.fullName,
      phone: schema.attendees.phone,
      email: schema.attendees.email,
      ticketCode: schema.attendees.ticketCode,
      status: schema.bookings.status,
    })
    .from(schema.attendees)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.attendees.bookingId))
    .where(eq(schema.bookings.orderId, orderId))
    .orderBy(asc(schema.attendees.createdAt));
  const manual = row.source === 'manual';
  const self = manual ? people[0] : people.find((p) => p.userId !== null);
  const { event } = row;
  // An address hidden until booking is for confirmed places only.
  const exact = !event.hidden || people.some((p) => p.status === 'confirmed');
  const city = cityName(event.city, row.locale);
  return {
    locale: row.locale,
    reference: row.reference,
    hasPage: !manual,
    name: self?.fullName ?? people[0]?.fullName ?? row.reference,
    eventTitle: event.title,
    startsAt: event.startsAt,
    place: (exact ? [event.venueName, event.address, city] : [city]).filter(Boolean).join(', '),
    // A code opens the door: only confirmed places have one to show (ADR 0018).
    tickets: people.flatMap((p) =>
      p.status === 'confirmed' && p.ticketCode
        ? [{ fullName: p.fullName, ticketCode: p.ticketCode }]
        : [],
    ),
    to: {
      phone: self?.phone ?? (manual ? null : row.userPhone),
      email:
        self?.email ??
        (!manual && row.userEmail && !isPlaceholderEmail(row.userEmail) ? row.userEmail : null),
    },
  };
}

/** Whether a working channel leads to this person: many guests give only a phone number. */
export function canReach(deps: NoticeDeps, to: BuyerNotice['to']): boolean {
  const { sms, email } = deps.channels ?? { sms: true, email: true };
  return Boolean(deps.notify && ((sms && to.phone) || (email && to.email)));
}

type Notice = Pick<BuyerNotice, 'kind' | 'amountMillimes' | 'reason' | 'note' | 'deadline'>;

/**
 * Tells the buyer what happened to their booking. Messaging never makes the
 * action fail: errors are logged and swallowed. Returns false when the message
 * could not be sent and is worth another try.
 */
export async function notifyBuyer(
  db: Executor,
  deps: NoticeDeps,
  orderId: string,
  notice: Notice,
): Promise<boolean> {
  if (!deps.notify) return true;
  try {
    const contact = await buyerContact(db, orderId);
    if (!contact || !canReach(deps, contact.to)) return true;
    await deps.notify({ ...contact, ...notice });
    return true;
  } catch (error) {
    console.error('Buyer notification failed', error);
    return false;
  }
}

/** Runs `work` after the answer when the app can, so nobody waits for the messages. */
export async function inBackground(deps: NoticeDeps, work: () => Promise<void>) {
  if (deps.background) deps.background(work);
  else await work();
}

/** Sends a scheduled message at most once; a failed one is tried again by the next run. */
export async function notifyOnce(
  db: Executor,
  deps: NoticeDeps,
  key: string,
  orderId: string,
  notice: Notice,
): Promise<boolean> {
  // Nobody can be told yet: leave it for when a channel works.
  if (!deps.notify) return false;
  const [claimed] = await db
    .insert(schema.notificationLog)
    .values({ key, orderId })
    .onConflictDoNothing()
    .returning();
  if (!claimed) return false;
  if (await notifyBuyer(db, deps, orderId, notice)) return true;
  await db.delete(schema.notificationLog).where(eq(schema.notificationLog.key, key));
  return false;
}

/** Orders of an event whose bookings are in one of `statuses`. */
export async function ordersOf(
  db: Executor,
  eventId: string,
  statuses: (typeof schema.bookings.$inferSelect)['status'][],
): Promise<string[]> {
  const rows = await db
    .selectDistinct({ orderId: schema.bookings.orderId })
    .from(schema.bookings)
    .where(and(eq(schema.bookings.eventId, eventId), inArray(schema.bookings.status, statuses)));
  return rows.map((row) => row.orderId);
}

/** Someone we could not write to: the organizer calls them, or writes on WhatsApp. */
export interface Unreached {
  name: string;
  phone: string | null;
}

/**
 * Sends each booking its message, after the answer, and says at once who has
 * no contact that works. With `once`, a person with several bookings gets one.
 */
export async function reachBuyers(
  db: Executor,
  deps: NoticeDeps,
  messages: { orderId: string; notice: Notice }[],
  { once = false } = {},
): Promise<{ told: number; unreached: Unreached[] }> {
  const seen = new Set<string>();
  const sending: typeof messages = [];
  const unreached: Unreached[] = [];
  for (const message of messages) {
    const contact = await buyerContact(db, message.orderId);
    if (!contact) continue;
    const person = contact.to.phone ?? contact.to.email ?? message.orderId;
    if (once && seen.has(person)) continue;
    seen.add(person);
    if (canReach(deps, contact.to)) sending.push(message);
    else unreached.push({ name: contact.name, phone: contact.to.phone });
  }
  await inBackground(deps, async () => {
    for (const { orderId, notice } of sending) await notifyBuyer(db, deps, orderId, notice);
  });
  return { told: sending.length, unreached };
}
