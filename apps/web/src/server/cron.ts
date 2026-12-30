import 'server-only';

import { createHash, timingSafeEqual } from 'node:crypto';

import { getServerEnv } from '@/env';

const digest = (value: string) => createHash('sha256').update(value).digest();

/**
 * Whether Vercel Cron is calling, with `Authorization: Bearer CRON_SECRET`.
 * Nobody is while the secret is not set.
 */
export function isCronRequest(request: Request): boolean {
  const given = request.headers.get('authorization') ?? '';
  const secret = getServerEnv().CRON_SECRET;
  return Boolean(secret && timingSafeEqual(digest(given), digest(`Bearer ${secret}`)));
}
