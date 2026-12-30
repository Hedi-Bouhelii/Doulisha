import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import { and, eq } from 'drizzle-orm';

import type { Actor } from '../permissions';

/**
 * Version of the organizer agreement (`content/legal.ts` in the web app). A
 * new value asks everyone again, at their next publication: change it only
 * when the duties change, not for wording.
 */
export const AGREEMENT_VERSION = '2026-12';

/** Whether this person still has to accept the agreement (F-09). */
export async function needsAgreement(db: Executor, actor: Actor): Promise<boolean> {
  const [accepted] = await db
    .select({ at: schema.organizerAgreements.acceptedAt })
    .from(schema.organizerAgreements)
    .where(
      and(
        eq(schema.organizerAgreements.userId, actor.userId),
        eq(schema.organizerAgreements.version, AGREEMENT_VERSION),
      ),
    );
  return !accepted;
}

export async function acceptAgreement(db: Executor, actor: Actor) {
  await db
    .insert(schema.organizerAgreements)
    .values({ userId: actor.userId, version: AGREEMENT_VERSION })
    .onConflictDoNothing();
}
