import type { LocalizedText } from '@doulisha/i18n';
import { z } from 'zod';

import { INTENT_ACTIVITIES, INTENTS, LEVELS, type Activity, type Intent } from './planner';
import {
  ANSWER_FIELDS,
  BUDGETS,
  PLANNER_INTENTS,
  readPlannerAnswers,
  WHO,
  type AnswerField,
  type PlannerAnswers,
  type PlannerIntent,
} from './planner-answers';

/** Questions before the results, the intent included (cahier 3.2). */
export const MAX_QUESTIONS = 5;

/**
 * REC-03: one question of the Planner. Admins change its words, its order,
 * its choices and the intents that get it. The values a choice can take are
 * fixed, because the search has to understand them.
 */
export interface PlannerQuestion {
  key: string;
  /** Place in the order of questions. */
  sort: number;
  field: AnswerField;
  /** Intents that get this question. */
  intents: PlannerIntent[];
  text: LocalizedText;
  /** Values offered, in order. Their names are translated with the site. Empty for a town. */
  choices: string[];
  isActive: boolean;
}

/** Values each question may offer. */
export const CHOICES: Record<AnswerField, readonly string[]> = {
  activity: Object.values(INTENT_ACTIVITIES).flat(),
  when: ['today', 'tomorrow', 'weekend'],
  who: WHO,
  level: LEVELS,
  budget: BUDGETS,
  area: [],
};

const localized = z.object({
  ar: z.string().trim().min(1).max(80),
  fr: z.string().trim().min(1).max(80),
  en: z.string().trim().min(1).max(80),
});

/** What an admin may save. */
export const plannerQuestionSchema = z
  .object({
    sort: z.number().int().min(0).max(1000),
    field: z.enum(ANSWER_FIELDS),
    intents: z.array(z.enum(PLANNER_INTENTS)).min(1),
    text: localized,
    choices: z.array(z.string()).max(12),
    isActive: z.boolean(),
  })
  .refine(
    ({ field, choices }) =>
      new Set(choices).size === choices.length &&
      choices.every((choice) => CHOICES[field].includes(choice)) &&
      (field === 'area' ? choices.length === 0 : choices.length >= 2),
    { path: ['choices'], message: 'Unknown, repeated or missing choices' },
  );

const activityText: Record<Intent, LocalizedText> = {
  sport: { ar: 'أي رياضة؟', fr: 'Quel sport ?', en: 'Which sport?' },
  nature: { ar: 'أي نوع من الطبيعة؟', fr: 'Quel coin de nature ?', en: 'What kind of nature?' },
  food: { ar: 'ماذا تحب أن تتذوق؟', fr: 'Plutôt quoi ?', en: 'What sounds good?' },
  culture: { ar: 'ماذا تحب أن تكتشف؟', fr: 'Envie de découvrir quoi ?', en: 'What to discover?' },
  relax: { ar: 'كيف تحب أن ترتاح؟', fr: 'Se détendre comment ?', en: 'How to unwind?' },
  night: { ar: 'أي سهرة؟', fr: 'Quel genre de soirée ?', en: 'What kind of night?' },
  kids: { ar: 'ماذا يحب الأطفال؟', fr: 'Qu’aiment les enfants ?', en: 'What do the kids like?' },
};

const activityQuestions = INTENTS.map((intent): PlannerQuestion => ({
  key: `activity_${intent}`,
  sort: 10,
  field: 'activity',
  intents: [intent],
  text: activityText[intent],
  choices: [...INTENT_ACTIVITIES[intent]],
  isActive: true,
}));

/** The questions a new database starts with. */
export const questionBank: PlannerQuestion[] = [
  ...activityQuestions,
  {
    key: 'when',
    sort: 20,
    field: 'when',
    intents: [...PLANNER_INTENTS],
    text: { ar: 'متى؟', fr: 'Quand ?', en: 'When?' },
    choices: ['today', 'tomorrow', 'weekend'],
    isActive: true,
  },
  {
    key: 'level',
    sort: 30,
    field: 'level',
    intents: ['sport', 'nature'],
    text: { ar: 'بأي مجهود؟', fr: 'Avec quel effort ?', en: 'How active?' },
    choices: [...LEVELS],
    isActive: true,
  },
  {
    key: 'who',
    sort: 40,
    field: 'who',
    intents: ['food', 'culture', 'relax', 'night', 'surprise'],
    text: { ar: 'مع من؟', fr: 'Avec qui ?', en: 'With whom?' },
    choices: [...WHO],
    isActive: true,
  },
  {
    key: 'budget',
    sort: 50,
    field: 'budget',
    intents: ['kids', 'surprise'],
    text: { ar: 'بأي ميزانية للشخص؟', fr: 'Quel budget par personne ?', en: 'What budget each?' },
    choices: [...BUDGETS],
    isActive: true,
  },
  {
    key: 'area',
    sort: 100,
    field: 'area',
    intents: [...PLANNER_INTENTS],
    text: { ar: 'أين؟', fr: 'Où ?', en: 'Where?' },
    choices: [],
    isActive: true,
  },
];

/**
 * The questions for an intent, in order: at most four after the intent, one
 * per answer. The place is always asked last, whatever its order, because
 * nothing before it needs a location.
 */
export function questionsFor(intent: PlannerIntent, bank: PlannerQuestion[]): PlannerQuestion[] {
  const seen = new Set<AnswerField>();
  const matching = bank
    .filter((question) => question.isActive && question.intents.includes(intent))
    .sort((a, b) => a.sort - b.sort || a.key.localeCompare(b.key))
    .filter(({ field }) => !seen.has(field) && seen.add(field));
  const where = matching.filter((question) => question.field === 'area');
  const others = matching.filter((question) => question.field !== 'area');
  return [...others.slice(0, MAX_QUESTIONS - 1 - where.length), ...where];
}

export type PlannerStep =
  | { kind: 'intent' }
  | { kind: 'question'; question: PlannerQuestion; index: number; total: number }
  | { kind: 'results' };

/** What to show for these answers. The same answers always give the same step. */
export function plannerStep(answers: PlannerAnswers, bank: PlannerQuestion[]): PlannerStep {
  if (!answers.intent) return { kind: 'intent' };
  const questions = questionsFor(answers.intent, bank);
  const index = questions.findIndex(
    ({ field }) => answers[field] === undefined && !answers.skipped.includes(field),
  );
  const question = questions[index];
  if (!question) return { kind: 'results' };
  return { kind: 'question', question, index: index + 1, total: questions.length + 1 };
}

type StepField = 'intent' | AnswerField;

/** Asks one question again and keeps every other answer (R6). */
export function askAgain(answers: PlannerAnswers, field: StepField): PlannerAnswers {
  const next = { ...answers, skipped: answers.skipped.filter((skipped) => skipped !== field) };
  delete next[field];
  // An activity alone would bring its intent back.
  if (field === 'intent') delete next.activity;
  return next;
}

/** Answers one question. A new intent asks its own activity, even if the last one was skipped. */
export function answerWith(
  answers: PlannerAnswers,
  field: StepField,
  value: string,
): PlannerAnswers {
  const next = askAgain(answers, field);
  const skipped = field === 'intent' ? next.skipped.filter((f) => f !== 'activity') : next.skipped;
  return readPlannerAnswers({ ...next, skipped, [field]: value });
}

export function skipQuestion(answers: PlannerAnswers, field: AnswerField): PlannerAnswers {
  const next = askAgain(answers, field);
  return { ...next, skipped: [...next.skipped, field] };
}

/** The answers one step earlier, for Back; null at the first step. */
export function stepBack(answers: PlannerAnswers, bank: PlannerQuestion[]): PlannerAnswers | null {
  const step = plannerStep(answers, bank);
  if (step.kind === 'intent') return null;
  const questions = questionsFor(answers.intent!, bank);
  const before = step.kind === 'results' ? questions.length : step.index - 1;
  return askAgain(answers, questions[before - 1]?.field ?? 'intent');
}

/** Kinds of the places catalog (PLC-01) that suit an activity; none when only an event can. */
export const ACTIVITY_PLACES: Record<Activity, readonly string[]> = {
  running: ['park', 'forest', 'nature_reserve'],
  workout: ['fitness_station', 'park', 'sports_centre'],
  cycling: ['forest', 'nature_reserve', 'hiking_route'],
  ball_sports: ['pitch', 'sports_centre'],
  swimming: ['beach'],
  climbing: ['peak'],
  water_sports: ['beach'],
  hiking: ['hiking_route', 'peak', 'forest', 'nature_reserve'],
  beach: ['beach'],
  forest_walk: ['forest', 'nature_reserve'],
  camping: ['camp_site'],
  waterfall: ['waterfall', 'spring'],
  viewpoint: ['viewpoint', 'peak'],
  cooking_class: [],
  food_tour: [],
  brunch: [],
  picnic: ['picnic_site', 'park', 'forest'],
  museum: ['museum'],
  medina_walk: ['historic_site', 'attraction'],
  heritage_site: ['archaeological_site', 'historic_site'],
  workshop: [],
  wellness: ['public_bath'],
  quiet_beach: ['beach'],
  guest_house: ['guest_house', 'chalet'],
  concert: [],
  party: [],
  show: [],
  park: ['park', 'playground'],
  animals: ['zoo'],
  kids_activity: ['playground', 'museum'],
};

/** Where to go when an evening has no event: a view, a sight. */
const NIGHT_PLACES = ['viewpoint', 'attraction'];
const SURPRISE_PLACES = [
  'beach',
  'viewpoint',
  'museum',
  'archaeological_site',
  'waterfall',
  'park',
];

/**
 * Kinds of places for these answers. An activity without places falls back on
 * its intent's, so there is always something to show (R4).
 */
export function placeKinds({ intent, activity }: PlannerAnswers): string[] {
  const own = activity ? ACTIVITY_PLACES[activity] : [];
  if (own.length > 0) return [...own];
  if (!intent || intent === 'surprise') return SURPRISE_PLACES;
  const kinds = INTENT_ACTIVITIES[intent].flatMap((a) => [...ACTIVITY_PLACES[a]]);
  return kinds.length > 0 ? [...new Set(kinds)] : NIGHT_PLACES;
}

/** Activities of these answers, to find events; empty means any. */
export function wantedActivities({ intent, activity }: PlannerAnswers): Activity[] {
  if (activity) return [activity];
  return intent && intent !== 'surprise' ? [...INTENT_ACTIVITIES[intent]] : [];
}
