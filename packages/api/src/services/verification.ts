import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { and, desc, eq, isNotNull, isNull, or, sql } from 'drizzle-orm';

import type { ServiceDeps } from '../deps';
import { AppError } from '../errors';
import type { Actor } from '../permissions';
import { loadOwnProfile } from './organizers';

const v = schema.verifications;
const o = schema.organizerProfiles;

/** The organizer asks for the badge. Asking twice keeps one open request. */
export async function requestVerification(db: Executor, actor: Actor, profileId: string) {
  const profile = await loadOwnProfile(db, actor, profileId);
  if (profile.verifiedAt) throw new AppError('BAD_REQUEST', 'errors.alreadyVerified');
  await db.insert(v).values({ organizerProfileId: profile.id }).onConflictDoNothing();
}

/** Admins: requests to answer, the oldest first, then verified organizers. */
export async function listVerifications(db: Executor) {
  const rows = await db
    .select({
      profileId: o.id,
      name: o.name,
      slug: o.slug,
      legalStatus: o.legalStatus,
      contactPhone: o.contactPhone,
      contactEmail: o.contactEmail,
      socialLinks: o.socialLinks,
      verifiedAt: o.verifiedAt,
      requestedAt: v.createdAt,
      owner: { name: schema.users.name, phone: schema.users.phoneNumber },
      events: sql<number>`(select count(*)::int from ${schema.events} where ${schema.events.organizerProfileId} = ${o.id} and ${schema.events.publishedAt} is not null)`,
    })
    .from(o)
    .innerJoin(schema.users, eq(schema.users.id, o.ownerUserId))
    .leftJoin(v, and(eq(v.organizerProfileId, o.id), eq(v.status, 'pending')))
    .where(and(isNull(o.deletedAt), or(isNotNull(v.id), isNotNull(o.verifiedAt))))
    .orderBy(sql`${v.createdAt} asc nulls last`, desc(o.verifiedAt))
    .limit(300);
  return {
    requests: rows.filter((row) => row.requestedAt !== null),
    verified: rows.filter((row) => row.requestedAt === null),
  };
}

/**
 * Admins: gives or takes the badge. The organizer reads the reason of a
 * refusal, so it is required. Every decision keeps its author and date.
 */
export async function setVerified(
  deps: Pick<ServiceDeps, 'transaction'>,
  actor: Actor,
  input: { profileId: string; verified: boolean; reason?: string | null },
  now = new Date(),
) {
  const reason = input.reason?.trim() || null;
  if (!input.verified && !reason) throw new AppError('BAD_REQUEST', 'errors.reasonRequired');
  await deps.transaction(async (tx) => {
    const [profile] = await tx
      .update(o)
      .set({ verifiedAt: input.verified ? now : null })
      .where(and(eq(o.id, input.profileId), isNull(o.deletedAt)))
      .returning({ id: o.id });
    if (!profile) throw new AppError('NOT_FOUND', 'errors.notFound');
    const decision = {
      status: input.verified ? ('approved' as const) : ('rejected' as const),
      reviewedBy: actor.userId,
      reviewedAt: now,
      notes: reason,
    };
    const answered = await tx
      .update(v)
      .set(decision)
      .where(and(eq(v.organizerProfileId, profile.id), eq(v.status, 'pending')))
      .returning({ id: v.id });
    if (answered.length === 0) {
      await tx.insert(v).values({ organizerProfileId: profile.id, ...decision });
    }
  });
}
