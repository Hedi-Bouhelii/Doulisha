import { z } from 'zod';

export const REVIEW_MAX_LENGTH = 1000;

const text = z
  .string()
  .trim()
  .max(REVIEW_MAX_LENGTH)
  .nullish()
  .transform((value) => value || null);

/** TRS-02: stars, and words if they like. */
export const reviewSchema = z.object({
  eventId: z.uuid(),
  rating: z.int().min(1).max(5),
  body: text,
});

/** The organizer's answer; empty takes it back. */
export const reviewReplySchema = z.object({ reviewId: z.uuid(), reply: text });
