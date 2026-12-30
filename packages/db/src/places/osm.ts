import type { places } from '../schema';

type NewPlace = typeof places.$inferInsert;
export type PlaceCategory = NewPlace['category'];
export type OsmPlace = Omit<NewPlace, 'lastSeenAt' | 'id' | 'status' | 'missingSince'>;

export interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

/** What each OpenStreetMap tag is for us (cahier 4.2 and 3.4). The first match wins. */
const KINDS: [key: string, value: string, category: PlaceCategory, kind: string][] = [
  ['tourism', 'camp_site', 'camping', 'camp_site'],
  ['tourism', 'picnic_site', 'camping', 'picnic_site'],
  ['tourism', 'viewpoint', 'camping', 'viewpoint'],
  ['route', 'hiking', 'camping', 'hiking_route'],
  ['tourism', 'guest_house', 'stays', 'guest_house'],
  ['tourism', 'hotel', 'stays', 'hotel'],
  ['tourism', 'hostel', 'stays', 'hostel'],
  ['tourism', 'chalet', 'stays', 'chalet'],
  ['tourism', 'museum', 'culture', 'museum'],
  ['tourism', 'gallery', 'culture', 'gallery'],
  ['tourism', 'zoo', 'parks', 'zoo'],
  ['tourism', 'aquarium', 'parks', 'aquarium'],
  ['tourism', 'theme_park', 'entertainment', 'theme_park'],
  ['natural', 'beach', 'nature', 'beach'],
  ['waterway', 'waterfall', 'nature', 'waterfall'],
  ['natural', 'cave_entrance', 'nature', 'cave'],
  ['natural', 'spring', 'nature', 'spring'],
  ['natural', 'peak', 'nature', 'peak'],
  ['leisure', 'nature_reserve', 'parks', 'nature_reserve'],
  ['boundary', 'national_park', 'parks', 'nature_reserve'],
  ['leisure', 'park', 'parks', 'park'],
  ['leisure', 'playground', 'parks', 'playground'],
  ['leisure', 'fitness_station', 'sport', 'fitness_station'],
  ['leisure', 'sports_centre', 'sport', 'sports_centre'],
  ['leisure', 'pitch', 'sport', 'pitch'],
  ['leisure', 'track', 'sport', 'track'],
  ['leisure', 'fitness_centre', 'sport', 'gym'],
  ['leisure', 'swimming_pool', 'sport', 'swimming_pool'],
  ['leisure', 'marina', 'sport', 'marina'],
  ['sport', 'climbing', 'sport', 'climbing'],
  ['leisure', 'bowling_alley', 'entertainment', 'bowling'],
  ['leisure', 'water_park', 'entertainment', 'water_park'],
  ['amenity', 'cinema', 'entertainment', 'cinema'],
  ['amenity', 'theatre', 'entertainment', 'theatre'],
  ['amenity', 'nightclub', 'entertainment', 'nightclub'],
  ['amenity', 'arts_centre', 'culture', 'arts_centre'],
  ['amenity', 'restaurant', 'food', 'restaurant'],
  ['amenity', 'cafe', 'food', 'cafe'],
  ['amenity', 'marketplace', 'food', 'market'],
  ['leisure', 'spa', 'wellness', 'spa'],
  ['amenity', 'public_bath', 'wellness', 'public_bath'],
  ['historic', 'archaeological_site', 'culture', 'archaeological_site'],
  ['historic', '*', 'culture', 'historic_site'],
  ['tourism', 'attraction', 'culture', 'attraction'],
  // After the sights: old towns are protected areas too.
  ['boundary', 'protected_area', 'parks', 'nature_reserve'],
  ['natural', 'wood', 'nature', 'forest'],
  ['landuse', 'forest', 'nature', 'forest'],
];

/** Places worth proposing by their position alone; the others need a name. */
const USEFUL_UNNAMED = new Set([
  'beach',
  'viewpoint',
  'waterfall',
  'camp_site',
  'picnic_site',
  'fitness_station',
  'playground',
]);

/** Mapping notes, not facts about the place. */
const DROPPED_TAG = /^(source|note|fixme|created_by|FIXME)(:|$)/;
const ARABIC = /[\u0600-\u06ff]/;
/** Some mappers write what a thing is where its name should be: "ruines" names nothing. */
const NOT_A_NAME =
  /^(ruines?|ruins?|houch|maisons? souterraines?|zone verte|jardin|parc|park|stade|terrain|hotel|hôtel|plage|beach|آثار|أطلال|حديقة|ملعب|شاطئ)$/i;
const clean = (value: string | undefined) => {
  const name = value?.trim();
  return name && !NOT_A_NAME.test(name) ? name : null;
};

/** The Overpass query for one governorate: positions and tags of everything in scope. */
export function overpassQuery(governorate: string): string {
  const values = new Map<string, string[]>();
  for (const [key, value] of KINDS) values.set(key, [...(values.get(key) ?? []), value]);
  const filters = [...values].map(([key, list]) =>
    list.includes('*') ? `["${key}"]` : `["${key}"~"^(${list.join('|')})$"]`,
  );
  return [
    '[out:json][timeout:120];',
    `area["ISO3166-2"="${governorate}"]["admin_level"="4"]->.a;`,
    `(${filters.map((filter) => `nwr(area.a)${filter};`).join('')});`,
    'out center tags;',
  ].join('\n');
}

/** One OpenStreetMap element as a place, or null when it is not one we propose. */
export function toPlace(element: OsmElement, governorate: string): OsmPlace | null {
  const tags = element.tags ?? {};
  const match = KINDS.find(([key, value]) =>
    value === '*' ? tags[key] && tags[key] !== 'no' : tags[key] === value,
  );
  const point = element.center ?? element;
  if (!match || point.lat === undefined || point.lon === undefined) return null;
  if (tags.access === 'private' || tags.access === 'no') return null;

  const [, , category, kind] = match;
  const name = clean(tags.name);
  const nameAr = clean(tags['name:ar']) ?? (name && ARABIC.test(name) ? name : null);
  const nameFr = clean(tags['name:fr']) ?? (name && !ARABIC.test(name) ? name : null);
  const nameEn = clean(tags['name:en']);
  if (!name && !nameAr && !nameFr && !nameEn && !USEFUL_UNNAMED.has(kind)) return null;
  return {
    osmType: element.type,
    osmId: element.id,
    category,
    kind,
    name: name ?? nameFr ?? nameEn ?? nameAr,
    nameAr,
    nameFr,
    nameEn,
    location: { lat: point.lat, lng: point.lon },
    governorate,
    tags: Object.fromEntries(Object.entries(tags).filter(([key]) => !DROPPED_TAG.test(key))),
  };
}
