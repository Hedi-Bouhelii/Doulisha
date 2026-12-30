import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { plannerQuestionSchema, questionBank, type PlannerQuestion } from '@doulisha/templates';
import { asc } from 'drizzle-orm';

/**
 * REC-03: the questions admins keep in the database. A row the current code
 * does not understand is left out; an empty table gives the starting bank, so
 * the Planner always has something to ask.
 */
export async function loadQuestionBank(db: Executor): Promise<PlannerQuestion[]> {
  const q = schema.plannerQuestions;
  const rows = await db.select().from(q).orderBy(asc(q.sort), asc(q.key));
  const bank = rows.flatMap((row) => {
    const parsed = plannerQuestionSchema.safeParse(row);
    return parsed.success ? [{ key: row.key, ...parsed.data }] : [];
  });
  return bank.length > 0 ? bank : questionBank;
}
