import { z } from 'zod';

import { getPlacePage, placesForSitemap } from '../services/place-page';
import { placesByIds, searchPlaces } from '../services/places';
import { protectedProcedure, publicProcedure, router } from '../trpc';

/** PLC: the places catalog, from OpenStreetMap. Show its attribution wherever these appear. */
export const placesRouter = router({
  /** Members: places by name, in any language, for the event form (EVT-02). */
  search: protectedProcedure
    .input(z.object({ query: z.string().trim().max(80) }))
    .query(({ ctx, input }) => searchPlaces(ctx.db, ctx.locale, input.query)),

  /** DSC-04: a place with what the team added, trips and places nearby. */
  page: publicProcedure
    .input(z.object({ id: z.uuid() }))
    .query(({ ctx, input }) => getPlacePage(ctx.db, ctx.locale, input.id)),

  /** Places worth indexing: those with a photo or a description. */
  sitemap: publicProcedure.query(({ ctx }) => placesForSitemap(ctx.db, ctx.locale)),

  /** Places of a plan (INV-04), in the order asked. */
  byIds: publicProcedure
    .input(z.object({ ids: z.array(z.uuid()).max(10) }))
    .query(({ ctx, input }) => placesByIds(ctx.db, ctx.locale, input.ids)),
});
