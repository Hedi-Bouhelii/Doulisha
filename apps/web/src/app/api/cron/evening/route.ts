import { runEveningJob } from '@doulisha/api';

import { isCronRequest } from '@/server/cron';
import { getDb } from '@/server/db';
import { getServiceDeps } from '@/server/deps';

export const maxDuration = 300;

/** WAP-02: tells organizers how tomorrow's trips stand. Every evening by Vercel Cron; 404 to anyone else. */
export async function GET(request: Request) {
  if (!isCronRequest(request)) return new Response('Not found', { status: 404 });
  const result = await runEveningJob(getDb(), getServiceDeps());
  return Response.json(result, { status: result.failures > 0 ? 500 : 200 });
}
