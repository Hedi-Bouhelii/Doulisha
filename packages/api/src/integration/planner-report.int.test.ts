/**
 * Integration test on a real database: the Planner's counts and its report
 * (REC-07), and the changes of an admin to a question (REC-03).
 */
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { readPlannerAnswers } from '@doulisha/templates';
import { and, eq, gte } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { loadQuestionBank, wantTrip, type PlannerResults } from '../services/planner';
import {
  countPlannerMoves,
  plannerReport,
  recordSearch,
  updatePlannerQuestion,
} from '../services/planner-report';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));

/** Far ahead, so the counts of this test are alone on their days. */
const NOW = new Date('2091-03-10T10:00:00Z');
const run = `it-report-${Date.now()}`;
const found = (trips: number, tripsWidened: PlannerResults['tripsWidened'] = null) =>
  ({ center: null, trips: Array(trips), tripsWidened, places: [] }) as unknown as PlannerResults;
let userId = '';
const started = new Date();

beforeAll(async () => {
  const [user] = await db
    .insert(schema.users)
    .values({ name: 'Visitor', email: `${run}@phone.doulisha.invalid` })
    .returning();
  userId = user!.id;
});

afterAll(async () => {
  await db.delete(schema.plannerSteps).where(gte(schema.plannerSteps.day, '2091-01-01'));
  await db
    .delete(schema.plannerSearches)
    .where(
      and(
        gte(schema.plannerSearches.createdAt, started),
        eq(schema.plannerSearches.activity, 'camping'),
      ),
    );
  await db.delete(schema.users).where(eq(schema.users.id, userId));
});

describe('the Planner report (REC-07)', () => {
  it('adds up the steps of the period, in fixed words only', async () => {
    const visit = [
      { step: 'opened' as const, detail: '' },
      { step: 'asked' as const, detail: 'when' },
      { step: 'asked' as const, detail: 'when' },
      { step: 'intent' as const, detail: 'my phone is 22 000 001' },
    ];
    await countPlannerMoves(db, visit, NOW);
    await countPlannerMoves(db, [...visit, { step: 'skipped', detail: 'when' }], NOW);
    await countPlannerMoves(db, visit, new Date('2091-01-02T10:00:00Z'));
    const report = await plannerReport(db, 30, NOW);
    expect(report.funnel.find(({ step }) => step === 'opened')?.count).toBe(2);
    expect(report.funnel.find(({ step }) => step === 'intent')?.count).toBe(0);
    expect(report.questions).toEqual([
      { field: 'when', asked: 2, answered: 0, skipped: 1, left: 1 },
    ]);
  });

  it('lists what was searched without a trip, with the members who want one', async () => {
    const answers = (area: string) =>
      readPlannerAnswers({ activity: 'camping', area, when: 'weekend' });
    await recordSearch(db, answers('Kesra'), found(0));
    await recordSearch(db, answers('Kesra'), found(3, 'distance' as never));
    await recordSearch(db, answers('Kesra'), found(2));
    await recordSearch(db, { ...answers('Kesra'), refine: ['closer'] }, found(0));
    await recordSearch(db, answers('chez Sami, 12 rue X'), found(0));
    await wantTrip(
      db,
      {},
      { userId, roles: [], isAnonymous: false },
      readPlannerAnswers({ activity: 'camping', area: 'Kesra' }),
      'fr',
    );
    const { noSupply } = await plannerReport(db);
    const camping = noSupply.filter(({ activity }) => activity === 'camping');
    expect(camping).toContainEqual({
      intent: 'nature',
      activity: 'camping',
      area: 'Kesra',
      searches: 2,
      wishes: 1,
    });
    expect(JSON.stringify(noSupply)).not.toContain('Sami');
  });
});

describe('the question bank (REC-03)', () => {
  it('changes words and order, and refuses choices the search does not know', async () => {
    const before = (await loadQuestionBank(db)).find(({ key }) => key === 'who')!;
    try {
      const text = { ...before.text, fr: 'Avec qui partez-vous ?' };
      await updatePlannerQuestion(db, 'who', { ...before, text, choices: ['couple', 'solo'] });
      const after = (await loadQuestionBank(db)).find(({ key }) => key === 'who')!;
      expect(after).toMatchObject({ text, choices: ['couple', 'solo'], field: 'who' });

      for (const change of [
        { choices: ['solo'] },
        { choices: ['solo', 'aliens'] },
        { intents: [] },
        { text: { ...text, ar: ' ' } },
      ]) {
        await expect(updatePlannerQuestion(db, 'who', { ...before, ...change })).rejects.toThrow(
          'errors.invalidQuestion',
        );
      }
      await expect(updatePlannerQuestion(db, 'nope', before)).rejects.toThrow('errors.notFound');
    } finally {
      await updatePlannerQuestion(db, 'who', before);
    }
  });
});
