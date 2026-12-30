import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { createWhatsAppSender } from './whatsapp';
import { renderWhatsAppTemplate, templateValue, whatsappTemplates } from './whatsapp-templates';

function setup(answer: () => Response) {
  const request = vi.fn((_url: string, _init: RequestInit) => Promise.resolve(answer()));
  const sender = createWhatsAppSender({
    token: 'secret-token',
    phoneNumberId: '1234',
    fetch: request as unknown as typeof fetch,
  });
  const sent = () => {
    const [url, init] = request.mock.calls[0]!;
    return { url, body: JSON.parse(init.body as string) as unknown, init };
  };
  return { sender, sent };
}

describe('WhatsApp Cloud API (WAP-02)', () => {
  it('sends an approved template with its variables and page', async () => {
    const { sender, sent } = setup(() => Response.json({ messages: [{ id: 'wamid.1' }] }));
    await sender.send({
      to: '+21620123456',
      template: 'doulisha_event_full',
      locale: 'fr',
      values: ['Rando\nà  Zaghouan', '25'],
      path: 'fr/organizer/events/1',
    });
    expect(sent().url).toBe('https://graph.facebook.com/v27.0/1234/messages');
    expect(sent().init.headers).toMatchObject({ authorization: 'Bearer secret-token' });
    expect(sent().body).toEqual({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: '21620123456',
      type: 'template',
      template: {
        name: 'doulisha_event_full',
        language: { code: 'fr' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: 'Rando à Zaghouan' },
              { type: 'text', text: '25' },
            ],
          },
          {
            type: 'button',
            sub_type: 'url',
            index: '0',
            parameters: [{ type: 'text', text: 'fr/organizer/events/1' }],
          },
        ],
      },
    });
  });

  it('puts a code in the text and in the button that copies it', async () => {
    const { sender, sent } = setup(() => Response.json({}));
    await sender.sendCode({ to: '+21620123456', locale: 'ar', code: '123456' });
    expect(sent().body).toMatchObject({
      template: {
        name: 'doulisha_code',
        language: { code: 'ar' },
        components: [
          { type: 'body', parameters: [{ text: '123456' }] },
          { type: 'button', sub_type: 'url', index: '0', parameters: [{ text: '123456' }] },
        ],
      },
    });
  });

  it('answers with text, buttons or a list, cut to what Meta takes', async () => {
    const choice = (n: number) => ({ id: `summary:${n}`, title: 'Randonnée à Zaghouan et Zriba' });
    const answer = async (message: object) => {
      const { sender, sent } = setup(() => Response.json({}));
      await sender.reply({ to: '+21620123456', body: 'x'.repeat(5000), ...message });
      return sent().body as { type: string; text: { body: string }; interactive: never };
    };
    const text = await answer({});
    expect(text).toMatchObject({ to: '21620123456', type: 'text', text: { preview_url: false } });
    expect(text.text.body).toHaveLength(4096);

    const buttons = await answer({ buttons: [1, 2, 3, 4].map(choice) });
    expect(buttons.interactive).toMatchObject({
      type: 'button',
      body: { text: expect.stringMatching(/^x{1023}…$/) as string },
      action: {
        buttons: [1, 2, 3].map((n) => ({
          type: 'reply',
          reply: { id: `summary:${n}`, title: 'Randonnée à Zaghoua…' },
        })),
      },
    });

    const rows = Array.from({ length: 12 }, (_, n) => ({ ...choice(n), description: 'd' }));
    const list = await answer({ list: { button: 'Choisir', rows } });
    expect(list.interactive).toMatchObject({ type: 'list', action: { button: 'Choisir' } });
    const [section] = (list.interactive as { action: { sections: { rows: object[] }[] } }).action
      .sections;
    expect(section!.rows).toHaveLength(10);
    expect(section!.rows[0]).toEqual({
      id: 'summary:0',
      title: 'Randonnée à Zaghouan et…',
      description: 'd',
    });
  });

  it('reports a refusal without the number or the token', async () => {
    const { sender } = setup(() => Response.json({ error: { code: 131026 } }, { status: 400 }));
    const error = await sender
      .sendCode({ to: '+21620123456', locale: 'fr', code: '123456' })
      .catch((e: Error) => e);
    expect(String(error)).toContain('131026');
    expect(String(error)).not.toMatch(/21620123456|secret-token|123456/);
  });
});

describe('templates', () => {
  it('follow the rules of Meta in every language', () => {
    for (const template of Object.values(whatsappTemplates)) {
      for (const [locale, body] of Object.entries(template.body)) {
        expect(body).not.toMatch(/^\{\{|\}\}$/);
        expect(body.match(/\{\{\d\}\}/g)).toEqual(template.variables.map((_, i) => `{{${i + 1}}}`));
        expect(template.button[locale as 'fr'].length).toBeLessThanOrEqual(25);
      }
    }
  });

  it('are the ones in the document the founder submits', () => {
    const doc = readFileSync(
      join(import.meta.dirname, '../../../docs/whatsapp-templates.md'),
      'utf8',
    );
    for (const [name, template] of Object.entries(whatsappTemplates)) {
      expect(doc).toContain(`## ${name}`);
      for (const body of Object.values(template.body)) expect(doc).toContain(body);
    }
  });

  it('never send an empty or a long variable', () => {
    expect(templateValue(' \n ')).toBe('-');
    expect(templateValue('x'.repeat(300))).toHaveLength(100);
    expect(renderWhatsAppTemplate('doulisha_event_full', 'en', ['A hike', '25'])).toBe(
      'Good news: A hike is full, with 25 places taken.',
    );
  });
});
