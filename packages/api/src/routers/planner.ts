import { isPlannerMove, PLANNER_STEP_NAMES, readPlannerAnswers } from '@doulisha/templates';
import { geoPointSchema } from '@doulisha/validators';
import { z } from 'zod';

import { readSentence } from '../services/ai';
import { discoverPlaces } from '../services/discovery';
import { readVisit, track } from '../services/analytics';
import { countPlannerMoves, recordSearch } from '../services/planner-report';
import {
  deletePlan,
  findAnchor,
  getPlan,
  listPlans,
  loadQuestionBank,
  plannerOutlook,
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
        position: geoPointSchema.optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const results = await plannerResults(ctx.db, ctx.deps, ctx.locale, {
        answers: input.answers,
        position: input.position,
      });
      const record = () =>
        recordSearch(ctx.db, input.answers, results).catch((error: unknown) =>
          console.error('planner search:', error),
        );
      if (ctx.deps.background) ctx.deps.background(record);
      else await record();
      return results;
    }),

  /**
   * The Where step: places that suit the activity around `answers.near`, to
   * explore before choosing. A mutation for the same reason as `results`.
   */
  discover: publicProcedure
    .input(z.object({ answers, position: geoPointSchema.optional() }))
    .mutation(({ ctx, input }) =>
      discoverPlaces(ctx.db, ctx.deps, ctx.locale, {
        answers: input.answers,
        position: input.position,
      }),
    ),

  /** What is on for these answers, beside the questions: how many trips each day, and the next ones. */
  outlook: publicProcedure
    .input(z.object({ answers }))
    .query(({ ctx, input }) => plannerOutlook(ctx.db, ctx.locale, input.answers)),

  /** REC-07: counts what happened, in fixed words. Nothing about the visitor is kept here. */
  count: publicProcedure
    .input(
      z.object({
        moves: z
          .array(z.object({ step: z.enum(PLANNER_STEP_NAMES), detail: z.string().max(20) }))
          .min(1)
          .max(12),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await countPlannerMoves(ctx.db, input.moves);
      const visit = readVisit(ctx.headers);
      const by =
        ctx.actor && !ctx.actor.isAnonymous ? { userId: ctx.actor.userId } : visit && { visit };
      if (!by) return;
      for (const { step, detail } of input.moves.filter(isPlannerMove)) {
        track(ctx.deps, { name: `planner_${step}`, by, detail });
      }
    }),

  /** The place or trip of "plan around this", for its name; null when it is gone. */
  anchor: publicProcedure
    .input(z.object({ area: z.string().max(320) }))
    .query(({ ctx, input }) => findAnchor(ctx.db, ctx.deps, ctx.locale, input.area)),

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
        googlePlaceId: z.string().max(300).nullish(),
        tripadvisorPlaceId: z.string().max(30).nullish(),
        eventId: z.uuid().nullish(),
        share: z.boolean().default(false),
      }),
    )
    .mutation(({ ctx, input }) => savePlan(ctx.db, ctx.deps, ctx.actor, input, ctx.locale)),

  /** A plan by its link: its owner's, or a shared one. */
  plan: publicProcedure
    .input(planId)
    .query(({ ctx, input }) => getPlan(ctx.db, ctx.deps, ctx.locale, ctx.actor, input.id)),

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
    .mutation(({ ctx, input }) => wantTrip(ctx.db, ctx.deps, ctx.actor, input.answers, ctx.locale)),
});
