import { describe, expect, it, vi } from 'vitest';

import { createGoogleMaps, GoogleMapsError } from './google-maps';
import { costMicros } from './services/google-calls';

/** Answers shaped like the ones of Google's documentation (Places API New, Geocoding API). */
const place = (over: Record<string, unknown> = {}) => ({
  id: 'ChIJtest-place_1',
  displayName: { text: 'Dar Essai', languageCode: 'fr' },
  primaryType: 'restaurant',
  primaryTypeDisplayName: { text: 'Restaurant' },
  types: ['restaurant', 'food'],
  shortFormattedAddress: 'Rue de Test, Tunis',
  addressComponents: [{ longText: 'Tunisie', shortText: 'TN', types: ['country', 'political'] }],
  location: { latitude: 36.8, longitude: 10.18 },
  rating: 4.4,
  userRatingCount: 128,
  internationalPhoneNumber: '+216 71 000 000',
  websiteUri: 'http://example.tn',
  googleMapsUri: 'https://maps.google.com/?cid=1',
  photos: [
    {
      name: 'places/ChIJtest-place_1/photos/AbC',
      authorAttributions: [{ displayName: 'Amira', uri: '//maps.google.com/maps/contrib/1' }],
    },
  ],
  ...over,
});

function maps(body: unknown, status = 200) {
  const send = vi.fn((_url: string, _init?: RequestInit) =>
    Promise.resolve(Response.json(body, { status })),
  );
  const client = createGoogleMaps({
    apiKey: 'secret-key',
    dailyBudgetUsd: 5,
    photoUrl: (name) => `/photo?${name}`,
    fetch: send as unknown as typeof fetch,
  });
  const request = () => {
    const [url, init] = send.mock.calls[0]!;
    return {
      url,
      headers: new Headers(init?.headers),
      body: typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : null,
    };
  };
  return { client, request };
}

const around = {
  types: ['restaurant'],
  query: 'restaurant',
  center: { lat: 36.8, lng: 10.18 },
  radiusKm: 15,
  locale: 'fr' as const,
  limit: 15,
};

describe('Places API (New)', () => {
  it('searches the types of the activity around a point', async () => {
    const { client, request } = maps({ places: [place()] });
    const [found] = await client.search(around);
    expect(request().url).toBe('https://places.googleapis.com/v1/places:searchNearby');
    expect(request().headers.get('X-Goog-Api-Key')).toBe('secret-key');
    expect(request().headers.get('X-Goog-FieldMask')).toContain('places.rating');
    expect(request().body).toMatchObject({
      includedTypes: ['restaurant'],
      maxResultCount: 15,
      languageCode: 'fr',
      locationRestriction: {
        circle: { center: { latitude: 36.8, longitude: 10.18 }, radius: 15_000 },
      },
    });
    expect(found).toMatchObject({
      name: 'Dar Essai',
      kind: 'Restaurant',
      rating: 4.4,
      ratings: 128,
      phone: '+216 71 000 000',
      photo: { authors: [{ name: 'Amira', url: 'https://maps.google.com/maps/contrib/1' }] },
    });
  });

  it('searches the whole country by words, and leaves out what does not fit', async () => {
    const { client, request } = maps({
      places: [
        place(),
        place({ id: 'closed-place-1', businessStatus: 'CLOSED_PERMANENTLY' }),
        place({ id: 'other-kind-12', primaryType: 'pharmacy', types: ['pharmacy'] }),
        place({ id: 'hotel-with-one', primaryType: 'hotel', types: ['hotel', 'restaurant'] }),
        place({
          id: 'another-country',
          addressComponents: [{ shortText: 'DZ', types: ['country'] }],
        }),
      ],
    });
    const found = await client.search({ ...around, center: null });
    expect(request().url).toBe('https://places.googleapis.com/v1/places:searchText');
    expect(request().body).toMatchObject({ textQuery: 'restaurant' });
    expect(found.map(({ id }) => id)).toEqual(['ChIJtest-place_1']);
  });

  it('keeps the key out of its errors', async () => {
    const { client } = maps({ error: { status: 'PERMISSION_DENIED', message: 'secret-key' } }, 403);
    const failure = await client.search(around).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(GoogleMapsError);
    expect((failure as Error).message).toBe('HTTP 403 PERMISSION_DENIED');
  });

  it('gives null for a place that is gone', async () => {
    expect(await maps({}, 404).client.details('ChIJtest-place_1', 'fr')).toBeNull();
  });
});

describe('Geocoding API', () => {
  const result = {
    formatted_address: 'Rue de Marseille, Tunis 1001, Tunisie',
    address_components: [
      { long_name: 'Tunis', short_name: 'Tunis', types: ['locality', 'political'] },
      { long_name: 'Tunisie', short_name: 'TN', types: ['country', 'political'] },
    ],
    geometry: { location: { lat: 36.79, lng: 10.18 } },
  };

  it('gives the address, the town and the position of a place', async () => {
    const { client, request } = maps({ status: 'OK', results: [result] });
    expect(await client.addressOf('ChIJtest-place_1', 'fr')).toEqual({
      address: 'Rue de Marseille, Tunis 1001, Tunisie',
      city: 'Tunis',
      point: { lat: 36.79, lng: 10.18 },
    });
    expect(new URL(request().url).searchParams.get('place_id')).toBe('ChIJtest-place_1');
  });

  it('reads the town at a position, and refusals said with "200 OK"', async () => {
    const { client } = maps({ status: 'OK', results: [result] });
    expect(await client.townAt({ lat: 36.8, lng: 10.2 }, 'fr')).toBe('Tunis');
    await expect(
      maps({ status: 'REQUEST_DENIED', results: [] }).client.townAt({ lat: 1, lng: 1 }, 'fr'),
    ).rejects.toThrow('REQUEST_DENIED');
  });
});

it('adds the calls of a day up', () => {
  expect(
    costMicros([
      { kind: 'search', count: 2 },
      { kind: 'photo', count: 10 },
      { kind: 'unknown', count: 9 },
    ]),
  ).toBe(140_000);
});
