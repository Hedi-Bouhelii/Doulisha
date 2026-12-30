import { readPlannerAnswers } from '@doulisha/templates';
import { z } from 'zod';

import { readSentence } from '../services/ai';
import {
  deletePlan,
  getPlan,
  listPlans,
  loadQuestionBank,
  plannerResults,
  savePlan,
  sharePlan,
  wantTrip,
} from '../services/planner';
import { protectedProcedure, publicProcedure, router } from '../trpc';

/** Unknown answers are ignored, never refused. */
const answers = z.record(z.string(), z.unknown()).transform(readPlannerAnswers);
const planId = z.object({ id: z.string().min(8).max(64) });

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
        answers,
        position: z
          .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
          .optional(),
      }),
    )
    .mutation(({ ctx, input }) =>
      plannerResults(ctx.db, ctx.locale, {
        answers: input.answers,
        position: input.position,
      }),
    ),

  /** REC-02 with an AI key: a sentence the browser did not understand. Null without one. */
  readSentence: publicProcedure
    .input(z.object({ sentence: z.string().trim().min(2).max(300) }))
    .mutation(({ ctx, input }) => readSentence(ctx.db, ctx.deps.ai, input.sentence)),

  /** REC-06: saves a plan; the answer gives its link, `/plan/<id>`. */
  savePlan: protectedProcedure
    .input(
      z.object({
        answers,
        placeIds: z.array(z.uuid()).max(10),
        eventId: z.uuid().nullish(),
        share: z.boolean().default(false),
      }),
    )
    .mutation(({ ctx, input }) => savePlan(ctx.db, ctx.actor, input, ctx.locale)),

  /** A plan by its link: its owner's, or a shared one. */
  plan: publicProcedure
    .input(planId)
    .query(({ ctx, input }) => getPlan(ctx.db, ctx.locale, ctx.actor, input.id)),

  plans: protectedProcedure.query(({ ctx }) => listPlans(ctx.db, ctx.actor)),

  sharePlan: protectedProcedure
    .input(planId)
    .mutation(({ ctx, input }) => sharePlan(ctx.db, ctx.actor, input.id)),

  deletePlan: protectedProcedure
    .input(planId)
    .mutation(({ ctx, input }) => deletePlan(ctx.db, ctx.actor, input.id)),

  /** "I would like this trip": kept for the report to organizers. */
  wantTrip: protectedProcedure
    .input(z.object({ answers }))
    .mutation(({ ctx, input }) => wantTrip(ctx.db, ctx.actor, input.answers)),
});
