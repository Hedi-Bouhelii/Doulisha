import { z } from 'zod';

import { searchPlaces } from '../services/places';
import { protectedProcedure, router } from '../trpc';

/** PLC: the places catalog, from OpenStreetMap. Show its attribution wherever these appear. */
export const placesRouter = router({
  /** Members: places by name, in any language, for the event form (EVT-02). */
  search: protectedProcedure
    .input(z.object({ query: z.string().trim().max(80) }))
    .query(({ ctx, input }) => searchPlaces(ctx.db, ctx.locale, input.query)),
});
