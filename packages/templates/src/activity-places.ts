import { ACTIVITIES, INTENT_ACTIVITIES, INTENTS, type Activity, type Intent } from './planner';
import type { PlannerAnswers, PlannerIntent } from './planner-answers';

/**
 * Where one goes for an activity: the one table behind every list of places,
 * whichever source answers. `kinds` are those of our catalog (OpenStreetMap,
 * PLC-01). `types` are categories of the Google Places API (Table A);
 * `query` is searched as text where Google has no category for it, or where
 * no town is chosen. `tripadvisor` are lists of Travel Advisor (ADR 0034).
 */
export interface ActivityPlaces {
  /** Empty when only an event can offer it: no place is then proposed. */
  kinds: readonly string[];
  types: readonly string[];
  /** In French, the language most places of Tunisia are written in. */
  query: string;
  /**
   * Each list is one request of a small monthly quota. Left out where
   * Tripadvisor has no category of its own for the activity.
   */
  tripadvisor?: readonly TripadvisorList[];
}

/** Filters of Travel Advisor: only one value of each is applied, and a `type` needs its category. */
export type TripadvisorList =
  { of: 'attraction'; category: string; type?: string } | { of: 'restaurant'; meal?: string };

/** Seen in live answers for Tunis and Hammamet (December 2026). */
const TRIPADVISOR = {
  sights: { of: 'attraction', category: '47' },
  museums: { of: 'attraction', category: '49' },
  beaches: { of: 'attraction', category: '57', type: '52' },
  forests: { of: 'attraction', category: '57', type: '57' },
  parks: { of: 'attraction', category: '57', type: '70' },
  trails: { of: 'attraction', category: '57', type: '87' },
  waterSports: { of: 'attraction', category: '55' },
  spas: { of: 'attraction', category: '40' },
  nightlife: { of: 'attraction', category: '20' },
  waterParks: { of: 'attraction', category: '52' },
  zoos: { of: 'attraction', category: '48' },
  cinemas: { of: 'attraction', category: '56', type: '97' },
  playCentres: { of: 'attraction', category: '56', type: '110' },
  bowling: { of: 'attraction', category: '56', type: '128' },
  cookingClasses: { of: 'attraction', category: '41', type: '203' },
  potteryStudios: { of: 'attraction', category: '41', type: '272' },
  restaurants: { of: 'restaurant' },
  brunch: { of: 'restaurant', meal: '10606' },
} as const satisfies Record<string, TripadvisorList>;

export const ACTIVITY_PLACES: Record<Activity, ActivityPlaces> = {
  running: {
    kinds: ['park', 'forest', 'nature_reserve', 'track'],
    types: ['park', 'city_park', 'athletic_field', 'hiking_area'],
    query: 'parcours de course à pied',
  },
  workout: {
    kinds: ['fitness_station', 'gym', 'sports_centre'],
    types: ['gym', 'fitness_center'],
    query: 'salle de sport',
  },
  cycling: {
    kinds: ['forest', 'nature_reserve', 'hiking_route'],
    types: ['cycling_park', 'national_park', 'nature_preserve', 'hiking_area'],
    query: 'piste cyclable vtt',
  },
  ball_sports: {
    kinds: ['pitch', 'sports_centre'],
    types: ['sports_complex', 'sports_club', 'athletic_field', 'tennis_court', 'stadium'],
    query: 'terrain padel football',
  },
  swimming: {
    kinds: ['swimming_pool', 'beach'],
    types: ['swimming_pool', 'beach'],
    query: 'piscine',
  },
  climbing: {
    kinds: ['climbing', 'peak'],
    types: ['adventure_sports_center', 'mountain_peak'],
    query: 'escalade',
  },
  water_sports: {
    kinds: ['marina', 'beach'],
    types: ['marina', 'adventure_sports_center', 'beach'],
    query: 'centre nautique plongée kayak',
    tripadvisor: [TRIPADVISOR.waterSports],
  },
  bowling: {
    kinds: ['bowling'],
    types: ['bowling_alley'],
    query: 'bowling',
    tripadvisor: [TRIPADVISOR.bowling],
  },
  hiking: {
    kinds: ['hiking_route', 'peak', 'forest', 'nature_reserve'],
    types: ['hiking_area', 'national_park', 'nature_preserve', 'mountain_peak', 'woods'],
    query: 'sentier de randonnée',
    tripadvisor: [TRIPADVISOR.trails],
  },
  beach: { kinds: ['beach'], types: ['beach'], query: 'plage', tripadvisor: [TRIPADVISOR.beaches] },
  forest_walk: {
    kinds: ['forest', 'nature_reserve'],
    types: ['woods', 'nature_preserve', 'national_park', 'hiking_area'],
    query: 'forêt',
    tripadvisor: [TRIPADVISOR.forests],
  },
  camping: {
    kinds: ['camp_site'],
    types: ['campground', 'camping_cabin'],
    query: 'camping',
  },
  waterfall: { kinds: ['waterfall', 'spring'], types: [], query: 'cascade' },
  viewpoint: {
    kinds: ['viewpoint', 'peak'],
    types: ['scenic_spot', 'observation_deck', 'mountain_peak'],
    query: 'point de vue panoramique',
  },
  restaurant: {
    kinds: ['restaurant'],
    types: ['restaurant'],
    query: 'restaurant',
    tripadvisor: [TRIPADVISOR.restaurants],
  },
  cooking_class: {
    kinds: [],
    types: [],
    query: 'cours de cuisine',
    tripadvisor: [TRIPADVISOR.cookingClasses],
  },
  food_tour: {
    kinds: ['market', 'restaurant'],
    types: ['market', 'restaurant'],
    query: 'cuisine tunisienne traditionnelle',
  },
  brunch: {
    kinds: ['cafe'],
    types: ['brunch_restaurant', 'breakfast_restaurant', 'cafe'],
    query: 'brunch',
    tripadvisor: [TRIPADVISOR.brunch],
  },
  picnic: {
    kinds: ['picnic_site', 'park', 'forest'],
    types: ['picnic_ground', 'park', 'city_park'],
    query: 'aire de pique-nique',
  },
  museum: {
    kinds: ['museum', 'gallery'],
    types: ['museum', 'history_museum', 'art_museum', 'art_gallery'],
    query: 'musée',
    tripadvisor: [TRIPADVISOR.museums],
  },
  medina_walk: {
    kinds: ['historic_site', 'attraction', 'market'],
    types: [],
    query: 'médina souk',
    tripadvisor: [TRIPADVISOR.sights],
  },
  heritage_site: {
    kinds: ['archaeological_site', 'historic_site'],
    types: ['historical_place', 'historical_landmark', 'cultural_landmark', 'monument'],
    query: 'site archéologique',
    tripadvisor: [TRIPADVISOR.sights],
  },
  workshop: {
    kinds: ['arts_centre'],
    types: ['art_studio', 'cultural_center'],
    query: 'atelier poterie artisanat',
    tripadvisor: [TRIPADVISOR.potteryStudios],
  },
  wellness: {
    kinds: ['public_bath', 'spa'],
    types: ['spa', 'public_bath', 'sauna', 'wellness_center', 'yoga_studio'],
    query: 'hammam spa',
    tripadvisor: [TRIPADVISOR.spas],
  },
  quiet_beach: {
    kinds: ['beach'],
    types: ['beach'],
    query: 'plage',
    tripadvisor: [TRIPADVISOR.beaches],
  },
  guest_house: {
    kinds: ['guest_house', 'chalet'],
    types: ['guest_house', 'bed_and_breakfast', 'cottage', 'farmstay'],
    query: 'maison d’hôtes',
  },
  concert: {
    kinds: ['theatre', 'arts_centre'],
    types: ['concert_hall', 'live_music_venue', 'amphitheatre', 'opera_house'],
    query: 'salle de concert',
  },
  party: {
    kinds: ['nightclub'],
    types: ['night_club'],
    query: 'discothèque',
    tripadvisor: [TRIPADVISOR.nightlife],
  },
  show: {
    kinds: ['theatre', 'arts_centre'],
    types: ['performing_arts_theater', 'comedy_club', 'opera_house'],
    query: 'théâtre',
  },
  cinema: {
    kinds: ['cinema'],
    types: ['movie_theater'],
    query: 'cinéma',
    tripadvisor: [TRIPADVISOR.cinemas],
  },
  park: {
    kinds: ['park', 'playground'],
    types: ['park', 'city_park', 'garden', 'botanical_garden'],
    query: 'parc',
    tripadvisor: [TRIPADVISOR.parks],
  },
  animals: {
    kinds: ['zoo', 'aquarium'],
    types: ['zoo', 'aquarium', 'wildlife_park'],
    query: 'zoo',
    tripadvisor: [TRIPADVISOR.zoos],
  },
  kids_activity: {
    kinds: ['playground', 'theme_park', 'water_park'],
    types: ['playground', 'indoor_playground', 'amusement_park', 'amusement_center', 'water_park'],
    query: 'parc de jeux pour enfants',
    tripadvisor: [TRIPADVISOR.waterParks, TRIPADVISOR.playCentres],
  },
};

/** A wish without a precise activity, searched as text. */
const INTENT_QUERY: Record<PlannerIntent, string> = {
  sport: 'activités sportives',
  nature: 'sites naturels',
  food: 'restaurant',
  culture: 'musées et sites historiques',
  relax: 'spa et hammam',
  night: 'théâtre et cinéma',
  kids: 'activités pour enfants',
  surprise: 'lieux à visiter',
};

/** A bit of everything worth the trip. */
const SURPRISE: ActivityPlaces = {
  kinds: ['beach', 'viewpoint', 'museum', 'archaeological_site', 'waterfall', 'park'],
  types: ['beach', 'scenic_spot', 'museum', 'historical_landmark', 'national_park'],
  query: INTENT_QUERY.surprise,
  tripadvisor: [TRIPADVISOR.sights, TRIPADVISOR.beaches, TRIPADVISOR.museums],
};
/** A wish without an activity has many lists: only the first ones are worth a request. */
const MOST_TRIPADVISOR_LISTS = 3;

/**
 * Places for these answers. A precise activity gives its own places and no
 * others: a brunch never brings back a forest. Without one, those of the
 * whole wish.
 */
export function placesFor({ intent, activity }: PlannerAnswers): ActivityPlaces {
  if (activity) return ACTIVITY_PLACES[activity];
  if (!intent || intent === 'surprise') return SURPRISE;
  const own = INTENT_ACTIVITIES[intent].map((each: Activity) => ACTIVITY_PLACES[each]);
  const all = (field: 'kinds' | 'types') => [...new Set(own.flatMap((places) => places[field]))];
  const lists = [...new Set(own.flatMap((places) => places.tripadvisor ?? []))];
  return {
    kinds: all('kinds'),
    types: all('types'),
    query: INTENT_QUERY[intent],
    tripadvisor: lists.slice(0, MOST_TRIPADVISOR_LISTS),
  };
}

/** Kinds of our catalog for these answers. */
export const placeKinds = (answers: PlannerAnswers): string[] => [...placesFor(answers).kinds];

const ofIntents = (...intents: Intent[]): Activity[] =>
  intents.flatMap((intent) => [...INTENT_ACTIVITIES[intent]]);

/**
 * EVT-08: what an event of each theme (its category) can be. The event form
 * offers these, and the server refuses the others.
 */
const THEME_ACTIVITIES: Record<string, readonly Activity[]> = {
  outdoor: [
    ...ofIntents('nature'),
    'cycling',
    'climbing',
    'swimming',
    'water_sports',
    'running',
    'picnic',
    'quiet_beach',
    'guest_house',
    'heritage_site',
    'medina_walk',
    'food_tour',
    'animals',
  ],
  sports: ofIntents('sport'),
  entertainment: ofIntents('night'),
  learning: ['workshop', 'cooking_class', 'kids_activity'],
  celebrations: [...ofIntents('night'), 'restaurant', 'brunch', 'picnic', 'kids_activity'],
  couples: [
    ...ofIntents('relax'),
    'restaurant',
    'brunch',
    'cooking_class',
    'picnic',
    'viewpoint',
    'museum',
    'medina_walk',
    'concert',
    'show',
    'cinema',
  ],
  corporate: [
    ...ofIntents('sport'),
    'hiking',
    'camping',
    'restaurant',
    'cooking_class',
    'food_tour',
    'workshop',
    'heritage_site',
    'wellness',
    'party',
    'show',
  ],
  kids: [
    ...ofIntents('kids'),
    'museum',
    'workshop',
    'cooking_class',
    'picnic',
    'beach',
    'swimming',
    'bowling',
    'cinema',
    'show',
  ],
};

/** Activities an event of this theme may have; any for a theme we do not know yet. */
export function activitiesForTheme(theme: string): readonly Activity[] {
  return THEME_ACTIVITIES[theme] ?? ACTIVITIES;
}
export const suitsTheme = (theme: string, activity: Activity): boolean =>
  activitiesForTheme(theme).includes(activity);

/** The same, by intent, for a grouped list. */
export function themeChoices(theme: string): { intent: Intent; activities: Activity[] }[] {
  const allowed = activitiesForTheme(theme);
  return INTENTS.flatMap((intent) => {
    const activities = INTENT_ACTIVITIES[intent].filter((a: Activity) => allowed.includes(a));
    return activities.length > 0 ? [{ intent, activities: [...activities] }] : [];
  });
}
