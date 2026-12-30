import { randomBytes } from 'node:crypto';

import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import { localizeBrief } from '@doulisha/templates';
import type {
  planStopsSchema,
  quickPrivateEventSchema,
  rsvpInputSchema,
} from '@doulisha/validators';
import { and, asc, eq } from 'drizzle-orm';
import type { z } from 'zod';

import type { ServiceDeps } from '../deps';
import { makeSlug } from '../domain/slug';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { placeAddress } from './discovery';
import { loadManagedEvent } from './event-editor';
import { attachableMedia } from './media';
import { loadMediaRefs, pickMedia } from './media-refs';
import { placeLocation, placesByIds } from './places';

/** Unguessable token for invitation links (INV-02). */
export function invitationToken() {
  return randomBytes(12).toString('base64url');
}

type PlanStops = z.infer<typeof planStopsSchema>;

/**
 * Steps of a plan (INV-04). A stop from the catalog brings its position; one
 * whose place left the catalog keeps the host's words.
 */
async function planSteps(db: Executor, locale: Locale, stops: PlanStops) {
  const places = await placesByIds(
    db,
    locale,
    stops.flatMap((stop) => stop.placeId ?? []),
  );
  return stops.map((stop, sort) => {
    const place = places.find(({ id }) => id === stop.placeId);
    return {
      title: stop.title,
      startsAt: stop.startsAt ?? null,
      placeId: place?.id ?? null,
      location: place?.point ?? null,
      sort,
    };
  });
}

/** INV-04: the host replaces the plan of a private event. */
export async function setEventPlan(
  db: Executor,
  actor: Actor,
  input: { eventId: string; stops: PlanStops },
  locale: Locale,
) {
  const event = await loadManagedEvent(db, actor, input.eventId);
  if (event.visibility !== 'private') throw new AppError('BAD_REQUEST', 'errors.notFound');
  const steps = await planSteps(db, locale, input.stops);
  await db.delete(schema.itinerarySteps).where(eq(schema.itinerarySteps.eventId, event.id));
  if (steps.length > 0) {
    await db
      .insert(schema.itinerarySteps)
      .values(steps.map((step) => ({ ...step, eventId: event.id })));
  }
}

/**
 * INV-01: a private event in one step (title, date, place, cover), published
 * at once with a shareable invitation link. Private events are never listed.
 */
export async function createQuickPrivateEvent(
  db: Executor,
  deps: Pick<ServiceDeps, 'storage' | 'google'>,
  actor: Actor,
  input: z.infer<typeof quickPrivateEventSchema>,
  locale: Locale,
) {
  if (input.startsAt <= new Date()) throw new AppError('BAD_REQUEST', 'errors.dateInPast');
  const coverMediaId = await attachableMedia(db, actor, input.coverMediaId, 'cover');
  const google =
    !input.placeId && input.googlePlaceId
      ? await placeAddress(db, deps, locale, { googleId: input.googlePlaceId })
      : null;
  const location = input.placeId ? await placeLocation(db, input.placeId) : (google?.point ?? null);
  const steps = await planSteps(db, locale, input.stops);
  const [template] = await db
    .select()
    .from(schema.templates)
    .where(eq(schema.templates.key, input.templateKey));
  if (!template) throw new AppError('NOT_FOUND', 'errors.notFound');
  const [event] = await db
    .insert(schema.events)
    .values({
      slug: makeSlug(input.title),
      creatorId: actor.userId,
      templateId: template.id,
      categoryId: template.categoryId,
      model: 'private',
      status: 'published',
      visibility: 'private',
      title: input.title,
      description: input.description ?? null,
      language: locale,
      coverMediaId: coverMediaId ?? null,
      startsAt: input.startsAt,
      venueName: input.venueName ?? null,
      address: google?.address ?? null,
      city: input.city ?? google?.city ?? null,
      placeId: input.placeId ?? null,
      googlePlaceId: google ? input.googlePlaceId : null,
      location,
      locationHiddenUntilBooking: input.locationHiddenUntilBooking,
      registrationType: 'free_rsvp',
      cancellationPolicy: 'flexible',
      brief: localizeBrief(template.definition.defaultBrief, locale),
      publishedAt: new Date(),
    })
    .returning();
  if (coverMediaId) {
    await db
      .update(schema.media)
      .set({ eventId: event!.id })
      .where(eq(schema.media.id, coverMediaId));
  }
  if (steps.length > 0) {
    await db
      .insert(schema.itinerarySteps)
      .values(steps.map((step) => ({ ...step, eventId: event!.id })));
  }
  const token = invitationToken();
  await db.insert(schema.invitations).values({
    eventId: event!.id,
    invitedById: actor.userId,
    channel: 'link',
    token,
  });
  // The host is on the guest list as "going".
  await db.insert(schema.rsvps).values({
    eventId: event!.id,
    userId: actor.userId,
    status: 'going',
    respondedAt: new Date(),
  });
  return { eventId: event!.id, token };
}

/** The link invitation of an event (created on demand) for the host to share. */
export async function getOrCreateLinkInvitation(db: Executor, actor: Actor, eventId: string) {
  await loadManagedEvent(db, actor, eventId);
  const [existing] = await db
    .select()
    .from(schema.invitations)
    .where(and(eq(schema.invitations.eventId, eventId), eq(schema.invitations.channel, 'link')))
    .limit(1);
  if (existing) return { token: existing.token };
  const token = invitationToken();
  await db
    .insert(schema.invitations)
    .values({ eventId, invitedById: actor.userId, channel: 'link', token });
  return { token };
}

async function loadInvitation(db: Executor, token: string) {
  const [row] = await db
    .select({
      invitation: schema.invitations,
      event: schema.events,
      hostName: schema.users.name,
    })
    .from(schema.invitations)
    .innerJoin(schema.events, eq(schema.events.id, schema.invitations.eventId))
    .innerJoin(schema.users, eq(schema.users.id, schema.events.creatorId))
    .where(eq(schema.invitations.token, token))
    .limit(1);
  if (!row || row.event.deletedAt || row.event.hiddenAt)
    throw new AppError('NOT_FOUND', 'errors.notFound');
  return row;
}

async function guestList(db: Executor, eventId: string) {
  return db
    .select({
      name: schema.users.name,
      guestName: schema.rsvps.guestName,
      image: schema.users.image,
      status: schema.rsvps.status,
      plusOnes: schema.rsvps.plusOnes,
      dietaryNotes: schema.rsvps.dietaryNotes,
    })
    .from(schema.rsvps)
    .innerJoin(schema.users, eq(schema.users.id, schema.rsvps.userId))
    .where(eq(schema.rsvps.eventId, eventId))
    .orderBy(asc(schema.rsvps.respondedAt));
}

/**
 * INV-02: the invitation page. Anyone with the link sees the invitation; the
 * guest list is shown only to the host and to guests who answered (TRS-06),
 * and dietary notes only to the host. The address stays hidden until the
 * guest says they are going, when the host chose so.
 */
export async function getInvitation(db: Executor, actor: Actor | null, token: string) {
  const { invitation, event, hostName } = await loadInvitation(db, token);
  if (invitation.seenAt === null && actor && actor.userId !== event.creatorId) {
    await db
      .update(schema.invitations)
      .set({ seenAt: new Date() })
      .where(eq(schema.invitations.id, invitation.id));
  }
  const [mine] = actor
    ? await db
        .select()
        .from(schema.rsvps)
        .where(and(eq(schema.rsvps.eventId, event.id), eq(schema.rsvps.userId, actor.userId)))
        .limit(1)
    : [];
  const isHost = actor?.userId === event.creatorId;
  const answered = Boolean(mine) || isHost;
  const guests = answered ? await guestList(db, event.id) : [];
  const counts = { going: 0, maybe: 0, notGoing: 0 };
  for (const g of answered ? guests : await guestList(db, event.id)) {
    if (g.status === 'going') counts.going += 1 + g.plusOnes;
    if (g.status === 'maybe') counts.maybe += 1;
    if (g.status === 'not_going') counts.notGoing += 1;
  }
  const showAddress = !event.locationHiddenUntilBooking || isHost || mine?.status === 'going';
  const [media, steps] = await Promise.all([
    loadMediaRefs(db, [event.coverMediaId]),
    // The plan says where to go: it stays hidden with the address.
    showAddress
      ? db
          .select()
          .from(schema.itinerarySteps)
          .where(eq(schema.itinerarySteps.eventId, event.id))
          .orderBy(asc(schema.itinerarySteps.day), asc(schema.itinerarySteps.sort))
      : [],
  ]);
  return {
    eventId: event.id,
    title: event.title,
    description: event.description,
    coverUrl: event.coverUrl,
    coverMedia: pickMedia(media, event.coverMediaId),
    startsAt: event.startsAt,
    venueName: showAddress ? event.venueName : null,
    address: showAddress ? event.address : null,
    /** The host shares the address only with guests who are going. */
    addressHidden: !showAddress,
    city: event.city,
    /** Exact position, when the event happens at a place of the catalog. */
    point:
      showAddress && event.location
        ? { ...event.location, fromCatalog: event.placeId !== null }
        : null,
    plan: steps.map((step) => ({
      id: step.id,
      title: step.title,
      startsAt: step.startsAt,
      placeId: step.placeId,
      point: step.location,
    })),
    status: event.status,
    hostName,
    isHost,
    myRsvp: mine
      ? {
          status: mine.status,
          plusOnes: mine.plusOnes,
          dietaryNotes: mine.dietaryNotes,
          guestName: mine.guestName,
        }
      : null,
    counts,
    guests: guests.map((g) => ({
      name: g.guestName ?? g.name,
      image: g.image,
      status: g.status,
      plusOnes: g.plusOnes,
      dietaryNotes: isHost ? g.dietaryNotes : null,
    })),
  };
}

/**
 * INV-03: answer an invitation (going, maybe, not going, +1s, dietary notes).
 * Works for guests without an account through an anonymous session.
 */
export async function respondToInvitation(
  db: Executor,
  actor: Actor | null,
  input: z.infer<typeof rsvpInputSchema>,
) {
  if (!actor) throw new AppError('UNAUTHORIZED', 'errors.signInRequired');
  const { invitation, event } = await loadInvitation(db, input.token);
  if (event.status === 'cancelled' || event.startsAt < new Date()) {
    throw new AppError('BAD_REQUEST', 'errors.eventNotBookable');
  }
  if (actor.isAnonymous && !input.guestName) {
    throw new AppError('BAD_REQUEST', 'errors.nameRequired');
  }
  await db
    .insert(schema.rsvps)
    .values({
      eventId: event.id,
      userId: actor.userId,
      invitationId: invitation.id,
      guestName: actor.isAnonymous ? (input.guestName ?? null) : null,
      status: input.status,
      plusOnes: input.status === 'going' ? input.plusOnes : 0,
      dietaryNotes: input.dietaryNotes ?? null,
      respondedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [schema.rsvps.eventId, schema.rsvps.userId],
      set: {
        status: input.status,
        plusOnes: input.status === 'going' ? input.plusOnes : 0,
        dietaryNotes: input.dietaryNotes ?? null,
        ...(actor.isAnonymous && input.guestName ? { guestName: input.guestName } : {}),
        respondedAt: new Date(),
      },
    });
}

/** The host's private events with their invitation link token. */
export async function listHostedPrivateEvents(db: Executor, actor: Actor) {
  const rows = await db
    .select({
      id: schema.events.id,
      title: schema.events.title,
      startsAt: schema.events.startsAt,
      status: schema.events.status,
      coverUrl: schema.events.coverUrl,
      coverMediaId: schema.events.coverMediaId,
      token: schema.invitations.token,
    })
    .from(schema.events)
    .leftJoin(
      schema.invitations,
      and(eq(schema.invitations.eventId, schema.events.id), eq(schema.invitations.channel, 'link')),
    )
    .where(and(eq(schema.events.creatorId, actor.userId), eq(schema.events.visibility, 'private')))
    .orderBy(asc(schema.events.startsAt));
  const media = await loadMediaRefs(
    db,
    rows.map((row) => row.coverMediaId),
  );
  return rows.map(({ coverMediaId, ...row }) => ({
    ...row,
    coverMedia: pickMedia(media, coverMediaId),
  }));
}
