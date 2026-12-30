import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

const keyOf = (userId: string, secret: string) =>
  createHmac('sha256', secret).update(userId).digest('base64url');

/** What the link in an e-mail carries: it stops the e-mails of this member, and nothing else. */
export const unsubscribeQuery = (userId: string, secret: string) =>
  new URLSearchParams({ u: userId, k: keyOf(userId, secret) }).toString();

/** The member a link was made for, or null. */
export function readUnsubscribe(query: URLSearchParams, secret: string): string | null {
  const userId = query.get('u') ?? '';
  const given = Buffer.from(query.get('k') ?? '');
  const expected = Buffer.from(keyOf(userId, secret));
  return userId && given.length === expected.length && timingSafeEqual(given, expected)
    ? userId
    : null;
}
