import { describe, expect, it, vi } from 'vitest';

import { createTravelAdvisor } from './travel-advisor';

/** Invented places, in the shape the service answers with (December 2026). */
const card = (id: number, over: Record<string, unknown> = {}) => ({
  stableDiffingType: `MapCard_${id}`,
  saveId: { id: String(id), type: 'location' },
  cardTitle: { string: `Lieu ${id}` },
  primaryInfo: { text: "Musées d'art • Galeries" },
  bubbleRating: { rating: 4.5, numberReviews: { string: '(1 524)' } },
  cardPhoto: {
    sizes: {
      urlTemplate: 'https://dynamic-media-cdn.tripadvisor.com/a.jpg?w={width}&h={height}&s=1',
    },
  },
  ...over,
});
const pin = (id: number, latitude: number, longitude: number) => ({
  geoPoint: { latitude, longitude },
  tapInteraction: {
    nestedInteractions: [{ value: { action: { cardStableDiffingId: `MapCard_${id}` } } }],
  },
});
const list = (content: unknown[]) => ({
  data: { AppPresentation_queryAppListV2: [{ mapSections: [{ content }] }] },
});
const near = (content: unknown[], pins: unknown[]) => ({
  data: { AppPresentation_queryNearToALocation: { mapSections: [{ pins }, { content }] } },
});

function service(body: unknown, init: ResponseInit = {}) {
  const send = vi.fn((_url: string, _init?: RequestInit) =>
    Promise.resolve(Response.json(body, init)),
  );
  const client = createTravelAdvisor({
    apiKey: 'secret-key',
    host: 'travel.example',
    monthlyLimit: 10,
    fetch: send as unknown as typeof fetch,
    now: () => new Date('2026-12-31T10:00:00Z'),
  });
  const request = () => {
    const [url, sent] = send.mock.calls[0]!;
    return {
      url: new URL(url),
      headers: new Headers(sent?.headers),
      body: JSON.parse(sent?.body as string) as Record<string, unknown>,
    };
  };
  return { client, request };
}
const TUNIS = { center: { lat: 36.8, lng: 10.18 }, radiusKm: 15, locale: 'fr' as const };
const MUSEUMS = { of: 'attraction', category: '49' } as const;

describe('lists', () => {
  it('reads what a card gives, and leaves the position open', async () => {
    const { client, request } = service(list([card(1)]));
    expect(await client.list(MUSEUMS, TUNIS)).toEqual([
      {
        id: 'attraction-1',
        name: 'Lieu 1',
        kind: "Musées d'art",
        point: null,
        address: null,
        rating: 4.5,
        ratings: 1524,
        phone: null,
        website: null,
        photo: 'https://dynamic-media-cdn.tripadvisor.com/a.jpg?w=500&h=400&s=1',
        url: 'https://www.tripadvisor.com/1',
      },
    ]);
    const { url, headers, body } = request();
    expect(url.pathname).toBe('/attractions/v2/list');
    expect(url.search).toBe('?currency=TND&units=km&lang=fr_FR');
    expect(url.href).not.toContain('secret-key');
    expect(headers.get('x-rapidapi-key')).toBe('secret-key');
    expect(body.filters).toEqual([{ id: 'category', value: ['49'] }]);
    const { northEastCorner: ne, southWestCorner: sw } = body.boundingBox as Record<
      'northEastCorner' | 'southWestCorner',
      { latitude: number; longitude: number }
    >;
    expect((ne.latitude - sw.latitude) * 111.32).toBeCloseTo(30, 5);
    expect(ne.longitude).toBeGreaterThan(sw.longitude);
  });

  it('sends a type with its category, and the meal of a restaurant', async () => {
    const beaches = service(list([]));
    await beaches.client.list({ of: 'attraction', category: '57', type: '52' }, TUNIS);
    expect(beaches.request().body.filters).toEqual([
      { id: 'category', value: ['57'] },
      { id: 'type', value: ['52'] },
    ]);
    const brunch = service(list([]));
    await brunch.client.list({ of: 'restaurant', meal: '10606' }, { ...TUNIS, locale: 'ar' });
    expect(brunch.request().url.pathname).toBe('/restaurants/v2/list');
    expect(brunch.request().url.searchParams.get('lang')).toBe('ar');
    expect(brunch.request().body.filters).toEqual([{ id: 'meal', value: ['10606'] }]);
  });

  it('does without a photo or a rating, and skips a card it cannot read', async () => {
    const { client } = service(
      list([
        card(1, { cardPhoto: null, bubbleRating: null }),
        { surprise: true },
        card(2, { primaryInfo: { text: '€€-€€€ • Italienne • Pizza' } }),
        card(3, { cardPhoto: { sizes: { urlTemplate: 'https://elsewhere.example/a.jpg' } } }),
      ]),
    );
    const places = await client.list({ of: 'restaurant' }, TUNIS);
    expect(places.map(({ id }) => id)).toEqual(['restaurant-1', 'restaurant-2', 'restaurant-3']);
    expect(places[0]).toMatchObject({ photo: null, rating: null, ratings: 0 });
    expect(places[1]!.kind).toBe('Italienne');
    expect(places[2]!.photo).toBeNull();
  });

  it('removes the invisible marks of Arabic answers', async () => {
    const { client } = service(
      list([
        card(1, {
          cardTitle: { string: '\u202a\u202aParc\u202c\u202c' },
          primaryInfo: { text: '\u202aمتنزهات\u202c' },
          bubbleRating: { rating: 3, numberReviews: { string: '\u202a(33)\u202c' } },
        }),
      ]),
    );
    const [place] = await client.list(MUSEUMS, { ...TUNIS, locale: 'ar' });
    expect(place).toMatchObject({ name: 'Parc', kind: 'متنزهات', ratings: 33 });
  });

  it('is empty when nothing is there', async () => {
    expect(await service(list([])).client.list(MUSEUMS, TUNIS)).toEqual([]);
  });
});

describe('failures', () => {
  it.each([
    ['errors with HTTP 200', { errors: [{ message: 'gone' }] }, {}],
    ['no data', { data: null }, {}],
    ['data of something else', { data: { other: [] } }, {}],
    ['a refusal', { message: 'You are not subscribed' }, { status: 403 }],
    ['the quota of the provider', { message: 'Too many' }, { status: 429 }],
  ])('never takes %s for an answer', async (_name, body, init) => {
    const { client } = service(body, init);
    const failure = client.list(MUSEUMS, TUNIS);
    await expect(failure).rejects.toThrow(/^(HTTP \d+|no data)$/);
  });

  it('keeps what the provider says is left', async () => {
    const { client } = service(list([]), {
      headers: { 'x-ratelimit-requests-remaining': '7', 'x-ratelimit-requests-reset': '3600' },
    });
    expect(client.quota()).toBeNull();
    await client.list(MUSEUMS, TUNIS);
    expect(client.quota()).toEqual({
      remaining: 7,
      resetsAt: new Date('2026-12-31T11:00:00Z'),
    });
  });
});

describe('positions', () => {
  it('gives each card the position of its own pin', async () => {
    const { client, request } = service(
      near([card(1), card(2), card(3)], [pin(2, 36.85, 10.2), pin(1, 36.84, 10.21)]),
    );
    const places = await client.nearby('attraction-1', 'fr');
    expect(places.map(({ point }) => point)).toEqual([
      { lat: 36.84, lng: 10.21 },
      { lat: 36.85, lng: 10.2 },
      null,
    ]);
    expect(request().body).toEqual({
      contentId: '1',
      contentType: 'attraction',
      filters: [{ id: 'placetype', value: ['ATTRACTION'] }],
    });
  });

  it('refuses the default ones: the centre of the town, or a spot several places share', async () => {
    const { client } = service(
      near(
        [card(1), card(2), card(3), card(4)],
        [pin(1, 36.8065, 10.18153), pin(2, 36.85, 10.2), pin(3, 36.85, 10.2), pin(4, 36.86, 10.22)],
      ),
    );
    const places = await client.nearby('attraction-1', 'fr');
    expect(places.map(({ point }) => point !== null)).toEqual([false, false, false, true]);
  });
});

describe('details', () => {
  const details = (sections: unknown[]) => ({
    data: {
      AppPresentation_queryAppDetailV2: [
        {
          container: {
            shareInfo: { webUrl: 'https://www.tripadvisor.fr/Restaurant_Review-d9.html' },
          },
          sections,
        },
      ],
    },
  });
  const overview = {
    __typename: 'AppPresentation_PoiOverview',
    name: 'Dar Essai',
    bubbleRating: { rating: 4.2, numberReviews: { string: '(12)' } },
    tagsV2: { text: '€ • Tunisienne' },
    contactLinks: [
      { link: { externalUrl: 'tel:%2B216%2070%20000%20000' } },
      { link: null },
      { link: { externalUrl: 'https://example.tn/' } },
    ],
  };

  it('gives a restaurant its address, position, contacts and exact link', async () => {
    const { client, request } = service(
      details([
        { __typename: 'AppPresentation_UserReviewSection', userProfile: { displayName: 'X' } },
        overview,
        {
          __typename: 'AppPresentation_PoiLocation',
          address: { address: 'Rue X, Tunis', geoPoint: { latitude: 36.88, longitude: 10.32 } },
        },
      ]),
    );
    const place = await client.details('restaurant-9', 'fr');
    expect(place).toEqual({
      id: 'restaurant-9',
      name: 'Dar Essai',
      kind: 'Tunisienne',
      point: { lat: 36.88, lng: 10.32 },
      address: 'Rue X, Tunis',
      rating: 4.2,
      ratings: 12,
      phone: '+216 70 000 000',
      website: 'https://example.tn/',
      photo: null,
      url: 'https://www.tripadvisor.fr/Restaurant_Review-d9.html',
    });
    expect(request().url.pathname).toBe('/restaurants/v2/get-details');
    expect(request().body).toEqual({
      contentId: '9',
      reservationTime: '2027-01-14T20:00',
      partySize: 2,
    });
  });

  it('has no position when the service gives none', async () => {
    const { client } = service(details([overview]));
    expect(await client.details('attraction-9', 'fr')).toMatchObject({
      point: null,
      address: null,
    });
  });
});
