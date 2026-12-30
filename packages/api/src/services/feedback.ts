import type { Executor } from '@doulisha/db';
import { schema } from '@doulisha/db';
import type { FeedbackInput } from '@doulisha/validators';
import { and, asc, count, desc, eq, gt } from 'drizzle-orm';

import { AppError } from '../errors';
import type { Actor } from '../permissions';

const DAY = 86_400_000;
export const FEEDBACK_PER_DAY = 10;
const FEEDBACK_LIST = 200;

/** F-10, ORG-03: keeps a problem or a suggestion for the team, 10 a day at most. */
export async function sendFeedback(
  db: Executor,
  actor: Actor,
  input: FeedbackInput,
  now = new Date(),
) {
  const f = schema.feedback;
  const [today] = await db
    .select({ n: count() })
    .from(f)
    .where(and(eq(f.authorId, actor.userId), gt(f.createdAt, new Date(now.getTime() - DAY))));
  if ((today?.n ?? 0) >= FEEDBACK_PER_DAY) {
    throw new AppError('TOO_MANY_REQUESTS', 'errors.tooManyFeedback');
  }
  const [row] = await db
    .insert(f)
    .values({
      authorId: actor.userId,
      kind: input.kind,
      message: input.message,
      page: input.page?.split(/[?#]/)[0] || null,
      createdAt: now,
    })
    .returning({ id: f.id });
  return { id: row!.id };
}

/** Admins: open messages first, then the newest. */
export async function listFeedback(db: Executor) {
  const f = schema.feedback;
  const u = schema.users;
  return db
    .select({
      id: f.id,
      kind: f.kind,
      message: f.message,
      page: f.page,
      status: f.status,
      createdAt: f.createdAt,
      author: { name: u.name, email: u.email, phone: u.phoneNumber },
    })
    .from(f)
    .innerJoin(u, eq(u.id, f.authorId))
    .orderBy(asc(f.status), desc(f.createdAt))
    .limit(FEEDBACK_LIST);
}

/** Admins: marks a message as handled, or opens it again. */
export async function setFeedbackDone(
  db: Executor,
  actor: Actor,
  input: { id: string; done: boolean },
  now = new Date(),
) {
  const f = schema.feedback;
  const [row] = await db
    .update(f)
    .set({
      status: input.done ? 'done' : 'open',
      handledBy: input.done ? actor.userId : null,
      handledAt: input.done ? now : null,
    })
    .where(eq(f.id, input.id))
    .returning({ id: f.id, status: f.status });
  if (!row) throw new AppError('NOT_FOUND', 'errors.notFound');
  return row;
}
