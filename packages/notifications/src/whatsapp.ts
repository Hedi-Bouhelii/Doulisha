import type { WhatsAppCode, WhatsAppMessage, WhatsAppSender } from './types';
import { templateValue, WHATSAPP_CODE_TEMPLATE } from './whatsapp-templates';

/** Checked on 2026-12-30. Meta keeps a version for about two years. */
const API = 'https://graph.facebook.com/v27.0';

const text = (value: string) => ({ type: 'text', text: value });
/** Meta wants "0" as a string, and `url` even for the button that copies a code. */
const button = (value: string) => ({
  type: 'button',
  sub_type: 'url',
  index: '0',
  parameters: [text(value)],
});

/**
 * WhatsApp Cloud API, the official channel (D7): approved templates only.
 * Errors carry Meta's code, never the number or the message.
 */
export function createWhatsAppSender(options: {
  token: string;
  phoneNumberId: string;
  fetch?: typeof fetch;
}): WhatsAppSender {
  const request = options.fetch ?? fetch;
  async function post(to: string, template: { name: string; locale: string }, parts: unknown[]) {
    const response = await request(`${API}/${options.phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${options.token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to.replace(/^\+/, ''),
        type: 'template',
        template: {
          name: template.name,
          language: { code: template.locale },
          components: parts,
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return;
    const body = (await response.json().catch(() => null)) as {
      error?: { code?: number };
    } | null;
    throw new Error(
      `WhatsApp refused ${template.name} (HTTP ${response.status}, code ${body?.error?.code ?? '?'})`,
    );
  }
  return {
    send(message: WhatsAppMessage) {
      return post(message.to, { name: message.template, locale: message.locale }, [
        { type: 'body', parameters: message.values.map((value) => text(templateValue(value))) },
        button(message.path),
      ]);
    },
    // Meta wants the code twice: in the text, and in the button that copies it.
    sendCode(message: WhatsAppCode) {
      return post(message.to, { name: WHATSAPP_CODE_TEMPLATE, locale: message.locale }, [
        { type: 'body', parameters: [text(message.code)] },
        button(message.code),
      ]);
    },
  };
}
