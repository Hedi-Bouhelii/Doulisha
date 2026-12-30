/**
 * Integration test on a real database: what the AI answers is checked before
 * it is used (R3), its cost is counted, and the daily limit holds (AI-01).
 *
 * With AI_PROVIDER, AI_MODEL and AI_API_KEY set, it also reads the 30
 * sentences of R2 with the real model. That spends money, a few cents at most.
 */
import { createModel, type AiOptions, type AiProvider } from '@doulisha/ai';
import { createHttpDb, schema } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { NOW, SENTENCES } from '@doulisha/templates/sentence-examples';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { Actor } from '../permissions';
import { aiLedger, captionHook, isGroundedHook, readSentence } from '../services/ai';

loadRootEnv();
if (process.env.NEON_BRANCH === 'production') {
  throw new Error('Integration tests must not run against the production branch');
}
const db = createHttpDb(requireEnv('DATABASE_URL'));

const run = `it-ai-${Date.now()}`;
/** A model that gives the same answer to everything, and remembers what it was asked. */
function fake(answer: unknown) {
  const asked: string[] = [];
  const ai: AiOptions = {
    dailyBudgetUsd: 1000,
    model: {
      name: run,
      ask: async ({ system, input }) => {
        asked.push(`${system}\n${input}`);
        return { text: JSON.stringify(answer), inputTokens: 100, outputTokens: 20 };
      },
    },
  };
  return { ai, asked };
}
const nothing = {
  intent: null,
  activity: null,
  when: null,
  who: null,
  level: null,
  budget: null,
  area: null,
};

let organizer: Actor;
let stranger: Actor;
let eventId = '';

beforeAll(async () => {
  const users = await db
    .insert(schema.users)
    .values(['a', 'b'].map((who) => ({ name: who, email: `${run}-${who}@phone.doulisha.invalid` })))
    .returning();
  const [first, second] = users.map((user): Actor => ({
    userId: user.id,
    roles: [],
    isAnonymous: false,
  }));
  organizer = first!;
  stranger = second!;
  const [template] = await db.select().from(schema.templates).limit(1);
  const [event] = await db
    .insert(schema.events)
    .values({
      creatorId: organizer.userId,
      templateId: template!.id,
      categoryId: template!.categoryId,
      model: template!.model,
      slug: run,
      title: 'Rando au coucher du soleil',
      description: 'Une boucle de 8 km dans la forêt.',
      address: 'Adresse secrète',
      startsAt: new Date(Date.now() + 7 * 86_400_000),
    })
    .returning();
  eventId = event!.id;
});

afterAll(async () => {
  await db.delete(schema.aiCalls).where(eq(schema.aiCalls.model, run));
  await db.delete(schema.events).where(eq(schema.events.id, eventId));
  for (const actor of [organizer, stranger]) {
    await db.delete(schema.users).where(eq(schema.users.id, actor.userId));
  }
});

describe('a sentence read by the AI (REC-02, R3)', () => {
  it('keeps the answers the Planner knows, and counts the call', async () => {
    const { ai, asked } = fake({ ...nothing, intent: 'nature', area: 'Aïn Draham', who: 'couple' });
    const answers = await readSentence(db, ai, 'loin du bruit, tous les deux', NOW);
    expect(answers).toMatchObject({ intent: 'nature', area: 'Aïn Draham', who: 'couple' });
    expect(asked[0]).toContain('Wednesday 2026-12-30');
    const calls = await db.select().from(schema.aiCalls).where(eq(schema.aiCalls.model, run));
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ task: 'sentence', outcome: 'ok', costMicros: 2000 });
  });

  it('drops an invented town, a past day and an unknown value', async () => {
    const invented = fake({ ...nothing, intent: 'food', area: 'Atlantis', when: '2020-01-01' });
    expect(await readSentence(db, invented.ai, 'x y', NOW)).toEqual({
      intent: 'food',
      refine: [],
      skipped: [],
    });
    const unknown = fake({ ...nothing, intent: 'skydiving' });
    expect(await readSentence(db, unknown.ai, 'x y', NOW)).toBeNull();
    expect(await readSentence(db, fake(nothing).ai, 'x y', NOW)).toBeNull();
  });

  it('does without the AI when there is no key or no budget left', async () => {
    expect(await readSentence(db, undefined, 'x y', NOW)).toBeNull();
    const { ai, asked } = fake({ ...nothing, intent: 'food' });
    expect(await readSentence(db, { ...ai, dailyBudgetUsd: 0 }, 'x y', NOW)).toBeNull();
    expect(asked).toEqual([]);
    expect(await aiLedger(db).spentToday('sentence')).toBeGreaterThan(0);
  });
});

describe('the opening line of a caption (STU-02)', () => {
  it('is for the event’s own organizer, and never sends the address', async () => {
    const { ai, asked } = fake({ hook: 'Huit kilomètres de forêt, et le soleil pour finir.' });
    const input = { eventId, locale: 'fr' as const };
    expect(await captionHook(db, ai, organizer, input)).toBe(
      'Huit kilomètres de forêt, et le soleil pour finir.',
    );
    expect(asked[0]).not.toContain('secrète');
    await expect(captionHook(db, ai, stranger, input)).rejects.toThrow();
    expect(asked).toHaveLength(1);
    expect(await captionHook(db, undefined, organizer, input)).toBeNull();
  });

  it('is refused when it adds a number, a price or a link', () => {
    const source = 'Rando de 8 km';
    expect(isGroundedHook('8 km pour respirer 🌿', source)).toBe(true);
    expect(isGroundedHook('٨ كم في الطبيعة', source)).toBe(true);
    for (const hook of [
      '',
      '12 km pour respirer',
      'Seulement 8 dinars',
      'C’est gratuit !',
      'خرجة مجانية',
      'Venez #rando',
      'https://example.com',
      'a'.repeat(300),
    ]) {
      expect(isGroundedHook(hook, source), hook).toBe(false);
    }
  });
});

const { AI_PROVIDER, AI_MODEL, AI_API_KEY } = process.env;
describe.skipIf(!AI_PROVIDER || !AI_MODEL || !AI_API_KEY)('with the real model (R2)', () => {
  it.each(SENTENCES)('%s', async (sentence, expected) => {
    const ai: AiOptions = {
      model: createModel(AI_PROVIDER as AiProvider, { model: AI_MODEL!, apiKey: AI_API_KEY! }),
      dailyBudgetUsd: 1,
    };
    const { refine: _refine, ...rest } = expected;
    // The AI may understand more than the word lists; it must not contradict them.
    if (Object.keys(rest).length > 0) {
      expect(await readSentence(db, ai, sentence, NOW)).toMatchObject(rest);
    }
  });
});
