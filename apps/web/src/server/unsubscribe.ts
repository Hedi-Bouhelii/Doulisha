import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

const keyOf = (subject: string, secret: string) =>
  createHmac('sha256', secret).update(subject).digest('base64url');
const subjectOf = (userId: string, organizerId: string | null) =>
  organizerId ? `${userId}:${organizerId}` : userId;

/**
 * What the link in an e-mail carries. It stops one thing for this member and
 * nothing else: the invitations of `organizerId`, or without it the e-mails
 * about new trips.
 */
export const unsubscribeQuery = (
  userId: string,
  secret: string,
  organizerId: string | null = null,
) =>
  new URLSearchParams({
    u: userId,
    ...(organizerId ? { o: organizerId } : {}),
    k: keyOf(subjectOf(userId, organizerId), secret),
  }).toString();

/** What a link was made to stop, or null. */
export function readUnsubscribe(
  query: URLSearchParams,
  secret: string,
): { userId: string; organizerId: string | null } | null {
  const userId = query.get('u') ?? '';
  const organizerId = query.get('o') || null;
  const given = Buffer.from(query.get('k') ?? '');
  const expected = Buffer.from(keyOf(subjectOf(userId, organizerId), secret));
  return userId && given.length === expected.length && timingSafeEqual(given, expected)
    ? { userId, organizerId }
    : null;
}
