import { z } from 'zod';

/**
 * Every environment variable the web app reads, validated with Zod.
 * Keep .env.example in sync. Local values come from the root .env.local
 * (written by `neon link`); Vercel and CI provide them as platform variables.
 */
const optional = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined));

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    NEXT_PUBLIC_APP_URL: z.url().default('http://localhost:3000'),
    /** Pooled Neon connection string for the `Doulisha` database. */
    DATABASE_URL: z
      .url()
      .refine((v) => !/\/neondb\?/.test(v), 'Points at "neondb"; run `pnpm db:use-doulisha`.'),
    BETTER_AUTH_SECRET: z.string().min(32, 'Generate one with `openssl rand -base64 32`.'),
    BETTER_AUTH_URL: z.url().optional(),
    /** Development and tests always use mocks (CLAUDE.md). Real providers arrive in Phase 6. */
    SMS_PROVIDER: z.enum(['mock']).default('mock'),
    /** E-mail (F-05). Defaults to Resend when its key is set. */
    EMAIL_PROVIDER: z.enum(['mock', 'resend']).optional(),
    RESEND_API_KEY: optional,
    /** Sender, e.g. "Doulisha <bonjour@doulisha.tn>", on a domain verified with SPF and DKIM. */
    EMAIL_FROM: optional,
    /** Lets Vercel Cron, and nobody else, start the daily job. */
    CRON_SECRET: optional.pipe(z.string().min(16).optional()),
    /**
     * WhatsApp alerts to organizers (WAP-02, D7). Needs the two keys on a live
     * site; without them, development uses the dev outbox.
     */
    WHATSAPP_ENABLED: z.enum(['true', 'false']).default('false'),
    WHATSAPP_TOKEN: optional,
    WHATSAPP_PHONE_NUMBER_ID: optional,
    /** Questions by WhatsApp (WAP-01): Meta signs its calls with the first and shows the second once. */
    WHATSAPP_APP_SECRET: optional,
    WHATSAPP_VERIFY_TOKEN: optional,
    /** Online payments: the simulated gateway until Konnect/Flouci (Phase 6). */
    PAYMENT_PROVIDER: z.enum(['mock']).default('mock'),
    /** Payments are offline (docs/decisions.md D1). `true` shows the simulated gateway, never in production. */
    ONLINE_PAYMENTS_ENABLED: z.enum(['true', 'false']).default('false'),
    /**
     * Images and payment proofs (module MED, ADR 0026). Defaults to Cloudinary
     * when its keys are set, and to local disk otherwise (CI and E2E without keys).
     */
    STORAGE_PROVIDER: z.enum(['local', 'cloudinary']).optional(),
    /** Public: delivery URLs and the signed upload form (next-cloudinary names). */
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: optional,
    NEXT_PUBLIC_CLOUDINARY_API_KEY: optional,
    /** Server only: signs uploads and private downloads. Never prefix with NEXT_PUBLIC_. */
    CLOUDINARY_API_SECRET: optional,
    /** Folder for this environment's files, e.g. doulisha/dev or doulisha/prod. */
    CLOUDINARY_UPLOAD_FOLDER: z
      .string()
      .regex(/^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i, 'Letters, digits, "-" or "_", separated by "/".')
      .default('doulisha/dev'),
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    FACEBOOK_CLIENT_ID: optional,
    FACEBOOK_CLIENT_SECRET: optional,
    APPLE_CLIENT_ID: optional,
    APPLE_CLIENT_SECRET: optional,
    /** Error reports and funnel statistics (F-04). Both are off without their value. */
    NEXT_PUBLIC_SENTRY_DSN: optional,
    NEXT_PUBLIC_POSTHOG_KEY: optional,
    NEXT_PUBLIC_POSTHOG_HOST: z.url().default('https://eu.i.posthog.com'),
    /**
     * AI-01 (D3): the three together turn the AI on; without them every feature
     * keeps its own way of working and shows no error.
     */
    AI_PROVIDER: z.preprocess((v) => v || undefined, z.enum(['anthropic', 'openai']).optional()),
    AI_MODEL: optional,
    AI_API_KEY: optional,
    /** US dollars per feature and per day. */
    AI_DAILY_BUDGET_USD: z.preprocess((v) => v || undefined, z.coerce.number().min(0).default(1)),
    /**
     * Google Maps (ADR 0033): the two keys together turn it on, else our own
     * catalog and map answer. The server key (Places API New, Geocoding API) is
     * secret; the browser key (Maps JavaScript API) is public by nature and must
     * be restricted to our sites in the Google console.
     */
    GOOGLE_MAPS_SERVER_KEY: optional,
    NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY: optional,
    NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID: optional,
    /** US dollars per day; past it, the catalog answers until the next day. */
    GOOGLE_MAPS_DAILY_BUDGET_USD: z.preprocess(
      (v) => v || undefined,
      z.coerce.number().min(0).default(5),
    ),
    /**
     * Places of Tripadvisor through Travel Advisor, a third party on RapidAPI
     * (ADR 0034). Off in production until the founder has the right to use them
     * (docs/questions-for-founder.md). Both the switch and the key are needed.
     */
    TRAVEL_ADVISOR_ENABLED: z.preprocess(
      (v) => v || undefined,
      z.enum(['true', 'false']).default('false'),
    ),
    RAPIDAPI_KEY: optional,
    RAPIDAPI_HOST: z.preprocess(
      (v) => v || undefined,
      z
        .string()
        .regex(/^[a-z0-9.-]+$/i, 'A host name only, without https://.')
        .default('travel-advisor.p.rapidapi.com'),
    ),
    /** Requests a month; past it, the catalog answers. Keep it under the plan's quota. */
    TRAVEL_ADVISOR_MONTHLY_LIMIT: z.preprocess(
      (v) => v || undefined,
      z.coerce.number().int().min(0).default(400),
    ),
    /** Style of the maps (ADR 0031). Defaults to OpenFreeMap. */
    NEXT_PUBLIC_MAP_STYLE_URL: optional.pipe(z.url().optional()),
    /** Public contact of the legal pages (F-08), e.g. support@ the final domain. */
    NEXT_PUBLIC_SUPPORT_EMAIL: optional.pipe(z.email().optional()),
    /** Comma-separated verified emails that become admins on sign-in (ADR 0020). */
    ADMIN_EMAILS: optional,
  })
  .transform((env, ctx) => {
    const cloudinaryKeys = [
      env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
      env.CLOUDINARY_API_SECRET,
    ];
    const keysSet = cloudinaryKeys.filter(Boolean).length;
    const storage = env.STORAGE_PROVIDER ?? (keysSet > 0 ? 'cloudinary' : 'local');
    // Some keys but not all is a typo, not a request for local disk.
    if (storage === 'cloudinary' && keysSet < cloudinaryKeys.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['STORAGE_PROVIDER'],
        message:
          'Cloudinary needs NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
      });
    }
    const email = env.EMAIL_PROVIDER ?? (env.RESEND_API_KEY ? 'resend' : 'mock');
    if (email === 'resend' && !(env.RESEND_API_KEY && env.EMAIL_FROM)) {
      ctx.addIssue({
        code: 'custom',
        path: ['EMAIL_PROVIDER'],
        message: 'Resend needs RESEND_API_KEY and EMAIL_FROM.',
      });
    }
    const ai = [env.AI_PROVIDER, env.AI_MODEL, env.AI_API_KEY].filter(Boolean).length;
    if (ai > 0 && ai < 3) {
      ctx.addIssue({
        code: 'custom',
        path: ['AI_PROVIDER'],
        message: 'The AI needs AI_PROVIDER, AI_MODEL and AI_API_KEY together.',
      });
    }
    // Places of Google may only be drawn on its own map: one key without the other is no use.
    if (Boolean(env.GOOGLE_MAPS_SERVER_KEY) !== Boolean(env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY)) {
      ctx.addIssue({
        code: 'custom',
        path: ['GOOGLE_MAPS_SERVER_KEY'],
        message:
          'Google Maps needs GOOGLE_MAPS_SERVER_KEY and NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY together.',
      });
    }
    if (
      env.GOOGLE_MAPS_SERVER_KEY &&
      env.GOOGLE_MAPS_SERVER_KEY === env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['GOOGLE_MAPS_SERVER_KEY'],
        message: 'The server key must not be the one browsers receive.',
      });
    }
    return {
      ...env,
      EMAIL_PROVIDER: email,
      STORAGE_PROVIDER: storage,
      BETTER_AUTH_URL: env.BETTER_AUTH_URL ?? env.NEXT_PUBLIC_APP_URL,
    };
  });

export type ServerEnv = z.infer<typeof schema>;

/** The simulated gateway is a development tool: a live site must never offer it. */
export function onlinePaymentsEnabled(env: ServerEnv): boolean {
  return env.ONLINE_PAYMENTS_ENABLED === 'true' && env.NODE_ENV !== 'production';
}

let cached: ServerEnv | undefined;

/**
 * Parses and caches the environment on first use, so builds that never touch
 * the database (CI) do not need database secrets.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
  }
  cached = parsed.data;
  return cached;
}

/** Social providers whose credentials are configured (ACC-01). */
export function configuredSocialProviders(env: ServerEnv) {
  const pair = (id?: string, secret?: string) =>
    id && secret ? { clientId: id, clientSecret: secret } : undefined;
  return {
    google: pair(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET),
    facebook: pair(env.FACEBOOK_CLIENT_ID, env.FACEBOOK_CLIENT_SECRET),
    apple: pair(env.APPLE_CLIENT_ID, env.APPLE_CLIENT_SECRET),
  };
}

/** Names of the configured social providers, in display order. */
export function socialProviderList(env: ServerEnv) {
  const social = configuredSocialProviders(env);
  return (['google', 'facebook', 'apple'] as const).filter((provider) => social[provider]);
}
