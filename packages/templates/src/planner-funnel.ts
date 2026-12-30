import {
  ANSWER_FIELDS,
  PLANNER_INTENTS,
  REFINEMENTS,
  type PlannerAnswers,
} from './planner-answers';
import { plannerStep, type PlannerQuestion } from './question-bank';

/**
 * REC-07: the steps of the Planner that are counted, with what each may say.
 * Only fixed words: a count never holds a name, a place or a sentence.
 */
export const PLANNER_STEPS = {
  opened: [''],
  intent: PLANNER_INTENTS,
  asked: ANSWER_FIELDS,
  answered: ANSWER_FIELDS,
  skipped: ANSWER_FIELDS,
  results: [''],
  refined: REFINEMENTS,
  /** What the visitor did with the results. */
  trip: [''],
  make_trip: [''],
  save: [''],
  share: [''],
  want: [''],
} as const satisfies Record<string, readonly string[]>;
export type PlannerStepName = keyof typeof PLANNER_STEPS;
export const PLANNER_STEP_NAMES = Object.keys(PLANNER_STEPS) as [
  PlannerStepName,
  ...PlannerStepName[],
];

export interface PlannerMove {
  step: PlannerStepName;
  detail: string;
}

export const isPlannerMove = ({ step, detail }: PlannerMove): boolean =>
  (PLANNER_STEPS[step] as readonly string[]).includes(detail);

/**
 * What happened between two states of the Planner. `before` is null when it
 * opens. Going back or changing an answer counts nothing by itself.
 */
export function plannerMoves(
  before: PlannerAnswers | null,
  after: PlannerAnswers,
  bank: PlannerQuestion[],
): PlannerMove[] {
  const moves: PlannerMove[] = before ? [] : [{ step: 'opened', detail: '' }];
  if (after.intent && after.intent !== before?.intent) {
    moves.push({ step: 'intent', detail: after.intent });
  }
  const from = before && plannerStep(before, bank);
  if (from?.kind === 'question') {
    const { field } = from.question;
    if (after[field] !== undefined) moves.push({ step: 'answered', detail: field });
    else if (after.skipped.includes(field)) moves.push({ step: 'skipped', detail: field });
  }
  const to = plannerStep(after, bank);
  if (
    to.kind === 'question' &&
    !(from?.kind === 'question' && from.question.key === to.question.key)
  ) {
    moves.push({ step: 'asked', detail: to.question.field });
  }
  if (to.kind === 'results' && from?.kind !== 'results') {
    moves.push({ step: 'results', detail: '' });
  }
  for (const refine of after.refine) {
    if (before && !before.refine.includes(refine)) moves.push({ step: 'refined', detail: refine });
  }
  return moves;
}
