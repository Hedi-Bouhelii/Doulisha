import { index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { id } from './columns';

/** AI-01: one row per call to a model, for the daily limit and the costs. Never the text or the person. */
export const aiCalls = pgTable(
  'ai_calls',
  {
    id: id(),
    /** `sentence`, `caption_hook`, `whatsapp_question`… */
    task: text().notNull(),
    model: text().notNull(),
    inputTokens: integer().notNull(),
    outputTokens: integer().notNull(),
    /** Millionths of a US dollar. */
    costMicros: integer().notNull(),
    durationMs: integer().notNull(),
    /** ok, invalid, declined, timeout or error. */
    outcome: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.task, t.createdAt)],
);
