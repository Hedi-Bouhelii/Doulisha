import { z } from 'zod';

import {
  ACTIVITIES,
  INTENT_ACTIVITIES,
  INTENTS,
  LEVELS,
  type Activity,
  type Intent,
} from './planner';

/** What the visitor feels like doing: a Planner intent, or "Surprise me". */
export const PLANNER_INTENTS = [...INTENTS, 'surprise'] as const;
export type PlannerIntent = Intent | 'surprise';

export const WHO = ['solo', 'couple', 'friends', 'family', 'kids'] as const;
export const BUDGETS = ['free', 'under30', 'under100'] as const;
export type Budget = (typeof BUDGETS)[number];
/** Most a person pays, in millimes. */
export const BUDGET_MILLIMES: Record<Budget, number> = {
  free: 0,
  under30: 30_000,
  under100: 100_000,
};
/** Step 5: one tap, no new question. */
export const REFINEMENTS = ['closer', 'easier', 'cheaper', 'scenic', 'indoor', 'family'] as const;
/** Radius chips around the area, in km. Anywhere in Tunisia is an area left out. */
export const RADII_KM = [3, 15, 50] as const;

/** Answers a question can set. */
export const ANSWER_FIELDS = ['activity', 'when', 'who', 'level', 'budget', 'area'] as const;
export type AnswerField = (typeof ANSWER_FIELDS)[number];

const isDay = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
/** Today, tomorrow, this weekend, or a day, in Tunisia. */
export const plannerWhenSchema = z.union([
  z.enum(['today', 'tomorrow', 'weekend']),
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isDay),
]);

/** Everything the Planner knows. Each answer stands alone, so changing one never loses another (R6). */
export const plannerAnswersSchema = z.object({
  intent: z.enum(PLANNER_INTENTS).optional(),
  activity: z.enum(ACTIVITIES).optional(),
  when: plannerWhenSchema.optional(),
  who: z.enum(WHO).optional(),
  level: z.enum(LEVELS).optional(),
  budget: z.enum(BUDGETS).optional(),
  /** A town, or `here`: the position itself is never part of the answers. */
  area: z
    .string()
    .trim()
    .min(1)
    .refine((area) => area.length <= 60 || anchorOf(area) !== null)
    .optional(),
  /** The town, or `here`, being explored on the map: not an answer, only where the step was left. */
  near: z.string().trim().min(1).max(60).optional(),
  radiusKm: z.coerce
    .number()
    .refine((km) => (RADII_KM as readonly number[]).includes(km))
    .optional(),
  refine: z.array(z.enum(REFINEMENTS)).default([]),
  skipped: z.array(z.enum(ANSWER_FIELDS)).default([]),
});
export type PlannerAnswers = z.output<typeof plannerAnswersSchema>;

export const HERE = 'here';

/** `google` and `tripadvisor` are places of theirs, by their id: the one thing of theirs we may keep. */
export type AnchorKind = 'place' | 'trip' | 'google' | 'tripadvisor';
export const GOOGLE_ID = /^[\w-]{10,300}$/;
/** Its number, after the kind of place it takes to read it again. */
export const TRIPADVISOR_ID = /^(attraction|restaurant)-(\d{1,12})$/;
const OUR_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const ID_OF: Record<AnchorKind, RegExp> = {
  place: OUR_ID,
  trip: OUR_ID,
  google: GOOGLE_ID,
  tripadvisor: TRIPADVISOR_ID,
};

/** "Plan around this" (DSC-03, DSC-04): an area can also be a place, or a trip of ours. */
export function anchorOf(area: string | undefined): { kind: AnchorKind; id: string } | null {
  const [, kind, id = ''] = /^(place|trip|google|tripadvisor):(.+)$/.exec(area ?? '') ?? [];
  return kind && ID_OF[kind as AnchorKind].test(id) ? { kind: kind as AnchorKind, id } : null;
}
export const anchorArea = (kind: AnchorKind, id: string) => `${kind}:${id}`;

/** Names in the address bar: short, and stable because links to them are shared. */
const PARAMS = {
  intent: 'do',
  activity: 'act',
  when: 'when',
  who: 'who',
  level: 'level',
  budget: 'budget',
  area: 'area',
  near: 'near',
  radiusKm: 'km',
  refine: 'refine',
  skipped: 'skip',
} as const satisfies Record<keyof PlannerAnswers, string>;

const intentOf = (activity: Activity): Intent =>
  INTENTS.find((intent) => (INTENT_ACTIVITIES[intent] as readonly string[]).includes(activity))!;

/** An activity belongs to its intent; anything else is a leftover of an earlier choice. */
function consistent(answers: PlannerAnswers): PlannerAnswers {
  const { activity } = answers;
  if (!activity) return answers;
  if (!answers.intent) return { ...answers, intent: intentOf(activity) };
  if (answers.intent === intentOf(activity)) return answers;
  const { activity: _leftover, ...rest } = answers;
  return rest;
}

/**
 * Reads answers from an address, a campaign link or the AI. What is not
 * understood is ignored, never refused. `do` also takes an activity:
 * `/plan?do=hiking&when=weekend`.
 */
export function readPlannerAnswers(input: Record<string, unknown>): PlannerAnswers {
  const shape = plannerAnswersSchema.shape;
  const found: Record<string, unknown> = {};
  for (const key of Object.keys(shape) as (keyof typeof shape)[]) {
    if (key === 'refine' || key === 'skipped') continue;
    const parsed = shape[key].safeParse(input[key]);
    if (parsed.success && parsed.data !== undefined) found[key] = parsed.data;
  }
  if (!found.intent && !found.activity) {
    const parsed = shape.activity.safeParse(input.intent);
    if (parsed.success && parsed.data) found.activity = parsed.data;
  }
  const list = (value: unknown, allowed: readonly string[]) => [
    ...new Set(Array.isArray(value) ? value.filter((v) => allowed.includes(v as string)) : []),
  ];
  return consistent(
    plannerAnswersSchema.parse({
      ...found,
      refine: list(input.refine, REFINEMENTS),
      skipped: list(input.skipped, ANSWER_FIELDS),
    }),
  );
}

type Query = Record<string, string | string[] | undefined>;

export function answersFromQuery(query: Query): PlannerAnswers {
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const input: Record<string, unknown> = {};
  for (const [key, param] of Object.entries(PARAMS)) {
    const value = first(query[param]);
    if (value) input[key] = key === 'refine' || key === 'skipped' ? value.split(',') : value;
  }
  return readPlannerAnswers(input);
}

/** The same answers always give the same address. */
export function answersToQuery(answers: PlannerAnswers): string {
  const params = new URLSearchParams();
  for (const [key, param] of Object.entries(PARAMS) as [keyof PlannerAnswers, string][]) {
    const value = answers[key];
    if (value === undefined || (Array.isArray(value) && value.length === 0)) continue;
    params.set(param, Array.isArray(value) ? value.join(',') : String(value));
  }
  return params.toString().replaceAll('%2C', ',');
}
