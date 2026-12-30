import { z } from 'zod';

import { FAVORITE_KINDS, isFavorite, listFavorites, setFavorite } from '../services/favorites';
import { protectedProcedure, publicProcedure, router } from '../trpc';

const target = z
  .object({ kind: z.enum(FAVORITE_KINDS), id: z.string().max(40) })
  .refine(({ kind, id }) => kind === 'plan' || z.uuid().safeParse(id).success);

/** DSC-06: trips, places and plans a member keeps. */
export const favoritesRouter = router({
  list: protectedProcedure.query(({ ctx }) => listFavorites(ctx.db, ctx.locale, ctx.actor)),

  /** Whether the reader keeps this one; false for visitors. */
  has: publicProcedure
    .input(target)
    .query(({ ctx, input }) => isFavorite(ctx.db, ctx.actor, input)),

  set: protectedProcedure
    .input(z.object({ target, saved: z.boolean() }))
    .mutation(({ ctx, input }) =>
      setFavorite(ctx.db, ctx.actor, { ...input.target, saved: input.saved }),
    ),
});
