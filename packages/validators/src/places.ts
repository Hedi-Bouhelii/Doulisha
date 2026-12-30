import { z } from 'zod';

/** PLC-02: what the team adds to a place of the catalog. Every answer is optional: unknown stays unknown. */
export const PLACE_ACCESS = ['car', 'offroad', 'foot', 'public_transport'] as const;
export const PLACE_PARKING = ['yes', 'nearby', 'no'] as const;
export const PLACE_SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export const PLACE_DIFFICULTY = ['easy', 'moderate', 'challenging'] as const;
export const PLACE_SHADE = ['yes', 'some', 'no'] as const;
/** What an admin may set; `claimed` comes with place owners (V1). */
export const PLACE_STATUSES = ['imported', 'verified', 'hidden'] as const;

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullable();
/** Each value once, in the order of the list. */
const several = <T extends string>(values: readonly [T, ...T[]]) =>
  z.array(z.enum(values)).transform((chosen) => values.filter((value) => chosen.includes(value)));

export const placeDetailsSchema = z.object({
  description: z.object({ ar: text(1500), fr: text(1500), en: text(1500) }),
  access: several(PLACE_ACCESS),
  parking: z.enum(PLACE_PARKING).nullable(),
  seasons: several(PLACE_SEASONS),
  difficulty: z.enum(PLACE_DIFFICULTY).nullable(),
  shade: z.enum(PLACE_SHADE).nullable(),
  familyFriendly: z.boolean().nullable(),
  /** Entry per person; 0 is free, null is unknown. */
  feeMillimes: z.number().int().min(0).max(1_000_000).nullable(),
  photoIds: z.array(z.uuid()).max(8),
  /** Who took the photos, shown under them. */
  photoCredit: text(120),
  status: z.enum(PLACE_STATUSES),
});
export type PlaceDetailsInput = z.output<typeof placeDetailsSchema>;
