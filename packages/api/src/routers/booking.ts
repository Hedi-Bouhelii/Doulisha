import { createBookingSchema } from '@doulisha/validators';
import { z } from 'zod';

import { readVisit } from '../services/analytics';
import { createBooking, getCheckoutOptions, onlineEnabled } from '../services/booking';
import { acceptOffer, attachProof, changeManualMethod, payOnline } from '../services/payments';
import { cancelOwnBooking } from '../services/refunds';
import { getMyOrder, listMyOrders } from '../services/tickets';
import { publicProcedure, router } from '../trpc';

const reference = z.object({ reference: z.string().regex(/^DLS-[A-Z0-9]{6}$/) });

/**
 * Checkout and "My tickets" (PAY-01 to PAY-04, TKT-01 to TKT-04). Buyers can be
 * members or guests with an anonymous session, hence public procedures that
 * check the actor in the service.
 */
export const bookingRouter = router({
  /** Tickets, questions, meeting points and payment methods of an event. */
  options: publicProcedure
    .input(z.object({ eventId: z.uuid() }))
    .query(({ ctx, input }) => getCheckoutOptions(ctx.db, input.eventId, onlineEnabled(ctx.deps))),

  /** Books places (or joins the waitlist). Returns the reference and, for online payment, the gateway URL. */
  create: publicProcedure
    .input(createBookingSchema)
    .mutation(({ ctx, input }) =>
      createBooking(
        ctx.db,
        ctx.deps,
        ctx.actor,
        input,
        ctx.locale,
        new Date(),
        readVisit(ctx.headers),
      ),
    ),

  /** The buyer's orders. */
  mine: publicProcedure.query(({ ctx }) => listMyOrders(ctx.db, ctx.actor)),

  /** One of the buyer's orders with its tickets (QR codes once confirmed). */
  byReference: publicProcedure
    .input(reference)
    .query(({ ctx, input }) =>
      getMyOrder(ctx.db, ctx.actor, input.reference, new Date(), onlineEnabled(ctx.deps)),
    ),

  /** Pays online what is due: retry, waitlist offer or deposit balance (PAY-03). */
  payOnline: publicProcedure.input(reference).mutation(async ({ ctx, input }) => ({
    redirectUrl: await payOnline(ctx.db, ctx.deps, ctx.actor, input.reference, ctx.locale),
  })),

  /** Attaches an uploaded proof of transfer or D17 payment. */
  attachProof: publicProcedure
    .input(reference.extend({ mediaId: z.uuid() }))
    .mutation(({ ctx, input }) =>
      attachProof(ctx.db, ctx.deps, ctx.actor, input.reference, input.mediaId),
    ),

  /** Cancels the booking; a refund from the policy goes to the organizer for approval (PAY-04). */
  cancel: publicProcedure
    .input(reference)
    .mutation(({ ctx, input }) => cancelOwnBooking(ctx.db, ctx.deps, ctx.actor, input.reference)),

  /** Accepts a waitlist offer; a paid place needs the method the buyer will use (PRT-04). */
  acceptOffer: publicProcedure
    .input(reference.extend({ method: z.enum(['cash', 'bank_transfer', 'd17']).nullable() }))
    .mutation(({ ctx, input }) =>
      acceptOffer(ctx.db, ctx.deps, ctx.actor, input.reference, input.method),
    ),

  /** "Pay differently", and how to pay the balance of a deposit: D17, transfer or cash. */
  changeMethod: publicProcedure
    .input(reference.extend({ method: z.enum(['cash', 'bank_transfer', 'd17']) }))
    .mutation(({ ctx, input }) =>
      changeManualMethod(ctx.db, ctx.deps, ctx.actor, input.reference, input.method),
    ),
});
