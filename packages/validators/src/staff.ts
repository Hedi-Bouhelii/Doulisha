import { z } from 'zod';

/** PRT-06: past participants invited to a trip, with a few words if the organizer likes. */
export const tripInviteSchema = z.object({
  eventId: z.uuid(),
  note: z
    .string()
    .trim()
    .max(300)
    .nullish()
    .transform((value) => value || null),
});

/** A helper at the door, named by the organizer. */
export const staffInviteSchema = z.object({
  eventId: z.uuid(),
  label: z.string().trim().min(2).max(60),
});
