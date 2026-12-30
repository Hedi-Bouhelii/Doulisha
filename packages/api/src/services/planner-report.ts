import { schema, type Executor } from '@doulisha/db';
import { cityPosition, nearestCity, toTunisInput } from '@doulisha/i18n';
import {
  anchorOf,
  ANSWER_FIELDS,
  HERE,
  isPlannerMove,
  plannerQuestionSchema,
  questionBank,
  type AnswerField,
  type PlannerAnswers,
  type PlannerIntent,
  type PlannerMove,
  type PlannerStepName,
} from '@doulisha/templates';
import { and, count, eq, gte, sql } from 'drizzle-orm';

import { AppError } from '../errors';
import type { PlannerResults } from './planner';

const DAY = 86_400_000;
const today = (now: Date) => toTunisInput(now).slice(0, 10);

/** REC-07: adds one to each step's count of the day. */
export async function countPlannerMoves(db: Executor, moves: PlannerMove[], now = new Date()) {
  const s = schema.plannerSteps;
  // One statement may not touch the same row twice.
  const known = new Map(
    moves.filter(isPlannerMove).map((move) => [Object.values(move).join(), move]),
  );
  if (known.size === 0) return;
  await db
    .insert(s)
    .values([...known.values()].map((move) => ({ ...move, day: today(now), count: 1 })))
    .onConflictDoUpdate({
      target: [s.day, s.step, s.detail],
      set: { count: sql`${s.count} + 1` },
    });
}

/** Keeps a search for the "no supply" list. Refining the same search is not a new one. */
export async function recordSearch(
  db: Executor,
  answers: PlannerAnswers,
  { center, trips, tripsWidened, places }: PlannerResults,
) {
  if (!answers.intent || answers.refine.length > 0) return;
  await db.insert(schema.plannerSearches).values({
    intent: answers.intent,
    activity: answers.activity ?? null,
    // The address bar can hold anything: only a town we know is kept, or the
    // one closest to the place or trip the search started from.
    area:
      answers.area === HERE || (answers.area && cityPosition(answers.area))
        ? answers.area
        : anchorOf(answers.area) && center
          ? nearestCity(center)
          : null,
    trips: tripsWidened === null ? trips.length : 0,
    places: places.length,
  });
}

export interface NoSupply {
  intent: PlannerIntent;
  activity: string | null;
  /** A town, `here`, or null for anywhere. */
  area: string | null;
  /** Searches that found no trip. */
  searches: number;
  /** Members who said they would like one. */
  wishes: number;
}

const REPORT_ROWS = 30;

/** REC-07: the funnel and the searches without a trip, over the last days. Counts only. */
export async function plannerReport(db: Executor, days = 30, now = new Date()) {
  const s = schema.plannerSteps;
  const q = schema.plannerSearches;
  const w = schema.demandAlerts;
  const o = schema.orders;
  const since = new Date(now.getTime() - days * DAY);
  const wish = (key: string) => sql<string | null>`${w.answers} ->> ${sql.raw(`'${key}'`)}`;
  const [steps, searches, wishes, [bookings]] = await Promise.all([
    db
      .select({ step: s.step, detail: s.detail, n: sql<number>`sum(${s.count})::int` })
      .from(s)
      .where(gte(s.day, today(since)))
      .groupBy(s.step, s.detail),
    db
      .select({ intent: q.intent, activity: q.activity, area: q.area, n: count() })
      .from(q)
      .where(and(eq(q.trips, 0), gte(q.createdAt, since)))
      .groupBy(q.intent, q.activity, q.area),
    db
      .select({
        intent: wish('intent'),
        activity: wish('activity'),
        area: wish('area'),
        n: sql<number>`count(distinct ${w.userId})::int`,
      })
      .from(w)
      .where(gte(w.createdAt, since))
      .groupBy(wish('intent'), wish('activity'), wish('area')),
    db
      .select({ n: count() })
      .from(o)
      .where(
        and(
          sql`${o.utm} ->> 'source' = 'planner'`,
          gte(o.createdAt, since),
          sql`exists (select 1 from ${schema.bookings} where ${schema.bookings.orderId} = ${o.id} and ${schema.bookings.status} = 'confirmed')`,
        ),
      ),
  ]);

  const total = (step: PlannerStepName, detail?: string) =>
    steps
      .filter((row) => row.step === step && (detail === undefined || row.detail === detail))
      .reduce((sum, row) => sum + row.n, 0);

  const missing = new Map<string, NoSupply>();
  const line = (row: { intent: string | null; activity: string | null; area: string | null }) => {
    const { activity, area } = row;
    const intent = row.intent as PlannerIntent;
    const key = JSON.stringify([intent, activity, area]);
    const found = missing.get(key) ?? { intent, activity, area, searches: 0, wishes: 0 };
    missing.set(key, found);
    return found;
  };
  for (const row of searches) line(row).searches = row.n;
  for (const row of wishes) line(row).wishes = row.n;

  return {
    days,
    funnel: [
      ...(
        ['opened', 'intent', 'results', 'trip', 'make_trip', 'save', 'share', 'want'] as const
      ).map((step) => ({ step, count: total(step) })),
      { step: 'booked' as const, count: bookings?.n ?? 0 },
    ],
    refined: total('refined'),
    questions: ANSWER_FIELDS.map((field: AnswerField) => {
      const asked = total('asked', field);
      const answered = total('answered', field);
      const skipped = total('skipped', field);
      return { field, asked, answered, skipped, left: Math.max(0, asked - answered - skipped) };
    }).filter(({ asked }) => asked > 0),
    noSupply: [...missing.values()]
      .sort((a, b) => b.searches + b.wishes * 3 - (a.searches + a.wishes * 3))
      .slice(0, REPORT_ROWS),
  };
}

/** REC-03: an admin changes a question; the values it offers are checked. */
export async function updatePlannerQuestion(
  db: Executor,
  key: string,
  input: Record<'sort' | 'intents' | 'text' | 'choices' | 'isActive', unknown>,
) {
  const q = schema.plannerQuestions;
  // A database without them uses the ones in the code: stored alone, one
  // question would replace all the others.
  await db.insert(q).values(questionBank).onConflictDoNothing();
  const [current] = await db.select({ field: q.field }).from(q).where(eq(q.key, key));
  if (!current) throw new AppError('NOT_FOUND', 'errors.notFound');
  const parsed = plannerQuestionSchema.safeParse({ ...input, field: current.field });
  if (!parsed.success) throw new AppError('BAD_REQUEST', 'errors.invalidQuestion');
  await db.update(q).set(parsed.data).where(eq(q.key, key));
}
