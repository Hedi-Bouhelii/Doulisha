import { createHash, timingSafeEqual } from 'node:crypto';

import { runDailyJob } from '@doulisha/api';

import { getServerEnv } from '@/env';
import { getDb } from '@/server/db';
import { getServiceDeps } from '@/server/deps';

/** Telling every participant can take a while. */
export const maxDuration = 300;

const digest = (value: string) => createHash('sha256').update(value).digest();

/**
 * The daily job (F-05), called every morning by Vercel Cron (vercel.json) with
 * `Authorization: Bearer CRON_SECRET`. Answers 404 to anyone else, and to
 * everyone while the secret is not set.
 */
export async function GET(request: Request) {
  const given = request.headers.get('authorization') ?? '';
  const secret = getServerEnv().CRON_SECRET;
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return new Response('Not found', { status: 404 });
  }
  const result = await runDailyJob(getDb(), getServiceDeps());
  return Response.json(result, { status: result.failures > 0 ? 500 : 200 });
}
