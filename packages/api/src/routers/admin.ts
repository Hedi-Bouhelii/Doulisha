import { placeDetailsSchema } from '@doulisha/validators';
import { z } from 'zod';

import { REPORT_TARGETS } from '../domain/wall-rules';
import { explorableTableNames, tableOverview, tableRows } from '../services/admin';
import { listFeedback, setFeedbackDone } from '../services/feedback';
import { pilotKpis } from '../services/kpis';
import {
  adminQueues,
  answerReports,
  listEventsForAdmin,
  listReports,
  restoreReported,
  setEventFeatured,
  setEventHidden,
} from '../services/moderation';
import { getPlaceForAdmin, listPlacesForAdmin, updatePlace } from '../services/place-page';
import { loadQuestionBank } from '../services/planner';
import { plannerReport, updatePlannerQuestion } from '../services/planner-report';
import { listTemplates, updateTemplate } from '../services/templates-admin';
import { listVerifications, setVerified } from '../services/verification';
import { roleProcedure, router } from '../trpc';

const adminProcedure = roleProcedure('admin');
const reportTarget = z.object({ targetType: z.enum(REPORT_TARGETS), targetId: z.uuid() });

export const adminRouter = router({
  /** Admins only: row count of every table the data explorer can show. */
  tables: adminProcedure.query(({ ctx }) => tableOverview(ctx.db)),

  /** Admins only: latest rows of one table (seed data check, Phase 1 acceptance). */
  rows: adminProcedure
    .input(
      z.object({
        table: z.enum(explorableTableNames as [string, ...string[]]),
        limit: z.number().int().min(1).max(200).default(50),
      }),
    )
    .query(({ ctx, input }) =>
      tableRows(ctx.db, input.table as (typeof explorableTableNames)[number], input.limit),
    ),

  /** Admins only: problems and suggestions sent by organizers (F-10). */
  feedback: adminProcedure.query(({ ctx }) => listFeedback(ctx.db)),

  /** Admins only: marks a message as handled, or opens it again. */
  setFeedbackDone: adminProcedure
    .input(z.object({ id: z.uuid(), done: z.boolean() }))
    .mutation(({ ctx, input }) => setFeedbackDone(ctx.db, ctx.actor, input)),

  /** Admins only: the pilot's figures, month by month (ADM-02). */
  kpis: adminProcedure.query(({ ctx }) => pilotKpis(ctx.db)),

  /** Admins only: the Planner's funnel and the searches without a trip (REC-07). */
  planner: adminProcedure.query(({ ctx }) => plannerReport(ctx.db)),

  /** Admins only: every question of the Planner, in use or not (REC-03). */
  plannerQuestions: adminProcedure.query(({ ctx }) => loadQuestionBank(ctx.db)),

  /** Admins only: changes a question's words, order, intents or choices. */
  updatePlannerQuestion: adminProcedure
    .input(
      z.object({
        key: z.string().min(1).max(40),
        sort: z.unknown(),
        intents: z.unknown(),
        text: z.unknown(),
        choices: z.unknown(),
        isActive: z.boolean(),
      }),
    )
    .mutation(({ ctx, input: { key, ...change } }) => updatePlannerQuestion(ctx.db, key, change)),

  /** Admins only: places by name, or the last ones completed (PLC-02). */
  places: adminProcedure
    .input(z.object({ query: z.string().trim().max(80).optional() }))
    .query(({ ctx, input }) => listPlacesForAdmin(ctx.db, ctx.locale, input.query)),

  place: adminProcedure
    .input(z.object({ id: z.uuid() }))
    .query(({ ctx, input }) => getPlaceForAdmin(ctx.db, ctx.locale, input.id)),

  /** Admins only: practical information, photos and status of a place. */
  updatePlace: adminProcedure
    .input(z.object({ id: z.uuid(), details: placeDetailsSchema }))
    .mutation(({ ctx, input }) => updatePlace(ctx.deps, ctx.actor, input.id, input.details)),

  /** Admins only: how many reports, requests and messages wait for an answer. */
  queues: adminProcedure.query(({ ctx }) => adminQueues(ctx.db)),

  /** Admins only: verification requests and verified organizers (ACC-03). */
  verifications: adminProcedure.query(({ ctx }) => listVerifications(ctx.db)),

  /** Admins only: gives the badge, or refuses or takes it with a reason. */
  setVerified: adminProcedure
    .input(
      z.object({
        profileId: z.uuid(),
        verified: z.boolean(),
        reason: z.string().trim().max(300).nullish(),
      }),
    )
    .mutation(({ ctx, input }) => setVerified(ctx.deps, ctx.actor, input)),

  /** Admins only: reports to answer, then the latest answered (TRS-01). */
  reports: adminProcedure.query(({ ctx }) => listReports(ctx.db)),

  /** Admins only: answers every open report on one thing, and removes it if asked. */
  answerReports: adminProcedure
    .input(reportTarget.extend({ remove: z.boolean() }))
    .mutation(({ ctx, input }) => answerReports(ctx.deps, ctx.actor, input)),

  /** Admins only: puts back what a report removed. */
  restoreReported: adminProcedure
    .input(reportTarget)
    .mutation(({ ctx, input }) => restoreReported(ctx.db, input)),

  /** Admins only: upcoming public events, to feature or hide (ADM-01). */
  events: adminProcedure
    .input(z.object({ query: z.string().trim().max(80).optional() }))
    .query(({ ctx, input }) => listEventsForAdmin(ctx.db, input.query)),

  setEventFeatured: adminProcedure
    .input(z.object({ eventId: z.uuid(), featured: z.boolean() }))
    .mutation(({ ctx, input }) => setEventFeatured(ctx.db, input)),

  setEventHidden: adminProcedure
    .input(z.object({ eventId: z.uuid(), hidden: z.boolean() }))
    .mutation(({ ctx, input }) => setEventHidden(ctx.db, input)),

  /** Admins only: every template, active or not (EVT-09). */
  templates: adminProcedure.query(({ ctx }) => listTemplates(ctx.db, ctx.locale, false)),

  /** Admins only: edits a template definition (validated) and its activation. */
  updateTemplate: adminProcedure
    .input(
      z.object({ key: z.string().min(1).max(40), definition: z.unknown(), isActive: z.boolean() }),
    )
    .mutation(({ ctx, input }) => updateTemplate(ctx.db, input.key, input)),
});
