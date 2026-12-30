import { readPlannerAnswers } from '@doulisha/templates';
import { z } from 'zod';

import { loadQuestionBank, plannerResults } from '../services/planner';
import { publicProcedure, router } from '../trpc';

/** REC: the Planner. No account needed. */
export const plannerRouter = router({
  /** The questions in use, for `plannerStep` in `@doulisha/templates`. */
  questions: publicProcedure.query(async ({ ctx }) =>
    (await loadQuestionBank(ctx.db)).filter((question) => question.isActive),
  ),

  /**
   * Trips, places and a plan for these answers; unknown answers are ignored.
   * A mutation although it only reads: a query would write the visitor's
   * position in the address, and from there in server logs (cahier 3.6).
   */
  results: publicProcedure
    .input(
      z.object({
        answers: z.record(z.string(), z.unknown()),
        position: z
          .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
          .optional(),
      }),
    )
    .mutation(({ ctx, input }) =>
      plannerResults(ctx.db, ctx.locale, {
        answers: readPlannerAnswers(input.answers),
        position: input.position,
      }),
    ),
});
