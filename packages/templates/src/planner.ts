/**
 * EVT-08: what the Planner needs to recommend a trip. The activities are the
 * sub-options of the Planner's question bank (cahier 3.4), so an answer finds
 * the trips that match it. Budget is read from the event's price, never asked.
 */
export const INTENT_ACTIVITIES = {
  sport: [
    'running',
    'workout',
    'cycling',
    'ball_sports',
    'swimming',
    'climbing',
    'water_sports',
    'bowling',
  ],
  nature: ['hiking', 'beach', 'forest_walk', 'camping', 'waterfall', 'viewpoint'],
  food: ['restaurant', 'cooking_class', 'food_tour', 'brunch', 'picnic'],
  culture: ['museum', 'medina_walk', 'heritage_site', 'workshop'],
  relax: ['wellness', 'quiet_beach', 'guest_house'],
  night: ['concert', 'party', 'show', 'cinema'],
  kids: ['park', 'animals', 'kids_activity'],
} as const;

export type Intent = keyof typeof INTENT_ACTIVITIES;
export type Activity = (typeof INTENT_ACTIVITIES)[Intent][number];
export const INTENTS = Object.keys(INTENT_ACTIVITIES) as Intent[];
export const ACTIVITIES = Object.values(INTENT_ACTIVITIES).flat() as [Activity, ...Activity[]];

export const LEVELS = ['easy', 'moderate', 'challenging'] as const;
export type Level = (typeof LEVELS)[number];

export const MOODS = ['calm', 'adventure', 'festive', 'social', 'romantic', 'discovery'] as const;
export type Mood = (typeof MOODS)[number];
export const MAX_MOODS = 3;

/** Activity a new event starts with, when its template leaves no doubt. */
export const templateActivity: Record<string, Activity | undefined> = {
  hiking_trip: 'hiking',
  concert_party: 'concert',
  workshop_class: 'workshop',
  padel_match: 'ball_sports',
};

/** Template fields that already say how hard an event is: the wizard asks for no other level. */
export const LEVEL_FIELDS = ['difficulty', 'level'];

const LEVEL_WORDS: Record<string, Level | undefined> = {
  all: 'easy',
  beginner: 'easy',
  intermediate: 'moderate',
  advanced: 'challenging',
};

/** The Planner's level, from a hike's 1–5 difficulty or a class's own level. */
export function levelFromDetails(details: Record<string, unknown>): Level | null {
  const { difficulty, level } = details;
  if (typeof difficulty === 'number') {
    if (difficulty <= 2) return 'easy';
    return difficulty <= 3 ? 'moderate' : 'challenging';
  }
  return typeof level === 'string' ? (LEVEL_WORDS[level] ?? null) : null;
}
