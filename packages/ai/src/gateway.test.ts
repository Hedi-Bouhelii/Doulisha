import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { complete, costMicros, type AiCall, type AiLedger } from './gateway';
import { anthropicModel, openAiModel } from './providers';
import type { AiModel } from './types';

const schema = z.object({ town: z.string().nullable() });
const task = { task: 'test', system: 'Read the town.', input: 'à Sfax', schema, timeoutMs: 1000 };

function ledger(spent = 0) {
  const calls: AiCall[] = [];
  const book: AiLedger = {
    spentToday: async () => spent,
    record: async (call) => void calls.push(call),
  };
  return { calls, book };
}
const answers = (text: string | null): AiModel => ({
  name: 'claude-opus-5-6',
  ask: async () => ({ text, inputTokens: 100, outputTokens: 10 }),
});
const jsonFetch = (status: number, body: unknown) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));
const sent = (request: ReturnType<typeof jsonFetch>) => {
  const [url, init] = request.mock.calls[0]!;
  return { url, headers: init!.headers, body: JSON.parse(init!.body as string) as unknown };
};

afterEach(() => vi.restoreAllMocks());

describe('complete (AI-01)', () => {
  it('gives the validated value and records the cost, not the text', async () => {
    const { calls, book } = ledger();
    expect(
      await complete({ model: answers('{"town":"Sfax"}'), dailyBudgetUsd: 1 }, book, task),
    ).toEqual({ town: 'Sfax' });
    expect(calls).toMatchObject([
      { task: 'test', model: 'claude-opus-5-6', inputTokens: 100, costMicros: 600, outcome: 'ok' },
    ]);
    expect(JSON.stringify(calls)).not.toContain('Sfax');
  });

  it.each([
    ['not JSON', 'invalid'],
    ['{"town":3}', 'invalid'],
    [null, 'declined'],
  ])('gives null for %s', async (text, outcome) => {
    const { calls, book } = ledger();
    expect(await complete({ model: answers(text), dailyBudgetUsd: 1 }, book, task)).toBeNull();
    expect(calls[0]?.outcome).toBe(outcome);
  });

  it('asks nothing once the budget of the day is spent', async () => {
    const model = answers('{"town":null}');
    const ask = vi.spyOn(model, 'ask');
    const { calls, book } = ledger(1_000_000);
    expect(await complete({ model, dailyBudgetUsd: 1 }, book, task)).toBeNull();
    expect(ask).not.toHaveBeenCalled();
    expect(calls).toEqual([]);
  });

  it('gives up on a slow model, and counts what it may have cost', async () => {
    const slow: AiModel = {
      name: 'slow',
      ask: ({ signal }) =>
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error()))),
    };
    const { calls, book } = ledger();
    const answer = await complete({ model: slow, dailyBudgetUsd: 1 }, book, {
      ...task,
      timeoutMs: 20,
    });
    expect(answer).toBeNull();
    expect(calls[0]).toMatchObject({ outcome: 'timeout', outputTokens: 2000 });
  });

  it('gives null when the provider or the log fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    const model = anthropicModel({ apiKey: 'k', model: 'm', fetch: jsonFetch(401, {}) });
    const { calls, book } = ledger();
    expect(await complete({ model, dailyBudgetUsd: 1 }, book, task)).toBeNull();
    expect(calls[0]).toMatchObject({ outcome: 'error', costMicros: 0 });
    book.spentToday = () => Promise.reject(new Error('down'));
    expect(await complete({ model, dailyBudgetUsd: 1 }, book, task)).toBeNull();
    expect(warn.mock.calls.flat().join(' ')).not.toContain('Sfax');
  });

  it('counts a model without a known price as an expensive one', () => {
    expect(costMicros('claude-haiku-5-5', 1000, 100)).toBe(150);
    expect(costMicros('something-new', 1000, 100)).toBe(15_000);
  });
});

describe('providers', () => {
  const request = {
    system: 's',
    input: 'i',
    schema: { type: 'object' },
    maxTokens: 50,
    signal: AbortSignal.timeout(1000),
  };

  it('asks Claude for structured output', async () => {
    const reply = (stop_reason: string) => ({
      stop_reason,
      content: [
        { type: 'thinking', thinking: '' },
        { type: 'text', text: '{"a":1}' },
      ],
      usage: { input_tokens: 5, output_tokens: 6 },
    });
    const ok = jsonFetch(200, reply('end_turn'));
    const model = anthropicModel({ apiKey: 'key', model: 'claude-opus-5-6', fetch: ok });
    expect(await model.ask(request)).toEqual({ text: '{"a":1}', inputTokens: 5, outputTokens: 6 });
    expect(sent(ok)).toMatchObject({
      url: 'https://api.anthropic.com/v1/messages',
      headers: { 'x-api-key': 'key' },
      body: {
        model: 'claude-opus-5-6',
        max_tokens: 50,
        system: 's',
        output_config: { format: { type: 'json_schema', schema: { type: 'object' } } },
      },
    });
    for (const reason of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
      const other = jsonFetch(200, reply(reason));
      const answer = await anthropicModel({ apiKey: 'k', model: 'm', fetch: other }).ask(request);
      expect(answer.text).toBeNull();
    }
  });

  it('asks OpenAI for structured output, and to keep nothing', async () => {
    const reply = (status: string, part: object) => ({
      status,
      output: [{ type: 'reasoning' }, { type: 'message', content: [part] }],
      usage: { input_tokens: 5, output_tokens: 6 },
    });
    const ok = jsonFetch(200, reply('completed', { type: 'output_text', text: '{}' }));
    expect(await openAiModel({ apiKey: 'key', model: 'm', fetch: ok }).ask(request)).toEqual({
      text: '{}',
      inputTokens: 5,
      outputTokens: 6,
    });
    expect(sent(ok)).toMatchObject({
      url: 'https://api.openai.com/v1/responses',
      headers: { authorization: 'Bearer key' },
      body: { store: false, max_output_tokens: 50, text: { format: { strict: true } } },
    });
    const refused = jsonFetch(200, reply('completed', { type: 'refusal', refusal: 'no' }));
    expect(
      (await openAiModel({ apiKey: 'k', model: 'm', fetch: refused }).ask(request)).text,
    ).toBeNull();
  });
});
