import type { EmailMessage, EmailSender } from './types';

const ENDPOINT = 'https://api.resend.com/emails';
const MAX_TRIES = 4;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sends e-mail through Resend's HTTP API (F-05). Waits and tries again when
 * the account's rate limit is reached. Errors never contain the recipient.
 */
export function createResendSender(options: {
  apiKey: string;
  /** e.g. "Doulisha <bonjour@doulisha.tn>", on a domain with SPF and DKIM. */
  from: string;
  fetch?: typeof fetch;
  wait?: (ms: number) => Promise<unknown>;
}): EmailSender {
  const request = options.fetch ?? fetch;
  const pause = options.wait ?? wait;
  return {
    async send(message: EmailMessage) {
      for (let attempt = 1; ; attempt++) {
        const response = await request(ENDPOINT, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${options.apiKey}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            from: options.from,
            to: [message.to],
            subject: message.subject,
            text: message.text,
            ...(message.html ? { html: message.html } : {}),
            ...(message.unsubscribeUrl
              ? {
                  headers: {
                    'List-Unsubscribe': `<${message.unsubscribeUrl}>`,
                    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
                  },
                }
              : {}),
            ...(message.images?.length
              ? {
                  attachments: message.images.map((image) => ({
                    filename: `${image.id}.png`,
                    content: image.png.toString('base64'),
                    content_id: image.id,
                  })),
                }
              : {}),
          }),
          signal: AbortSignal.timeout(10_000),
        });
        if (response.ok) return;
        if (response.status !== 429 || attempt === MAX_TRIES) {
          throw new Error(`Resend refused the e-mail (HTTP ${response.status})`);
        }
        await pause(Number(response.headers.get('retry-after') ?? 1) * 1000);
      }
    },
  };
}
