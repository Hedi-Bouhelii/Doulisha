# 0032: AI gateway over plain HTTP

- Status: accepted (provider and model stay the founder's choice, decision D3)
- Date: 2026-12-30

## Context

Decision D3 asks for a gateway that does not depend on a provider, is set by `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY`, returns structured answers, and lets every feature work without a key.

## Decision

- **`packages/ai`** holds two small adapters, Anthropic (Messages API) and OpenAI (Responses API), behind one interface. Each is a single HTTP request, like our e-mail and WhatsApp adapters, so no provider library is installed. A third provider is one more function.
- **`complete`** asks for a value that follows a Zod schema and returns that value or `null`. It never throws: no key, no budget, a slow or refused request and an answer that does not fit all look the same to the feature, which then uses its own way.
- **Grounding is checked in code, not only asked for.** The Planner keeps only answers it knows, towns of our list and days to come. An opening line with a number, a price or a link of its own is thrown away.
- **Costs:** table `ai_calls` keeps the task, model, tokens, cost and outcome of each call, never the text or the person. Each task stops for the day at `AI_DAILY_BUDGET_USD` (1 by default). A timeout counts as the most it could cost, and a model without a known price as an expensive one.
- **The AI is asked last.** A sentence is read by our word lists first, in the browser; only one that does not say what to do is sent.

## Consequences

- Prices are written in `gateway.ts` and must be updated when a provider changes them.
- Requests made at the same moment can pass the daily limit by a few calls. Set a spending limit at the provider too.
- The privacy page names both providers and what they receive.
