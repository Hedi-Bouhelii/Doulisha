import { staffInviteSchema } from '@doulisha/validators';
import { z } from 'zod';

import {
  acceptStaffInvitation,
  doorList,
  helpingAt,
  inviteStaff,
  listStaff,
  removeStaff,
  staffInvitation,
} from '../services/staff';
import { organizerProcedure, protectedProcedure, publicProcedure, router } from '../trpc';

const eventId = z.object({ eventId: z.uuid() });
const token = z.object({ token: z.string().min(10).max(40) });

/** People who help at the door: check-in and its list, for one trip. */
export const staffRouter = router({
  /** TKT-05: the list of the door, for those who manage the trip and its helpers. */
  door: protectedProcedure
    .input(eventId)
    .query(({ ctx, input }) => doorList(ctx.db, ctx.actor, input.eventId)),

  /** Trips where the member helps. */
  mine: protectedProcedure.query(({ ctx }) => helpingAt(ctx.db, ctx.actor)),

  list: organizerProcedure
    .input(eventId)
    .query(({ ctx, input }) => listStaff(ctx.db, ctx.actor, input.eventId)),

  /** Makes a link for one person. */
  invite: organizerProcedure
    .input(staffInviteSchema)
    .mutation(({ ctx, input }) => inviteStaff(ctx.db, ctx.actor, input)),

  remove: organizerProcedure
    .input(z.object({ staffId: z.uuid() }))
    .mutation(({ ctx, input }) => removeStaff(ctx.db, ctx.actor, input.staffId)),

  byToken: publicProcedure
    .input(token)
    .query(({ ctx, input }) => staffInvitation(ctx.db, ctx.actor, input.token)),

  accept: protectedProcedure
    .input(token)
    .mutation(({ ctx, input }) => acceptStaffInvitation(ctx.db, ctx.actor, input.token)),
});
