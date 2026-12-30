import { runDailyJob } from '@doulisha/api';

import { isCronRequest } from '@/server/cron';
import { getDb } from '@/server/db';
import { getServiceDeps } from '@/server/deps';

/** Telling every participant can take a while. */
export const maxDuration = 300;

/** The daily job (F-05), called every morning by Vercel Cron (vercel.json); 404 to anyone else. */
export async function GET(request: Request) {
  if (!isCronRequest(request)) return new Response('Not found', { status: 404 });
  const result = await runDailyJob(getDb(), getServiceDeps());
  return Response.json(result, { status: result.failures > 0 ? 500 : 200 });
}
