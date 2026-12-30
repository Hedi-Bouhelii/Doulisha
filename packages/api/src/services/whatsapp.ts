import { createHash, randomInt, timingSafeEqual } from 'node:crypto';

import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import { ALERT_KINDS, type AlertKind } from '@doulisha/validators';
import { and, count, eq, gt, inArray, isNotNull, ne, or, sql } from 'drizzle-orm';

import type { OrganizerAlert, ServiceDeps } from '../deps';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { inBackground } from './notices';

const DAY = 86_400_000;
const CODE_MINUTES = 10;
const CODE_TRIES = 5;
/** Codes a day, per account and per number: a stranger's phone must not be flooded. */
export const CODES_PER_DAY = 5;
/** Meta charges for every message: a very busy day stops here. */
export const ALERTS_PER_DAY = 40;

type AlertDeps = Pick<ServiceDeps, 'whatsapp' | 'background'>;

const hashCode = (userId: string, code: string) =>
  createHash('sha256').update(`${userId}:${code}`).digest('hex');

function available(deps: AlertDeps) {
  // Off (WHATSAPP_ENABLED): as if the feature did not exist.
  if (!deps.whatsapp) throw new AppError('NOT_FOUND', 'errors.notFound');
  return deps.whatsapp;
}

/** WAP-02: the member's number and alerts; null while WhatsApp is off. */
export async function whatsappStatus(db: Executor, deps: AlertDeps, actor: Actor) {
  if (!deps.whatsapp) return null;
  const w = schema.whatsappLinks;
  const [link] = await db.select().from(w).where(eq(w.userId, actor.userId));
  return {
    phone: link?.phone ?? null,
    pendingPhone: link?.pendingPhone ?? null,
    alerts: ALERT_KINDS.filter((kind) => link?.alerts.includes(kind)),
  };
}

/** Sends a code to the number, to be sure it belongs to the organizer. */
export async function requestWhatsAppCode(
  db: Executor,
  deps: AlertDeps,
  actor: Actor,
  input: { phone: string; locale: Locale },
  now = new Date(),
) {
  const whatsapp = available(deps);
  const m = schema.whatsappMessages;
  const [today] = await db
    .select({ n: count() })
    .from(m)
    .where(
      and(
        eq(m.kind, 'code'),
        gt(m.createdAt, new Date(now.getTime() - DAY)),
        or(eq(m.userId, actor.userId), eq(m.phone, input.phone)),
      ),
    );
  if ((today?.n ?? 0) >= CODES_PER_DAY) {
    throw new AppError('TOO_MANY_REQUESTS', 'errors.tooManyCodes');
  }
  const code = String(randomInt(1_000_000)).padStart(6, '0');
  const pending = {
    pendingPhone: input.phone,
    locale: input.locale,
    codeHash: hashCode(actor.userId, code),
    codeExpiresAt: new Date(now.getTime() + CODE_MINUTES * 60_000),
    codeTries: 0,
  };
  await db
    .insert(schema.whatsappLinks)
    .values({ userId: actor.userId, ...pending })
    .onConflictDoUpdate({ target: schema.whatsappLinks.userId, set: pending });
  await db
    .insert(m)
    .values({ userId: actor.userId, phone: input.phone, kind: 'code', createdAt: now });
  try {
    await whatsapp.sendCode({ to: input.phone, locale: input.locale, code });
  } catch (error) {
    console.error('WhatsApp code:', error instanceof Error ? error.message : error);
    throw new AppError('BAD_REQUEST', 'errors.whatsappFailed');
  }
}

/** The right code links the number and turns every alert on: that is what was asked for. */
export async function confirmWhatsAppCode(
  db: Executor,
  deps: AlertDeps,
  actor: Actor,
  code: string,
  now = new Date(),
) {
  available(deps);
  const w = schema.whatsappLinks;
  // Counting the try first, in one statement, leaves no room for guessing in parallel.
  const [link] = await db
    .update(w)
    .set({ codeTries: sql`${w.codeTries} + 1` })
    .where(and(eq(w.userId, actor.userId), isNotNull(w.codeHash)))
    .returning();
  const right =
    link?.codeHash &&
    link.pendingPhone &&
    link.codeTries <= CODE_TRIES &&
    link.codeExpiresAt &&
    link.codeExpiresAt > now &&
    timingSafeEqual(Buffer.from(link.codeHash), Buffer.from(hashCode(actor.userId, code)));
  if (!right) throw new AppError('BAD_REQUEST', 'errors.wrongCode');
  // A number answers for one account: whoever holds the phone today.
  await db.delete(w).where(and(eq(w.phone, link.pendingPhone!), ne(w.userId, actor.userId)));
  await db
    .update(w)
    .set({
      phone: link.pendingPhone,
      verifiedAt: now,
      pendingPhone: null,
      codeHash: null,
      codeExpiresAt: null,
      ...(link.phone ? {} : { alerts: [...ALERT_KINDS] }),
    })
    .where(eq(w.userId, actor.userId));
}

/** Chooses the alerts; none keeps the number but sends nothing. */
export async function setWhatsAppAlerts(
  db: Executor,
  deps: AlertDeps,
  actor: Actor,
  alerts: AlertKind[],
) {
  available(deps);
  const w = schema.whatsappLinks;
  await db
    .update(w)
    .set({ alerts: ALERT_KINDS.filter((kind) => alerts.includes(kind)) })
    .where(eq(w.userId, actor.userId));
}

/** Forgets the number at once. */
export async function unlinkWhatsApp(db: Executor, actor: Actor) {
  const w = schema.whatsappLinks;
  await db.delete(w).where(eq(w.userId, actor.userId));
}

/**
 * Tells the people who run an event what just happened, if they asked for this
 * alert. Runs after the answer and never makes the action fail. With `key`, an
 * alert goes out once.
 */
export async function alertOrganizers(
  db: Executor,
  deps: AlertDeps,
  eventId: string,
  build: () => Promise<OrganizerAlert | null>,
  { kind, key }: { kind: AlertKind; key?: string },
): Promise<void> {
  if (!deps.whatsapp) return;
  await inBackground(deps, async () => {
    try {
      await sendAlerts(db, deps, eventId, build, kind, key);
    } catch (error) {
      console.error('WhatsApp alert:', error instanceof Error ? error.message : error);
    }
  });
}

/** Returns how many people were told. */
export async function sendAlerts(
  db: Executor,
  deps: AlertDeps,
  eventId: string,
  build: () => Promise<OrganizerAlert | null>,
  kind: AlertKind,
  key?: string,
  now = new Date(),
): Promise<number> {
  const { whatsapp } = deps;
  if (!whatsapp) return 0;
  const [event] = await db
    .select({
      title: schema.events.title,
      creatorId: schema.events.creatorId,
      ownerId: schema.organizerProfiles.ownerUserId,
    })
    .from(schema.events)
    .leftJoin(
      schema.organizerProfiles,
      eq(schema.organizerProfiles.id, schema.events.organizerProfileId),
    )
    .where(eq(schema.events.id, eventId));
  if (!event) return 0;
  const w = schema.whatsappLinks;
  const links = await db
    .select()
    .from(w)
    .where(
      and(
        inArray(w.userId, [event.creatorId, ...(event.ownerId ? [event.ownerId] : [])]),
        isNotNull(w.phone),
        sql`${kind} = any(${w.alerts})`,
      ),
    );
  if (links.length === 0) return 0;
  const alert = await build();
  if (!alert) return 0;

  const m = schema.whatsappMessages;
  let told = 0;
  for (const link of links) {
    const [today] = await db
      .select({ n: count() })
      .from(m)
      .where(
        and(
          eq(m.userId, link.userId),
          ne(m.kind, 'code'),
          gt(m.createdAt, new Date(now.getTime() - DAY)),
        ),
      );
    if ((today?.n ?? 0) >= ALERTS_PER_DAY) continue;
    const [claimed] = await db
      .insert(m)
      .values({
        userId: link.userId,
        eventId,
        phone: link.phone!,
        kind,
        key: key ? `${key}:${link.userId}` : null,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: m.id });
    if (!claimed) continue;
    try {
      await whatsapp.sendAlert({
        ...alert,
        to: link.phone!,
        locale: link.locale,
        eventId,
        eventTitle: event.title,
      });
      told++;
    } catch (error) {
      // Not sent: it does not count, and may be tried again.
      await db.delete(m).where(eq(m.id, claimed.id));
      console.error('WhatsApp alert:', error instanceof Error ? error.message : error);
    }
  }
  return told;
}

/** Who booked, for how many places, and how full the event is now. */
export async function bookingFacts(db: Executor, orderId: string) {
  const [row] = await db
    .select({
      reference: schema.orders.reference,
      dueMillimes: sql<number>`${schema.orders.totalMillimes} - ${schema.orders.paidMillimes}`,
      placesTaken: schema.events.placesTaken,
      capacity: schema.events.capacity,
    })
    .from(schema.orders)
    .innerJoin(schema.events, eq(schema.events.id, schema.orders.eventId))
    .where(eq(schema.orders.id, orderId));
  if (!row) return null;
  const people = await db
    .select({ name: schema.attendees.fullName, userId: schema.attendees.userId })
    .from(schema.attendees)
    .innerJoin(schema.bookings, eq(schema.bookings.id, schema.attendees.bookingId))
    .where(eq(schema.bookings.orderId, orderId));
  return {
    buyer: (people.find((p) => p.userId) ?? people[0])?.name ?? row.reference,
    places: people.length,
    dueMillimes: Number(row.dueMillimes),
    fill: row.capacity === null ? String(row.placesTaken) : `${row.placesTaken}/${row.capacity}`,
  };
}
