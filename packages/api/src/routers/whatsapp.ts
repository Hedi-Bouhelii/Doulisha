import { ALERT_KINDS, phoneInputSchema } from '@doulisha/validators';
import { z } from 'zod';

import {
  confirmWhatsAppCode,
  requestWhatsAppCode,
  setWhatsAppAlerts,
  unlinkWhatsApp,
  whatsappStatus,
} from '../services/whatsapp';
import { protectedProcedure, router } from '../trpc';

/** WAP-02: alerts on the organizer's own WhatsApp. NOT_FOUND while WHATSAPP_ENABLED is off. */
export const whatsappRouter = router({
  /** The member's number and alerts; null while the feature is off. */
  status: protectedProcedure.query(({ ctx }) => whatsappStatus(ctx.db, ctx.deps, ctx.actor)),

  requestCode: protectedProcedure
    .input(z.object({ phone: phoneInputSchema }))
    .mutation(({ ctx, input }) =>
      requestWhatsAppCode(ctx.db, ctx.deps, ctx.actor, { phone: input.phone, locale: ctx.locale }),
    ),

  confirm: protectedProcedure
    .input(z.object({ code: z.string().regex(/^\d{6}$/) }))
    .mutation(({ ctx, input }) => confirmWhatsAppCode(ctx.db, ctx.deps, ctx.actor, input.code)),

  setAlerts: protectedProcedure
    .input(z.object({ alerts: z.array(z.enum(ALERT_KINDS)).max(ALERT_KINDS.length) }))
    .mutation(({ ctx, input }) => setWhatsAppAlerts(ctx.db, ctx.deps, ctx.actor, input.alerts)),

  unlink: protectedProcedure.mutation(({ ctx }) => unlinkWhatsApp(ctx.db, ctx.actor)),
});
