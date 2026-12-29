import { z } from 'zod';

import { readVisit, track } from '../services/analytics';
import { publicProcedure, router } from '../trpc';

/** Funnel steps only the browser sees (F-04). Nothing is recorded without a PostHog key. */
export const analyticsRouter = router({
  visit: publicProcedure
    .input(
      z.object({
        name: z.enum(['link_opened', 'booking_started']),
        eventId: z.uuid(),
        source: z
          .string()
          .regex(/^[\w.-]{1,60}$/)
          .optional()
          // A link can carry anything: keep only a plain word.
          .catch(undefined),
      }),
    )
    .mutation(({ ctx, input }) => {
      const visit = readVisit(ctx.headers);
      if (!visit) return;
      track(ctx.deps, {
        name: input.name,
        by: { visit },
        eventId: input.eventId,
        ...(input.source ? { source: input.source } : {}),
      });
    }),
});
