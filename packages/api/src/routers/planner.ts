import { loadQuestionBank } from '../services/planner';
import { publicProcedure, router } from '../trpc';

/** REC: the Planner. No account needed. */
export const plannerRouter = router({
  /** The questions in use, for `plannerStep` in `@doulisha/templates`. */
  questions: publicProcedure.query(async ({ ctx }) =>
    (await loadQuestionBank(ctx.db)).filter((question) => question.isActive),
  ),
});
