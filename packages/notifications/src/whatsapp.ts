import type { WhatsAppCode, WhatsAppMessage, WhatsAppReply, WhatsAppSender } from './types';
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

const cut = (value: string, max: number) =>
  value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;

/** The message in Meta's words: plain text, buttons or a list, within its limits. */
function replyContent({ body, buttons, list }: WhatsAppReply) {
  if (list) {
    const rows = list.rows.slice(0, 10).map(({ id, title, description }) => ({
      id,
      title: cut(title, 24),
      ...(description ? { description: cut(description, 72) } : {}),
    }));
    return {
      type: 'interactive',
      interactive: {
        type: 'list',
        body: { text: cut(body, 1024) },
        action: { button: cut(list.button, 20), sections: [{ title: cut(list.button, 24), rows }] },
      },
    };
  }
  if (buttons?.length) {
    return {
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: cut(body, 1024) },
        action: {
          buttons: buttons
            .slice(0, 3)
            .map(({ id, title }) => ({ type: 'reply', reply: { id, title: cut(title, 20) } })),
        },
      },
    };
  }
  return { type: 'text', text: { body: cut(body, 4096), preview_url: false } };
}

/**
 * WhatsApp Cloud API, the official channel (D7): approved templates, and free
 * answers to someone who just wrote.
 * Errors carry Meta's code, never the number or the message.
 */
export function createWhatsAppSender(options: {
  token: string;
  phoneNumberId: string;
  fetch?: typeof fetch;
}): WhatsAppSender {
  const request = options.fetch ?? fetch;
  async function post(to: string, what: string, content: Record<string, unknown>) {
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
        ...content,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return;
    const body = (await response.json().catch(() => null)) as {
      error?: { code?: number };
    } | null;
    throw new Error(
      `WhatsApp refused ${what} (HTTP ${response.status}, code ${body?.error?.code ?? '?'})`,
    );
  }
  const template = (to: string, name: string, locale: string, components: unknown[]) =>
    post(to, name, {
      type: 'template',
      template: { name, language: { code: locale }, components },
    });
  return {
    reply: (message) => post(message.to, 'a reply', replyContent(message)),
    send(message: WhatsAppMessage) {
      return template(message.to, message.template, message.locale, [
        { type: 'body', parameters: message.values.map((value) => text(templateValue(value))) },
        button(message.path),
      ]);
    },
    // Meta wants the code twice: in the text, and in the button that copies it.
    sendCode(message: WhatsAppCode) {
      return template(message.to, WHATSAPP_CODE_TEMPLATE, message.locale, [
        { type: 'body', parameters: [text(message.code)] },
        button(message.code),
      ]);
    },
  };
}
