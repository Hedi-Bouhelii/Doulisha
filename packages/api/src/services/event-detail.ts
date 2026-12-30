import type { Db } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { Locale } from '@doulisha/i18n';
import type { MediaRef } from '@doulisha/storage';
import type { EventBrief, TemplateField } from '@doulisha/templates';
import { and, asc, eq, inArray, isNull } from 'drizzle-orm';

import { AppError } from '../errors';
import { type Actor, canManageEvent } from '../permissions';
import { isBookable } from './booking';
import { placesLeft } from './events';
import { loadMediaRefs, pickMedia } from './media-refs';

export interface EventDetailDto {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  language: Locale;
  coverUrl: string | null;
  /** The MED cover (ADR 0026); shown instead of `coverUrl` when set. */
  coverMedia: MediaRef | null;
  status: (typeof schema.eventStatus.enumValues)[number];
  visibility: (typeof schema.eventVisibility.enumValues)[number];
  audience: string[];
  model: (typeof schema.eventModel.enumValues)[number];
  startsAt: Date;
  endsAt: Date | null;
  venueName: string | null;
  /** Null when the organizer reveals the address after booking (EVT-02). */
  address: string | null;
  city: string | null;
  locationHidden: boolean;
  /** Exact position, when known and not kept for participants. */
  point: { lat: number; lng: number; fromCatalog: boolean } | null;
  minAge: number | null;
  capacity: number | null;
  placesTaken: number;
  placesLeft: number | null;
  registrationType: (typeof schema.registrationType.enumValues)[number];
  priceFromMillimes: number | null;
  cancellationPolicy: (typeof schema.cancellationPolicy.enumValues)[number];
  brief: EventBrief;
  category: { slug: string; name: string; icon: string; accent: string };
  templateName: string;
  organizer: {
    name: string;
    slug: string;
    logoUrl: string | null;
    logoMedia: MediaRef | null;
    bio: string | null;
    verified: boolean;
  } | null;
  ticketTypes: {
    id: string;
    name: string;
    kind: string;
    priceMillimes: number;
    soldOut: boolean;
  }[];
  meetingPoints: { id: string; name: string; meetAt: Date }[];
  programme: { id: string; title: string; startsAt: Date | null; day: number }[];
  /** Attendees who chose to show their attendance publicly (ACC-06). */
  publicAttendees: { name: string; image: string | null }[];
  /** Bookings are open now (dates, status); a full event may still take a waitlist. */
  bookingOpen: boolean;
  waitlistEnabled: boolean;
  /** The viewer is the creator, the organizer's owner or an admin. */
  canManage: boolean;
  /**
   * The template's own fields the organizer filled in (line-up, genre,
   * difficulty, distance…), labelled in the reader's language. A null value
   * is a yes/no field that is "yes".
   */
  facts: { key: string; label: string; value: string | null }[];
}

/** Statuses a visitor may open. Drafts stay private to their organizer. */
const viewableStatuses = ['published', 'full', 'closed', 'ongoing', 'completed'] as const;

/**
 * An event page (DSC-03). Private events are never shown here; they are only
 * reachable through an invitation (INV-02, Phase 2), so they return NOT_FOUND
 * like missing events and nobody can probe for them (TRS-06).
 */
export async function getEventBySlug(
  db: Db,
  locale: Locale,
  slug: string,
  actor: Actor | null = null,
): Promise<EventDetailDto> {
  const e = schema.events;
  const [row] = await db
    .select({
      event: e,
      category: schema.categories,
      templateName: schema.templates.name,
      templateDefinition: schema.templates.definition,
      organizer: schema.organizerProfiles,
    })
    .from(e)
    .innerJoin(schema.categories, eq(schema.categories.id, e.categoryId))
    .innerJoin(schema.templates, eq(schema.templates.id, e.templateId))
    .leftJoin(schema.organizerProfiles, eq(schema.organizerProfiles.id, e.organizerProfileId))
    .where(
      and(
        eq(e.slug, slug),
        inArray(e.visibility, ['public', 'unlisted']),
        inArray(e.status, [...viewableStatuses]),
        isNull(e.deletedAt),
        isNull(e.hiddenAt),
      ),
    )
    .limit(1);
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
  const { event, category, templateName, templateDefinition, organizer } = row;

  const [tickets, points, steps, attendees, media] = await Promise.all([
    db
      .select()
      .from(schema.ticketTypes)
      .where(and(eq(schema.ticketTypes.eventId, event.id), eq(schema.ticketTypes.isActive, true)))
      .orderBy(asc(schema.ticketTypes.sort)),
    db
      .select()
      .from(schema.meetingPoints)
      .where(eq(schema.meetingPoints.eventId, event.id))
      .orderBy(asc(schema.meetingPoints.sort)),
    db
      .select()
      .from(schema.itinerarySteps)
      .where(eq(schema.itinerarySteps.eventId, event.id))
      .orderBy(asc(schema.itinerarySteps.day), asc(schema.itinerarySteps.sort)),
    db
      .select({ name: schema.users.name, image: schema.users.image })
      .from(schema.attendees)
      .innerJoin(schema.users, eq(schema.users.id, schema.attendees.userId))
      .innerJoin(schema.profiles, eq(schema.profiles.userId, schema.users.id))
      .where(
        and(
          eq(schema.attendees.eventId, event.id),
          eq(schema.profiles.attendanceVisibility, 'public'),
        ),
      )
      .limit(6),
    loadMediaRefs(db, [event.coverMediaId, organizer?.logoMediaId]),
  ]);

  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    language: event.language,
    coverUrl: event.coverUrl,
    coverMedia: pickMedia(media, event.coverMediaId),
    status: event.status,
    visibility: event.visibility,
    audience: event.audience,
    model: event.model,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    venueName: event.venueName,
    address: event.locationHiddenUntilBooking ? null : event.address,
    city: event.city,
    locationHidden: event.locationHiddenUntilBooking,
    point:
      event.location && !event.locationHiddenUntilBooking
        ? { ...event.location, fromCatalog: event.placeId !== null }
        : null,
    minAge: event.minAge,
    capacity: event.capacity,
    placesTaken: event.placesTaken,
    placesLeft: placesLeft(event.capacity, event.placesTaken),
    registrationType: event.registrationType,
    priceFromMillimes: event.priceFromMillimes,
    cancellationPolicy: event.cancellationPolicy,
    brief: event.brief,
    category: {
      slug: category.slug,
      name: category.name[locale],
      icon: category.icon,
      accent: category.accent,
    },
    templateName: templateName[locale],
    organizer: organizer
      ? {
          name: organizer.name,
          slug: organizer.slug,
          logoUrl: organizer.logoUrl,
          logoMedia: pickMedia(media, organizer.logoMediaId),
          bio: organizer.bio,
          verified: organizer.verifiedAt !== null,
        }
      : null,
    ticketTypes: tickets.map((t) => ({
      id: t.id,
      name: t.name,
      kind: t.kind,
      priceMillimes: t.priceMillimes,
      soldOut: t.quantity !== null && t.sold >= t.quantity,
    })),
    meetingPoints: points.map((p) => ({ id: p.id, name: p.name, meetAt: p.meetAt })),
    programme: steps.map((s) => ({ id: s.id, title: s.title, startsAt: s.startsAt, day: s.day })),
    publicAttendees: attendees,
    facts: templateFacts(templateDefinition.fields, event.details, locale),
    bookingOpen: isBookable(event),
    waitlistEnabled: event.waitlistEnabled,
    canManage: canManageEvent(actor, {
      creatorId: event.creatorId,
      organizerOwnerId: organizer?.ownerUserId ?? null,
    }),
  };
}

/** Filled-in template fields as label and display value (DSC-03). */
export function templateFacts(
  fields: TemplateField[],
  details: Record<string, unknown>,
  locale: Locale,
): EventDetailDto['facts'] {
  const facts: EventDetailDto['facts'] = [];
  for (const field of fields) {
    const value = details[field.key];
    if (value === undefined || value === null || value === '' || field.type === 'gpx') continue;
    const label = field.label[locale];
    switch (field.type) {
      case 'number': {
        if (typeof value !== 'number') break;
        const shown = field.unit
          ? `${value} ${field.unit}`
          : field.max !== undefined && field.max <= 10
            ? `${value} / ${field.max}`
            : String(value);
        facts.push({ key: field.key, label, value: shown });
        break;
      }
      case 'text':
        if (typeof value === 'string' && value.trim()) {
          facts.push({ key: field.key, label, value: value.trim() });
        }
        break;
      case 'select': {
        const values = Array.isArray(value) ? value : [value];
        const shown = values
          .map((v) => field.options.find((o) => o.value === v)?.label[locale])
          .filter(Boolean)
          .join(', ');
        if (shown) facts.push({ key: field.key, label, value: shown });
        break;
      }
      case 'boolean':
        if (value === true) facts.push({ key: field.key, label, value: null });
        break;
    }
  }
  return facts;
}
