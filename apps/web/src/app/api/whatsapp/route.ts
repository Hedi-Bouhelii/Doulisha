import { answerWhatsApp } from '@doulisha/api';
import { isFromMeta, readInboundWhatsApp } from '@doulisha/notifications';
import { after } from 'next/server';

import { getServerEnv } from '@/env';
import { getDb } from '@/server/db';
import { getServiceDeps } from '@/server/deps';
import { whatsappWebhook } from '@/server/whatsapp';

/** An answer may ask the model which question it was. */
export const maxDuration = 60;

const notFound = () => new Response('Not found', { status: 404 });

/** Meta checks the address once, when the founder enters it with the verify token. */
export function GET(request: Request) {
  const webhook = whatsappWebhook(getServerEnv());
  const query = new URL(request.url).searchParams;
  if (
    !webhook ||
    query.get('hub.mode') !== 'subscribe' ||
    query.get('hub.verify_token') !== webhook.verifyToken
  ) {
    return notFound();
  }
  return new Response(query.get('hub.challenge') ?? '');
}

/**
 * WAP-01: messages people write to Doulisha's number. Meta wants an answer at
 * once and calls again otherwise, so the work happens after it.
 */
export async function POST(request: Request) {
  const webhook = whatsappWebhook(getServerEnv());
  if (!webhook) return notFound();
  const body = Buffer.from(await request.arrayBuffer());
  if (!isFromMeta(body, request.headers.get('x-hub-signature-256'), webhook.appSecret)) {
    return new Response('Unauthorized', { status: 401 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(body.toString('utf8'));
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  const messages = readInboundWhatsApp(payload, webhook.phoneNumberId);
  if (messages.length > 0) {
    after(async () => {
      for (const message of messages) {
        try {
          await answerWhatsApp(getDb(), getServiceDeps(), message);
        } catch (error) {
          // Never the number or what was written.
          console.error('WhatsApp answer:', error instanceof Error ? error.message : 'failed');
        }
      }
    });
  }
  return new Response('OK');
}
