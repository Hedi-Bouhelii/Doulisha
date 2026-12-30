import { z } from 'zod';

import type { AiModel } from './types';

/** Dollars per million tokens, input then output (2026-12). */
const PRICES: Record<string, readonly [number, number] | undefined> = {
  'claude-opus-5-6': [4, 20],
  'claude-opus-5-5': [4, 20],
  'claude-sonnet-5-6': [2, 10],
  'claude-sonnet-5-5': [2, 10],
  'claude-haiku-5-5': [0.1, 0.5],
};
/** A model we have no price for counts as an expensive one, so the daily limit still holds. */
const UNKNOWN_PRICE = [10, 50] as const;

/** Cost in millionths of a dollar: a price per million tokens is exactly that per token. */
export function costMicros(model: string, inputTokens: number, outputTokens: number): number {
  const [input, output] = PRICES[model] ?? UNKNOWN_PRICE;
  return Math.ceil(inputTokens * input + outputTokens * output);
}

export type AiOutcome = 'ok' | 'invalid' | 'declined' | 'timeout' | 'error';

/** What is kept of a call. Never the text. */
export interface AiCall {
  task: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costMicros: number;
  durationMs: number;
  outcome: AiOutcome;
}

export interface AiLedger {
  /** Spent today on this task, in millionths of a dollar. */
  spentToday(task: string): Promise<number>;
  record(call: AiCall): Promise<void>;
}

export interface AiOptions {
  model: AiModel;
  /** Limit per task and per day. */
  dailyBudgetUsd: number;
}

export interface AiTask<T extends z.ZodType> {
  task: string;
  system: string;
  input: string;
  schema: T;
  maxTokens?: number;
  timeoutMs: number;
}

/** Rough and generous, for a call whose real count never arrived. */
const guessTokens = (text: string) => Math.ceil(text.length / 2);

function answerOf<T extends z.ZodType>(schema: T, text: string): z.output<T> | null {
  try {
    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * AI-01: asks the model for a value that follows `schema`, or gives null: no
 * budget left, too slow, declined, or an answer that does not fit. It never
 * throws, so every caller has its own way of doing without.
 */
export async function complete<T extends z.ZodType>(
  { model, dailyBudgetUsd }: AiOptions,
  ledger: AiLedger,
  { task, system, input, schema, maxTokens = 2000, timeoutMs }: AiTask<T>,
): Promise<z.output<T> | null> {
  const started = Date.now();
  let used = { inputTokens: 0, outputTokens: 0 };
  let outcome: AiOutcome = 'error';
  let answer: z.output<T> | null = null;
  try {
    if ((await ledger.spentToday(task)) >= dailyBudgetUsd * 1_000_000) return null;
    const { $schema: _version, ...jsonSchema } = z.toJSONSchema(schema);
    const signal = AbortSignal.timeout(timeoutMs);
    try {
      const reply = await model.ask({ system, input, schema: jsonSchema, maxTokens, signal });
      used = { inputTokens: reply.inputTokens, outputTokens: reply.outputTokens };
      if (reply.text === null) {
        outcome = 'declined';
      } else {
        answer = answerOf(schema, reply.text);
        outcome = answer === null ? 'invalid' : 'ok';
      }
    } catch (error) {
      if (signal.aborted) {
        outcome = 'timeout';
        // It may still be charged: count the most it can cost.
        used = { inputTokens: guessTokens(system + input), outputTokens: maxTokens };
      } else {
        console.warn(`AI task ${task}: ${error instanceof Error ? error.message : 'failed'}`);
      }
    }
    await ledger.record({
      task,
      model: model.name,
      ...used,
      costMicros: costMicros(model.name, used.inputTokens, used.outputTokens),
      durationMs: Date.now() - started,
      outcome,
    });
    return answer;
  } catch {
    // Without its log the budget cannot be kept: do without the answer too.
    console.warn(`AI task ${task}: the log is unavailable`);
    return null;
  }
}
