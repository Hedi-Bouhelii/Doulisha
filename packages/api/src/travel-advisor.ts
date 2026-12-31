import type { Locale } from '@doulisha/i18n';
import type { TripadvisorList } from '@doulisha/templates';
import { z } from 'zod';

import { distanceKm, type Point } from './domain/planner-rank';

/**
 * Travel Advisor (RapidAPI): data of Tripadvisor sold by a third party, called
 * from our server with its own key (ADR 0034). Every request counts against a
 * small monthly quota. Only place ids are stored; reviews are never read,
 * because they hold travellers' names; nothing from here is drawn on Google's
 * map.
 */
export interface TravelAdvisor {
  /** One request, up to 30 places. Their positions are not in it. */
  list: (list: TripadvisorList, area: TripadvisorArea) => Promise<TripadvisorPlace[]>;
  /** One request: the places closest to one of theirs, itself included, with their positions. */
  nearby: (id: string, locale: Locale) => Promise<TripadvisorPlace[]>;
  /** One request: address, contacts and exact link; a position for restaurants only. */
  details: (id: string, locale: Locale) => Promise<TripadvisorPlace | null>;
  /** What its last answer said of the quota. */
  quota: () => { remaining: number; resetsAt: Date } | null;
  /** Requests a month before our own catalog takes over. */
  monthlyLimit: number;
}

export interface TripadvisorArea {
  center: Point;
  /** Half the side of a square: the service takes no circle. */
  radiusKm: number;
  locale: Locale;
}

export interface TripadvisorPlace {
  /** `restaurant-123`: its number and what it takes to read it again. */
  id: string;
  name: string;
  /** "Musées d'art", in the reader's language. */
  kind: string | null;
  /** Null when they do not know it: never guessed. */
  point: Point | null;
  address: string | null;
  rating: number | null;
  ratings: number;
  phone: string | null;
  website: string | null;
  photo: string | null;
  /** Its page on Tripadvisor. */
  url: string;
}

/** Holds no key, no search and no position: it goes to the logs. */
export class TravelAdvisorError extends Error {
  override name = 'TravelAdvisorError';
}

type Kind = TripadvisorList['of'];
const LANG: Record<Locale, string> = { ar: 'ar', fr: 'fr_FR', en: 'en_US' };
/** Required, but the box alone selects the places. */
const TUNIS_GEO_ID = 293758;
const DAY_MS = 86_400_000;
/**
 * Where they put the places of Tunis they cannot locate (December 2026): this
 * close to it, a position says nothing. In other towns, places that share one
 * spot give the default away (`pointsOf`).
 */
const DEFAULT_SPOT: Point = { lat: 36.8065, lng: 10.18153 };
const DEFAULT_SPOT_KM = 0.06;

const string = z.object({ string: z.string() }).nullish();
const bubbleRating = z.object({ rating: z.number().nullish(), numberReviews: string }).nullish();
const cardSchema = z.object({
  stableDiffingType: z.string().nullish(),
  saveId: z.object({ id: z.coerce.string().regex(/^\d{1,12}$/) }),
  cardTitle: z.object({ string: z.string().min(1) }),
  primaryInfo: z.object({ text: z.string().nullish() }).nullish(),
  bubbleRating,
  cardPhoto: z
    .object({ sizes: z.object({ urlTemplate: z.string().nullish() }).nullish() })
    .nullish(),
});
const geoPoint = z.object({ latitude: z.number(), longitude: z.number() });
const pinSchema = z.object({
  geoPoint,
  tapInteraction: z.object({
    nestedInteractions: z.array(
      z.object({
        value: z
          .object({ action: z.object({ cardStableDiffingId: z.string().nullish() }).nullish() })
          .nullish(),
      }),
    ),
  }),
});
const unknowns = z
  .array(z.unknown())
  .nullish()
  .transform((list) => list ?? []);
const sectionsSchema = z.object({
  mapSections: z
    .array(z.object({ content: unknowns, pins: unknowns }))
    .nullish()
    .transform((list) => list ?? []),
});
const detailSchema = z.object({
  container: z
    .object({ shareInfo: z.object({ webUrl: z.string().nullish() }).nullish() })
    .nullish(),
  sections: z.array(z.looseObject({ __typename: z.string() })),
});
const overviewSchema = z.object({
  name: z.string().min(1),
  bubbleRating,
  tagsV2: z.object({ text: z.string().nullish() }).nullish(),
  contactLinks: z
    .array(z.object({ link: z.object({ externalUrl: z.string().nullish() }).nullish() }).nullish())
    .nullish(),
});
const heroSchema = z.object({
  heroContent: z.array(
    z
      .object({
        data: z
          .object({
            photoSizeDynamic: z.object({ urlTemplate: z.string().nullish() }).nullish(),
          })
          .nullish(),
      })
      .nullish(),
  ),
});
const locationSchema = z.object({
  address: z.object({ address: z.string().nullish(), geoPoint: geoPoint.nullish() }),
});

/** The items that have the expected shape: one odd card must not lose the others. */
const readable = <T>(schema: z.ZodType<T>, items: unknown[]): T[] =>
  items.flatMap((item) => {
    const parsed = schema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });

/** Arabic answers wrap every text in invisible marks of direction. */
const clean = (text: string | null | undefined) =>
  (text ?? '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();

/** "€€ - €€€ • Italienne • Pizza": the price is not what the place is. */
const firstLabel = (text: string | null | undefined): string | null =>
  clean(text)
    .split('•')
    .map((label) => label.trim())
    .find((label) => label && !/^[€$\s-]+$/.test(label)) ?? null;

const score = (given: z.output<typeof bubbleRating>) => ({
  rating: given?.rating || null,
  // "(1 524)"
  ratings: Number(clean(given?.numberReviews?.string).replace(/\D/g, '')) || 0,
});

function httpUrl(value: string | null | undefined, host?: RegExp): string | null {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (host) return url.protocol === 'https:' && host.test(url.hostname) ? value : null;
  return /^https?:$/.test(url.protocol) ? value : null;
}

/** A size their image server accepts: it refuses some others, such as 600x450. */
const photoOf = (template: string | null | undefined) =>
  httpUrl(
    template?.replace('{width}', '500').replace('{height}', '400'),
    /(^|\.)tripadvisor\.com$/,
  );

function placeUrl(webUrl: string | null | undefined, number: string): string {
  const exact = httpUrl(webUrl, /(^|\.)tripadvisor(\.[a-z]{2,3}){1,2}$/);
  return exact ?? `https://www.tripadvisor.com/${number}`;
}

function realPoint({ latitude: lat, longitude: lng }: z.output<typeof geoPoint>): Point | null {
  const point = { lat, lng };
  return distanceKm(point, DEFAULT_SPOT) < DEFAULT_SPOT_KM ? null : point;
}

function toPlace(kind: Kind, card: z.output<typeof cardSchema>): TripadvisorPlace {
  const number = card.saveId.id;
  return {
    id: `${kind}-${number}`,
    name: clean(card.cardTitle.string),
    kind: firstLabel(card.primaryInfo?.text),
    point: null,
    address: null,
    ...score(card.bubbleRating),
    phone: null,
    website: null,
    photo: photoOf(card.cardPhoto?.sizes?.urlTemplate),
    url: placeUrl(null, number),
  };
}

/** Positions by card. Two places on the same spot are on a default one, not on their own. */
function pointsOf(pins: z.output<typeof pinSchema>[]): Map<string, Point> {
  const spot = ({ geoPoint: at }: (typeof pins)[number]) => `${at.latitude},${at.longitude}`;
  const shared = new Map<string, number>();
  for (const pin of pins) shared.set(spot(pin), (shared.get(spot(pin)) ?? 0) + 1);
  const points = new Map<string, Point>();
  for (const pin of pins) {
    const point = shared.get(spot(pin)) === 1 ? realPoint(pin.geoPoint) : null;
    if (!point) continue;
    for (const { value } of pin.tapInteraction.nestedInteractions) {
      if (value?.action?.cardStableDiffingId) points.set(value.action.cardStableDiffingId, point);
    }
  }
  return points;
}

function toDetails(
  kind: Kind,
  number: string,
  detail: z.output<typeof detailSchema>,
): TripadvisorPlace | null {
  const section = <T>(name: string, schema: z.ZodType<T>): T | undefined =>
    readable(
      schema,
      detail.sections.filter(({ __typename }) => __typename === `AppPresentation_${name}`),
    )[0];
  const overview = section('PoiOverview', overviewSchema);
  if (!overview) return null;
  const at = section('PoiLocation', locationSchema)?.address;
  const links = (overview.contactLinks ?? []).flatMap(
    (contact) => contact?.link?.externalUrl ?? [],
  );
  const phone = links.find((link) => link.startsWith('tel:'));
  return {
    id: `${kind}-${number}`,
    name: clean(overview.name),
    kind: firstLabel(overview.tagsV2?.text),
    point: at?.geoPoint ? realPoint(at.geoPoint) : null,
    address: clean(at?.address) || null,
    ...score(overview.bubbleRating),
    phone: phone ? phone.slice('tel:'.length).replaceAll('%20', ' ').replaceAll('%2B', '+') : null,
    website: links.map((link) => httpUrl(link)).find(Boolean) ?? null,
    photo: photoOf(
      section('PoiHeroStandard', heroSchema)?.heroContent[0]?.data?.photoSizeDynamic?.urlTemplate,
    ),
    url: placeUrl(detail.container?.shareInfo?.webUrl, number),
  };
}

function boxAround({ lat, lng }: Point, km: number) {
  const north = km / 111.32;
  const east = north / Math.cos((lat * Math.PI) / 180);
  return {
    northEastCorner: { latitude: lat + north, longitude: lng + east },
    southWestCorner: { latitude: lat - north, longitude: lng - east },
  };
}

export function createTravelAdvisor(options: {
  apiKey: string;
  host: string;
  monthlyLimit: number;
  fetch?: typeof fetch;
  timeoutMs?: number;
  now?: () => Date;
}): TravelAdvisor {
  const { apiKey, host, timeoutMs = 10_000, now = () => new Date() } = options;
  const send = options.fetch ?? fetch;
  let quota: ReturnType<TravelAdvisor['quota']> = null;

  /** Failures also come as HTTP 200, with `errors` and no `data`. */
  async function call<T>(
    path: string,
    locale: Locale,
    body: unknown,
    field: string,
    schema: z.ZodType<T>,
  ): Promise<T[]> {
    let response: Response;
    let answer: unknown;
    try {
      response = await send(
        `https://${host}${path}?${new URLSearchParams({ currency: 'TND', units: 'km', lang: LANG[locale] })}`,
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-rapidapi-key': apiKey,
            'x-rapidapi-host': host,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(timeoutMs),
        },
      );
      const header = (name: string) =>
        Number(response.headers.get(`x-ratelimit-requests-${name}`) ?? NaN);
      if (Number.isFinite(header('remaining')) && Number.isFinite(header('reset'))) {
        quota = {
          remaining: header('remaining'),
          resetsAt: new Date(now().getTime() + header('reset') * 1000),
        };
      }
      answer = await response.json();
    } catch (error) {
      throw new TravelAdvisorError(error instanceof Error ? error.name : 'network');
    }
    if (!response.ok) throw new TravelAdvisorError(`HTTP ${response.status}`);
    const envelope = z.object({ data: z.record(z.string(), z.unknown()) }).safeParse(answer);
    const found = envelope.success ? envelope.data.data[field] : undefined;
    if (found === undefined || found === null) throw new TravelAdvisorError('no data');
    const parsed = z.array(schema).safeParse([found].flat());
    if (!parsed.success) throw new TravelAdvisorError('unexpected answer');
    return parsed.data;
  }

  const split = (id: string) => {
    const [kind, number] = id.split('-') as [Kind, string];
    return { kind, number };
  };
  const inDays = (days: number) =>
    new Date(now().getTime() + days * DAY_MS).toISOString().slice(0, 10);

  return {
    monthlyLimit: options.monthlyLimit,
    quota: () => quota,

    async list(wanted, { center, radiusKm, locale }) {
      const filter = (id: string, value: string | undefined) =>
        value === undefined ? [] : [{ id, value: [value] }];
      const filters =
        wanted.of === 'attraction'
          ? [...filter('category', wanted.category), ...filter('type', wanted.type)]
          : filter('meal', wanted.meal);
      const lists = await call(
        `/${wanted.of}s/v2/list`,
        locale,
        { geoId: TUNIS_GEO_ID, boundingBox: boxAround(center, radiusKm), filters },
        'AppPresentation_queryAppListV2',
        sectionsSchema,
      );
      const cards = lists.flatMap(({ mapSections }) => mapSections.flatMap((s) => s.content));
      return readable(cardSchema, cards).map((card) => toPlace(wanted.of, card));
    },

    async nearby(id, locale) {
      const { kind, number } = split(id);
      const found = await call(
        '/locations/v2/list-nearby',
        locale,
        {
          contentId: number,
          contentType: kind,
          filters: [{ id: 'placetype', value: [kind.toUpperCase()] }],
        },
        'AppPresentation_queryNearToALocation',
        sectionsSchema,
      );
      const sections = found.flatMap(({ mapSections }) => mapSections);
      const points = pointsOf(
        readable(
          pinSchema,
          sections.flatMap(({ pins }) => pins),
        ),
      );
      return readable(
        cardSchema,
        sections.flatMap(({ content }) => content),
      ).map((card) => ({
        ...toPlace(kind, card),
        point: points.get(card.stableDiffingType ?? '') ?? null,
      }));
    },

    async details(id, locale) {
      const { kind, number } = split(id);
      const [detail] = await call(
        `/${kind}s/v2/get-details`,
        locale,
        {
          contentId: number,
          // Required by the service; prices and tables are not shown.
          ...(kind === 'attraction'
            ? {
                startDate: inDays(14),
                endDate: inDays(15),
                pax: [{ ageBand: 'ADULT', count: 2 }],
              }
            : { reservationTime: `${inDays(14)}T20:00`, partySize: 2 }),
        },
        'AppPresentation_queryAppDetailV2',
        detailSchema,
      );
      return detail ? toDetails(kind, number, detail) : null;
    },
  };
}
