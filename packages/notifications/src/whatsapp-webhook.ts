import { createHmac, timingSafeEqual } from 'node:crypto';

/** Meta signs every call with the app secret: `sha256=<hex>` over the exact bytes it sent. */
export function isFromMeta(rawBody: Uint8Array, signature: string | null, appSecret: string) {
  const expected = Buffer.from(
    `sha256=${createHmac('sha256', appSecret).update(rawBody).digest('hex')}`,
  );
  const given = Buffer.from(signature ?? '');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export interface InboundWhatsApp {
  /** Meta's id: the same message can be delivered several times. */
  id: string;
  /** E.164. */
  from: string;
  sentAt: Date;
  /** What was typed, or empty for a tap and for pictures or voice notes. */
  text: string;
  /** The id we gave to the button or the list row that was tapped. */
  choice: string | null;
}

type Json = Record<string, unknown>;
const object = (value: unknown): Json =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : {};
const list = (value: unknown): Json[] => (Array.isArray(value) ? value.map(object) : []);
const string = (value: unknown): string => (typeof value === 'string' ? value : '');

/**
 * The messages of a webhook call for our number; statuses and anything else
 * are left out. A sender who hides their number behind a username has no
 * `from`: they cannot be matched to an account, so they are left out too.
 */
export function readInboundWhatsApp(payload: unknown, phoneNumberId: string): InboundWhatsApp[] {
  const values = list(object(payload).entry).flatMap((entry) =>
    list(entry.changes).map((change) => object(change.value)),
  );
  return values
    .filter((value) => string(object(value.metadata).phone_number_id) === phoneNumberId)
    .flatMap((value) => list(value.messages))
    .flatMap((message) => {
      const id = string(message.id);
      const from = string(message.from);
      if (!id || !/^\d{8,15}$/.test(from)) return [];
      const interactive = object(message.interactive);
      const choice =
        string(object(interactive.button_reply).id) || string(object(interactive.list_reply).id);
      return [
        {
          id,
          from: `+${from}`,
          sentAt: new Date(Number(message.timestamp) * 1000 || 0),
          text: string(object(message.text).body).slice(0, 1000),
          choice: choice || null,
        },
      ];
    });
}
