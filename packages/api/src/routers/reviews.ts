import { reviewReplySchema, reviewSchema } from '@doulisha/validators';
import { z } from 'zod';

import {
  deleteReview,
  eventReviews,
  organizerReviews,
  ownReview,
  replyToReview,
  saveReview,
} from '../services/reviews';
import { protectedProcedure, publicProcedure, router } from '../trpc';

/** TRS-02: reviews by people who were checked in. */
export const reviewsRouter = router({
  /** For a trip's page: the reviews of its organizer's trips. */
  forEvent: publicProcedure
    .input(z.object({ eventId: z.uuid() }))
    .query(({ ctx, input }) => eventReviews(ctx.db, ctx.actor, input.eventId)),

  forOrganizer: publicProcedure
    .input(z.object({ organizerProfileId: z.uuid() }))
    .query(({ ctx, input }) => organizerReviews(ctx.db, ctx.actor, input.organizerProfileId)),

  /** Whether the reader may review this trip, and what they wrote. */
  own: publicProcedure
    .input(z.object({ eventId: z.uuid() }))
    .query(({ ctx, input }) => ownReview(ctx.db, ctx.actor, input.eventId)),

  save: protectedProcedure
    .input(reviewSchema)
    .mutation(({ ctx, input }) => saveReview(ctx.db, ctx.actor, input)),

  remove: protectedProcedure
    .input(z.object({ eventId: z.uuid() }))
    .mutation(({ ctx, input }) => deleteReview(ctx.db, ctx.actor, input.eventId)),

  /** People who manage the trip: one public answer, or none. */
  reply: protectedProcedure
    .input(reviewReplySchema)
    .mutation(({ ctx, input }) => replyToReview(ctx.db, ctx.actor, input)),
});
