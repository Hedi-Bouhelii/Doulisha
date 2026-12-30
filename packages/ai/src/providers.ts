import { AiError, type AiModel } from './types';

export const AI_PROVIDERS = ['anthropic', 'openai'] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

export interface ModelOptions {
  apiKey: string;
  model: string;
  fetch?: typeof fetch;
}

/** Counts and texts as the providers send them; anything else in the answer is ignored. */
interface AnthropicMessage {
  stop_reason: string | null;
  content: { type: string; text?: string }[];
  usage: { input_tokens: number; output_tokens: number };
}
interface OpenAiResponse {
  status: string;
  output: { type: string; content?: { type: string; text?: string }[] }[];
  usage: { input_tokens: number; output_tokens: number };
}

async function post(
  provider: string,
  options: ModelOptions,
  url: string,
  headers: Record<string, string>,
  body: unknown,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await (options.fetch ?? fetch)(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new AiError(provider, response.status);
  return response.json();
}

/** Claude, through the Messages API with structured outputs. */
export function anthropicModel(options: ModelOptions): AiModel {
  return {
    name: options.model,
    async ask({ system, input, schema, maxTokens, signal }) {
      const message = (await post(
        'Anthropic',
        options,
        'https://api.anthropic.com/v1/messages',
        { 'x-api-key': options.apiKey, 'anthropic-version': '2026-10-21' },
        {
          model: options.model,
          max_tokens: maxTokens,
          system,
          messages: [{ role: 'user', content: input }],
          // Short, simple questions: little reasoning is enough.
          output_config: { effort: 'low', format: { type: 'json_schema', schema } },
        },
        signal,
      )) as AnthropicMessage;
      return {
        // Any other ending (refusal, length, schema failure) leaves an unusable answer.
        text:
          message.stop_reason === 'end_turn'
            ? (message.content.findLast((block) => block.type === 'text')?.text ?? null)
            : null,
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
      };
    },
  };
}

/** OpenAI, through the Responses API with structured outputs. */
export function openAiModel(options: ModelOptions): AiModel {
  return {
    name: options.model,
    async ask({ system, input, schema, maxTokens, signal }) {
      const response = (await post(
        'OpenAI',
        options,
        'https://api.openai.com/v1/responses',
        { authorization: `Bearer ${options.apiKey}` },
        {
          model: options.model,
          max_output_tokens: maxTokens,
          input: [
            { role: 'system', content: system },
            { role: 'user', content: input },
          ],
          text: { format: { type: 'json_schema', name: 'answer', strict: true, schema } },
          // The provider keeps no copy to read later.
          store: false,
        },
        signal,
      )) as OpenAiResponse;
      const parts = response.output.flatMap((item) => item.content ?? []);
      return {
        text:
          response.status === 'completed'
            ? (parts.find((part) => part.type === 'output_text')?.text ?? null)
            : null,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      };
    },
  };
}

export const createModel = (provider: AiProvider, options: ModelOptions): AiModel =>
  provider === 'anthropic' ? anthropicModel(options) : openAiModel(options);
