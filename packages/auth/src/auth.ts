import type { HttpDb } from '@doulisha/db';
import { expo } from '@better-auth/expo';
import { schema } from '@doulisha/db';
import type { EmailSender, SmsSender } from '@doulisha/notifications';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { anonymous, emailOTP, phoneNumber } from 'better-auth/plugins';
import { and, eq, inArray } from 'drizzle-orm';

import { grantRole } from './roles';

/** Placeholder address for phone-only accounts; `.invalid` can never receive mail. */
export const phoneEmailDomain = 'phone.doulisha.invalid';
export const guestEmailDomain = 'guest.doulisha.invalid';
/** Facebook accounts without an email (signed up with a phone number on Facebook). */
export const facebookEmailDomain = 'facebook.doulisha.invalid';

const E164 = /^\+[1-9]\d{7,14}$/;

export interface OAuthCredentials {
  clientId: string;
  clientSecret: string;
}

export interface CreateAuthOptions {
  db: HttpDb;
  secret: string;
  baseURL: string;
  sms: SmsSender;
  email: EmailSender;
  /** Each social provider is enabled only when its credentials are set. */
  social?: { google?: OAuthCredentials; facebook?: OAuthCredentials; apple?: OAuthCredentials };
  /** Rate limits on auth endpoints; on in production, off for local runs and E2E tests. */
  rateLimit?: boolean;
  /**
   * Verified emails that become admins when they sign in (ADR 0020), so the
   * production database gets its first admin without editing it by hand.
   */
  adminEmails?: string[];
  /**
   * Origins allowed besides the site itself: the mobile app's `doulisha://`
   * scheme, and Expo development URLs outside production.
   */
  trustedOrigins?: string[];
}

/** The mobile app's deep-link scheme (ADR 0006, OPEN_QUESTIONS Q2). */
export const MOBILE_APP_ORIGIN = 'doulisha://';

/** Origins Expo development builds use; never trusted in production. */
export const EXPO_DEV_ORIGINS = ['exp://', 'exp://**'];

/** Password length rules, shared with the sign-up form. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/**
 * Better Auth for Doulisha (ADR 0003, ADR 0010, ADR 0016).
 * ACC-01: sign-up by phone or email code, then a password for next time;
 * sign-in by password or by code; Google, Facebook, Apple (ADR 0019); guest sessions
 * for booking and RSVP without an account.
 */
export function createAuth({
  db,
  secret,
  baseURL,
  sms,
  email,
  social = {},
  rateLimit = true,
  adminEmails = [],
  trustedOrigins = [MOBILE_APP_ORIGIN],
}: CreateAuthOptions) {
  const admins = new Set(adminEmails.map((e) => e.trim().toLowerCase()).filter(Boolean));
  return betterAuth({
    appName: 'Doulisha',
    secret,
    baseURL,
    trustedOrigins,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.authTokens,
      },
    }),
    advanced: {
      cookiePrefix: 'doulisha',
      // Postgres generates UUID v7 ids (ADR 0007).
      database: { generateId: false },
    },
    // Passwords (ADR 0016). Accounts are created only after a verified phone
    // or email code, so direct email+password sign-up stays off.
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    socialProviders: {
      ...(social.google && { google: social.google }),
      ...(social.facebook && {
        facebook: {
          ...social.facebook,
          // Facebook sends no email for accounts made with a phone number.
          mapProfileToUser: (profile) =>
            profile.email
              ? {}
              : { email: `${'id' in profile ? profile.id : profile.sub}@${facebookEmailDomain}` },
        },
      }),
      ...(social.apple && { apple: social.apple }),
    },
    account: {
      // Social accounts are linked only on purpose, from "Connected accounts"
      // while signed in (ADR 0019): never implicitly because an email matches,
      // since Facebook does not say whether an email was verified. Trusting
      // the providers lets that explicit link through, with any email.
      accountLinking: {
        enabled: true,
        disableImplicitLinking: true,
        trustedProviders: ['google', 'facebook', 'apple'],
        allowDifferentEmails: true,
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    // Rate limiting on auth (BUILD_PROMPT section 7). In-memory for now; a
    // shared store is needed once several server instances run (Phase 6).
    rateLimit: {
      enabled: rateLimit,
      window: 60,
      max: 100,
      customRules: {
        '/phone-number/send-otp': { window: 60, max: 3 },
        '/phone-number/verify': { window: 60, max: 10 },
        '/phone-number/request-password-reset': { window: 60, max: 3 },
        '/phone-number/reset-password': { window: 60, max: 10 },
        '/email-otp/send-verification-otp': { window: 60, max: 3 },
        '/sign-in/email-otp': { window: 60, max: 10 },
        '/email-otp/reset-password': { window: 60, max: 10 },
        '/sign-in/phone-number': { window: 60, max: 10 },
        '/sign-in/email': { window: 60, max: 10 },
        '/sign-in/anonymous': { window: 60, max: 10 },
      },
    },
    databaseHooks: {
      user: {
        create: {
          // ACC-02: every account gets a profile row with default privacy settings.
          after: async (user) => {
            await db.insert(schema.profiles).values({ userId: user.id }).onConflictDoNothing();
          },
        },
      },
      session: {
        create: {
          // ADR 0020: listed, verified emails get the admin role on sign-in.
          after: async (session) => {
            if (admins.size === 0) return;
            const [user] = await db
              .select({ email: schema.users.email, verified: schema.users.emailVerified })
              .from(schema.users)
              .where(eq(schema.users.id, session.userId));
            if (user?.verified && admins.has(user.email.toLowerCase())) {
              await grantRole(db, session.userId, 'admin');
            }
          },
        },
      },
    },
    plugins: [
      phoneNumber({
        phoneNumberValidator: (value) => E164.test(value),
        sendOTP: async ({ phoneNumber: to, code }) => {
          await sms.send({ to, body: `Doulisha: ${code}` });
        },
        sendPasswordResetOTP: async ({ phoneNumber: to, code }) => {
          await sms.send({ to, body: `Doulisha: ${code}` });
        },
        signUpOnVerification: {
          getTempEmail: (value) => `${value.replace('+', '')}@${phoneEmailDomain}`,
          getTempName: (value) => value,
        },
      }),
      // Email codes, like phone codes: sign-up, sign-in without password, reset.
      emailOTP({
        otpLength: 6,
        expiresIn: 10 * 60,
        sendVerificationOTP: async ({ email: to, otp }) => {
          await email.send({
            to,
            subject: `Doulisha: ${otp}`,
            text: [`Doulisha: ${otp}`, 'Votre code / Your code / رمزك (10 minutes).'].join('\n\n'),
          });
        },
      }),
      anonymous({
        emailDomainName: guestEmailDomain,
        // A guest who booked or RSVPed and then creates an account keeps their
        // bookings, tickets and RSVPs. Runs before the guest user is deleted,
        // which orders (ON DELETE RESTRICT) would otherwise block.
        onLinkAccount: async ({ anonymousUser, newUser }) => {
          const guestId = anonymousUser.user.id;
          const memberId = newUser.user.id;
          await db
            .update(schema.orders)
            .set({ buyerId: memberId })
            .where(eq(schema.orders.buyerId, guestId));
          await db
            .update(schema.attendees)
            .set({ userId: memberId })
            .where(eq(schema.attendees.userId, guestId));
          // What they agreed to as a guest, and what they were already sent.
          const contacts = await db
            .select()
            .from(schema.organizerContacts)
            .where(eq(schema.organizerContacts.userId, guestId));
          if (contacts.length > 0) {
            await db
              .insert(schema.organizerContacts)
              .values(contacts.map((row) => ({ ...row, userId: memberId })))
              .onConflictDoNothing();
          }
          const invites = await db
            .select()
            .from(schema.tripInvites)
            .where(eq(schema.tripInvites.userId, guestId));
          if (invites.length > 0) {
            await db
              .insert(schema.tripInvites)
              .values(invites.map((row) => ({ ...row, userId: memberId })))
              .onConflictDoNothing();
          }
          const existing = await db
            .select({ eventId: schema.rsvps.eventId })
            .from(schema.rsvps)
            .where(eq(schema.rsvps.userId, memberId));
          const taken = existing.map((r) => r.eventId);
          if (taken.length > 0) {
            await db
              .delete(schema.rsvps)
              .where(and(eq(schema.rsvps.userId, guestId), inArray(schema.rsvps.eventId, taken)));
          }
          await db
            .update(schema.rsvps)
            .set({ userId: memberId })
            .where(eq(schema.rsvps.userId, guestId));
        },
      }),
      // Mobile app (ADR 0023): sessions for the Expo client and deep-link
      // redirects after Google or Facebook sign-in.
      expo(),
      // Must stay last: lets server actions set auth cookies in Next.js.
      nextCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSession = Auth['$Infer']['Session'];
export type AuthUser = AuthSession['user'];
