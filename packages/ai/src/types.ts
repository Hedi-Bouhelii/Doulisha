/** One question to a model. The answer must follow `schema`. */
export interface AiRequest {
  system: string;
  input: string;
  /** JSON Schema: every field required, no other field, no length or range (providers refuse them). */
  schema: Record<string, unknown>;
  /** Upper limit of the answer, the model's own reasoning included. */
  maxTokens: number;
  signal: AbortSignal;
}

export interface AiReply {
  /** The answer as written; null when the model declined or was cut short. */
  text: string | null;
  inputTokens: number;
  outputTokens: number;
}

/** A provider's model. Throws `AiError` when the provider refuses the request. */
export interface AiModel {
  /** Name given by AI_MODEL, for the log and the price. */
  name: string;
  ask(request: AiRequest): Promise<AiReply>;
}

/** Never carries the text sent or received. */
export class AiError extends Error {
  constructor(provider: string, status: number) {
    super(`${provider} refused the request (HTTP ${status})`);
    this.name = 'AiError';
  }
}
