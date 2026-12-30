import { geoPointSchema, googlePlaceIdSchema } from '@doulisha/validators';
import { z } from 'zod';

import { placeAddress, suggestPlaces, townAt } from '../services/discovery';
import { askGoogle } from '../services/google-calls';
import { getPlacePage, placesForSitemap } from '../services/place-page';
import { placesByIds, searchPlaces } from '../services/places';
import { protectedProcedure, publicProcedure, router } from '../trpc';

/** PLC: the places catalog, from OpenStreetMap. Show its attribution wherever these appear. */
export const placesRouter = router({
  /** Members: places by name, in any language, for the event form (EVT-02). */
  search: protectedProcedure
    .input(z.object({ query: z.string().trim().max(80) }))
    .query(({ ctx, input }) => searchPlaces(ctx.db, ctx.locale, input.query)),

  /** The same for the venue of an event, from Google Maps when it is set up. */
  suggest: protectedProcedure
    .input(z.object({ query: z.string().trim().max(80) }))
    .query(({ ctx, input }) => suggestPlaces(ctx.db, ctx.deps, ctx.locale, input.query)),

  /** The address and town of the place just picked, to fill the form in. */
  address: protectedProcedure
    .input(z.union([z.object({ id: z.uuid() }), z.object({ googleId: googlePlaceIdSchema })]))
    .query(({ ctx, input }) => placeAddress(ctx.db, ctx.deps, ctx.locale, input)),

  /**
   * The town around the visitor; null outside Tunisia. A mutation although it
   * only reads, so that the position is never in an address.
   */
  town: publicProcedure
    .input(z.object({ position: geoPointSchema }))
    .mutation(({ ctx, input }) => townAt(ctx.db, ctx.deps, ctx.locale, input.position)),

  /** Reviews of a place of Google Maps, read when someone opens them. */
  reviews: publicProcedure
    .input(z.object({ googleId: googlePlaceIdSchema }))
    .query(({ ctx, input }) =>
      askGoogle(ctx.db, ctx.deps.google, 'reviews', (maps) =>
        maps.reviews(input.googleId, ctx.locale),
      ),
    ),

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
