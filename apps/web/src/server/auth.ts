import 'server-only';

import { createAuth, EXPO_DEV_ORIGINS, MOBILE_APP_ORIGIN, type Auth } from '@doulisha/auth';
import { headers } from 'next/headers';
import { cache } from 'react';

import { configuredSocialProviders, getServerEnv } from '@/env';

import { getDb } from './db';
import { getSenders } from './messages';

let auth: Auth | undefined;

/** Better Auth instance (ACC-01). Codes go out through the configured senders. */
export function getAuth(): Auth {
  if (auth) return auth;
  const env = getServerEnv();
  auth = createAuth({
    db: getDb(),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    sms: getSenders().sms,
    email: getSenders().email,
    social: configuredSocialProviders(env),
    rateLimit: env.NODE_ENV === 'production',
    adminEmails: env.ADMIN_EMAILS?.split(',') ?? [],
    trustedOrigins:
      env.NODE_ENV === 'production'
        ? [MOBILE_APP_ORIGIN]
        : [MOBILE_APP_ORIGIN, ...EXPO_DEV_ORIGINS],
  });
  return auth;
}

/**
 * The current session in server components, once per request. Reading the
 * headers first marks the page as dynamic before any secret is needed, so
 * builds without secrets (CI) never try to prerender signed-in pages.
 */
export const getSession = cache(async () => {
  const requestHeaders = await headers();
  return getAuth().api.getSession({ headers: requestHeaders });
});
