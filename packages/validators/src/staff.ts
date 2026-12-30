import { z } from 'zod';

/** A helper at the door, named by the organizer. */
export const staffInviteSchema = z.object({
  eventId: z.uuid(),
  label: z.string().trim().min(2).max(60),
});
