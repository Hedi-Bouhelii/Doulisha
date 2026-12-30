import type { Locale } from '@doulisha/i18n';
import { z } from 'zod';

/**
 * The Google Maps web services, called from our server with its own key:
 * Places API (New) and Geocoding API. Their terms, which every use follows:
 * only place ids are stored; names, photos, ratings and reviews are read again
 * each time; what comes from here is never drawn on another map.
 */
export interface GoogleMaps {
  search: (input: GoogleSearch) => Promise<GooglePlace[]>;
  /** Null when Google no longer knows it. */
  details: (id: string, locale: Locale) => Promise<GooglePlace | null>;
  reviews: (id: string, locale: Locale) => Promise<GoogleReviews | null>;
  suggest: (text: string, locale: Locale) => Promise<GoogleSuggestion[]>;
  /** The postal address of one of its places. */
  addressOf: (id: string, locale: Locale) => Promise<GoogleAddress | null>;
  /** The town at a position. */
  townAt: (point: Point, locale: Locale) => Promise<string | null>;
  /** A short-lived address of the picture itself, without our key. */
  photo: (name: string, width: number) => Promise<string | null>;
  /** Where our pages load a photo from: an address of ours. */
  photoUrl: (name: string) => string;
  /** Dollars a day before our own catalog takes over. */
  dailyBudgetUsd: number;
}

interface Point {
  lat: number;
  lng: number;
}

export interface GoogleSearch {
  /** Categories of Table A; empty to search by text only. */
  types: readonly string[];
  query: string;
  /** Null for the whole country. */
  center: Point | null;
  radiusKm: number;
  locale: Locale;
  limit: number;
}

export interface GooglePhoto {
  name: string;
  authors: { name: string; url: string | null }[];
}

export interface GooglePlace {
  id: string;
  name: string;
  /** "Tunisian restaurant", in the reader's language. */
  kind: string | null;
  types: string[];
  address: string | null;
  point: Point;
  rating: number | null;
  ratings: number;
  phone: string | null;
  website: string | null;
  mapsUrl: string | null;
  photo: GooglePhoto | null;
}

export interface GoogleReviews {
  mapsUrl: string | null;
  reviews: {
    author: string;
    authorUrl: string | null;
    authorPhoto: string | null;
    rating: number;
    text: string;
    when: string;
  }[];
}

export interface GoogleSuggestion {
  id: string;
  name: string;
  detail: string;
}

export interface GoogleAddress {
  address: string;
  city: string | null;
  point: Point;
}

/** Thrown for anything but an answer; callers use our own catalog instead. */
export class GoogleMapsError extends Error {}

const PLACES = 'https://places.googleapis.com/v1';
const GEOCODE = 'https://maps.googleapis.com/maps/api/geocode/json';
/** Low and high corners of Tunisia. */
const TUNISIA = {
  low: { latitude: 30.2, longitude: 7.5 },
  high: { latitude: 37.6, longitude: 11.7 },
};
/** The most Google accepts. */
const MAX_RADIUS_M = 50_000;
/** A hotel with a restaurant or a pool is still a hotel. */
const LODGING = ['hotel', 'resort_hotel', 'extended_stay_hotel', 'motel', 'hostel', 'lodging'];

const text = z.object({ text: z.string() });
const placeSchema = z.object({
  id: z.string(),
  displayName: text.optional(),
  primaryTypeDisplayName: text.optional(),
  primaryType: z.string().optional(),
  types: z.array(z.string()).default([]),
  shortFormattedAddress: z.string().optional(),
  formattedAddress: z.string().optional(),
  addressComponents: z
    .array(z.object({ shortText: z.string().optional(), types: z.array(z.string()).default([]) }))
    .default([]),
  location: z.object({ latitude: z.number(), longitude: z.number() }).optional(),
  businessStatus: z.string().optional(),
  rating: z.number().optional(),
  userRatingCount: z.number().optional(),
  internationalPhoneNumber: z.string().optional(),
  websiteUri: z.string().optional(),
  googleMapsUri: z.string().optional(),
  photos: z
    .array(
      z.object({
        name: z.string(),
        authorAttributions: z
          .array(z.object({ displayName: z.string().default(''), uri: z.string().optional() }))
          .default([]),
      }),
    )
    .default([]),
});

/** Only what the cards show: the fields asked for decide the price. */
const FIELDS = [
  'id',
  'displayName',
  'primaryType',
  'primaryTypeDisplayName',
  'types',
  'shortFormattedAddress',
  'formattedAddress',
  'addressComponents',
  'location',
  'businessStatus',
  'rating',
  'userRatingCount',
  'internationalPhoneNumber',
  'websiteUri',
  'googleMapsUri',
  'photos',
];

/** Google writes some without a scheme ("//lh3…"); anything but https is dropped. */
function httpsUrl(value: string | undefined): string | null {
  if (!value) return null;
  const url = value.startsWith('//') ? `https:${value}` : value;
  return /^https:\/\//i.test(url) ? url : null;
}

function toPlace(place: z.output<typeof placeSchema>): GooglePlace | null {
  if (!place.location || !place.displayName) return null;
  const [photo] = place.photos;
  return {
    id: place.id,
    name: place.displayName.text,
    kind: place.primaryTypeDisplayName?.text ?? null,
    types: [...new Set([place.primaryType, ...place.types].filter((type) => type !== undefined))],
    address: place.shortFormattedAddress ?? place.formattedAddress ?? null,
    point: { lat: place.location.latitude, lng: place.location.longitude },
    rating: place.rating ?? null,
    ratings: place.userRatingCount ?? 0,
    phone: place.internationalPhoneNumber ?? null,
    // Many small places only have an http address.
    website: /^https?:\/\//i.test(place.websiteUri ?? '') ? place.websiteUri! : null,
    mapsUrl: httpsUrl(place.googleMapsUri),
    photo: photo
      ? {
          name: photo.name,
          authors: photo.authorAttributions.map(({ displayName, uri }) => ({
            name: displayName,
            url: httpsUrl(uri),
          })),
        }
      : null,
  };
}

const abroad = ({ addressComponents }: z.output<typeof placeSchema>) => {
  const country = addressComponents.find(({ types }) => types.includes('country'));
  return country?.shortText !== undefined && country.shortText !== 'TN';
};

const geocodeSchema = z.object({
  status: z.string(),
  results: z
    .array(
      z.object({
        formatted_address: z.string(),
        address_components: z.array(
          z.object({ long_name: z.string(), types: z.array(z.string()) }),
        ),
        geometry: z.object({ location: z.object({ lat: z.number(), lng: z.number() }) }),
      }),
    )
    .default([]),
});
type GeocodeResult = z.output<typeof geocodeSchema>['results'][number];

/** The most precise name a person would call a town; the governorate is not one. */
const TOWN_TYPES = [
  'locality',
  'administrative_area_level_3',
  'administrative_area_level_2',
  'sublocality',
];
function townOf(results: GeocodeResult[]): string | null {
  for (const type of TOWN_TYPES) {
    for (const { address_components: parts } of results) {
      const found = parts.find(({ types }) => types.includes(type));
      if (found) return found.long_name;
    }
  }
  return null;
}

export function createGoogleMaps(options: {
  apiKey: string;
  dailyBudgetUsd: number;
  photoUrl: (name: string) => string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}): GoogleMaps {
  const { apiKey, timeoutMs = 6000 } = options;
  const send = options.fetch ?? fetch;

  /** The key travels in a header where Google allows it, and never in an error. */
  async function call(url: string, init: RequestInit = {}): Promise<unknown> {
    let response: Response;
    try {
      response = await send(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      throw new GoogleMapsError(error instanceof Error ? error.name : 'network');
    }
    if (response.status === 404) return null;
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const reason = z.object({ error: z.object({ status: z.string() }) }).safeParse(body);
      throw new GoogleMapsError(
        `HTTP ${response.status} ${reason.success ? reason.data.error.status : ''}`.trim(),
      );
    }
    return body;
  }

  const places = (path: string, fields: string, body?: unknown) =>
    call(`${PLACES}/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': fields,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

  function parse<T extends z.ZodType>(schema: T, body: unknown): z.output<T> {
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new GoogleMapsError('unexpected answer');
    return parsed.data;
  }

  async function geocode(params: Record<string, string>): Promise<GeocodeResult[]> {
    const query = new URLSearchParams({ ...params, region: 'tn', key: apiKey });
    const body = parse(geocodeSchema, await call(`${GEOCODE}?${query}`));
    if (body.status === 'ZERO_RESULTS' || body.status === 'NOT_FOUND') return [];
    // This API says no with "200 OK".
    if (body.status !== 'OK') throw new GoogleMapsError(body.status);
    return body.results;
  }

  return {
    dailyBudgetUsd: options.dailyBudgetUsd,
    photoUrl: options.photoUrl,

    async search({ types, query, center, radiusKm, locale, limit }) {
      const common = { languageCode: locale, regionCode: 'TN' };
      const fields = FIELDS.map((field) => `places.${field}`).join(',');
      const radius = Math.min(radiusKm * 1000, MAX_RADIUS_M);
      const stays = types.some((type) => [...LODGING, 'guest_house'].includes(type));
      const at = center && { latitude: center.lat, longitude: center.lng };
      const body =
        at && types.length > 0
          ? await places('places:searchNearby', fields, {
              ...common,
              includedTypes: types,
              ...(stays ? {} : { excludedPrimaryTypes: LODGING.filter((t) => t !== 'lodging') }),
              maxResultCount: limit,
              locationRestriction: { circle: { center: at, radius } },
            })
          : await places('places:searchText', fields, {
              ...common,
              textQuery: query,
              pageSize: limit,
              ...(at
                ? { locationBias: { circle: { center: at, radius } } }
                : { locationRestriction: { rectangle: TUNISIA } }),
            });
      const found = parse(z.object({ places: z.array(placeSchema).default([]) }), body ?? {});
      return found.places.flatMap((row) => {
        const place = toPlace(row);
        if (!place || abroad(row) || row.businessStatus === 'CLOSED_PERMANENTLY') return [];
        // A text search may bring back anything that resembles the words.
        if (types.length > 0 && !place.types.some((type) => types.includes(type))) return [];
        return !stays && LODGING.includes(row.primaryType ?? '') ? [] : [place];
      });
    },

    async details(id, locale) {
      const query = new URLSearchParams({ languageCode: locale, regionCode: 'TN' });
      const body = await places(`places/${encodeURIComponent(id)}?${query}`, FIELDS.join(','));
      return body === null ? null : toPlace(parse(placeSchema, body));
    },

    async reviews(id, locale) {
      const query = new URLSearchParams({ languageCode: locale, regionCode: 'TN' });
      const body = await places(
        `places/${encodeURIComponent(id)}?${query}`,
        'googleMapsUri,reviews',
      );
      if (body === null) return null;
      const found = parse(
        z.object({
          googleMapsUri: z.string().optional(),
          reviews: z
            .array(
              z.object({
                rating: z.number().default(0),
                text: text.optional(),
                relativePublishTimeDescription: z.string().default(''),
                authorAttribution: z
                  .object({
                    displayName: z.string().default(''),
                    uri: z.string().optional(),
                    photoUri: z.string().optional(),
                  })
                  .optional(),
              }),
            )
            .default([]),
        }),
        body,
      );
      return {
        mapsUrl: httpsUrl(found.googleMapsUri),
        reviews: found.reviews.map((review) => ({
          author: review.authorAttribution?.displayName ?? '',
          authorUrl: httpsUrl(review.authorAttribution?.uri),
          authorPhoto: httpsUrl(review.authorAttribution?.photoUri),
          rating: review.rating,
          text: review.text?.text ?? '',
          when: review.relativePublishTimeDescription,
        })),
      };
    },

    async suggest(input, locale) {
      const body = await places(
        'places:autocomplete',
        'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat',
        { input, languageCode: locale, regionCode: 'TN', includedRegionCodes: ['tn'] },
      );
      const found = parse(
        z.object({
          suggestions: z
            .array(
              z.object({
                placePrediction: z
                  .object({
                    placeId: z.string(),
                    structuredFormat: z.object({
                      mainText: text,
                      secondaryText: text.optional(),
                    }),
                  })
                  .optional(),
              }),
            )
            .default([]),
        }),
        body ?? {},
      );
      return found.suggestions.flatMap(({ placePrediction: place }) =>
        place
          ? [
              {
                id: place.placeId,
                name: place.structuredFormat.mainText.text,
                detail: place.structuredFormat.secondaryText?.text ?? '',
              },
            ]
          : [],
      );
    },

    async addressOf(id, locale) {
      const results = await geocode({ place_id: id, language: locale });
      const [first] = results;
      if (!first) return null;
      return {
        address: first.formatted_address,
        city: townOf(results),
        point: first.geometry.location,
      };
    },

    async townAt({ lat, lng }, locale) {
      return townOf(await geocode({ latlng: `${lat},${lng}`, language: locale }));
    },

    async photo(name, width) {
      const query = new URLSearchParams({ maxWidthPx: String(width), skipHttpRedirect: 'true' });
      const body = await call(`${PLACES}/${name}/media?${query}`, {
        headers: { 'X-Goog-Api-Key': apiKey },
      });
      if (body === null) return null;
      return httpsUrl(parse(z.object({ photoUri: z.string() }), body).photoUri);
    },
  };
}
