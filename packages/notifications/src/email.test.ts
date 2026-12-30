import { describe, expect, it, vi } from 'vitest';

import { renderEmailHtml } from './email-html';
import { createResendSender } from './resend';

const message = { to: 'someone@example.tn', subject: 'Hi', text: 'Hello' };

describe('Resend sender (F-05)', () => {
  it('sends the message with its QR codes attached', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(() => Promise.resolve(new Response('{}')));
    await createResendSender({ apiKey: 'k', from: 'Doulisha <a@b.tn>', fetch }).send({
      ...message,
      images: [{ id: 'qr-1', png: Buffer.from('png') }],
    });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.resend.com/emails');
    expect(JSON.parse(init!.body as string)).toEqual({
      from: 'Doulisha <a@b.tn>',
      to: ['someone@example.tn'],
      subject: 'Hi',
      text: 'Hello',
      attachments: [{ filename: 'qr-1.png', content: 'cG5n', content_id: 'qr-1' }],
    });
  });

  it('lets mail apps stop news in one tap', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(() => Promise.resolve(new Response('{}')));
    const unsubscribeUrl = 'https://doulisha.test/api/unsubscribe?u=1&k=2';
    await createResendSender({ apiKey: 'k', from: 'x', fetch }).send({
      ...message,
      unsubscribeUrl,
    });
    expect(JSON.parse(fetch.mock.calls[0]![1]!.body as string)).toMatchObject({
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    });
  });

  it('waits when the rate limit is reached, then sends', async () => {
    const wait = vi.fn(() => Promise.resolve());
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response('', { status: 429, headers: { 'retry-after': '2' } }))
      .mockResolvedValueOnce(new Response('{}'));
    await createResendSender({ apiKey: 'k', from: 'x', fetch, wait }).send(message);
    expect(wait).toHaveBeenCalledWith(2000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('fails without naming the recipient', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(() =>
      Promise.resolve(new Response('bad someone@example.tn', { status: 422 })),
    );
    await expect(
      createResendSender({ apiKey: 'k', from: 'x', fetch }).send(message),
    ).rejects.toThrow('Resend refused the e-mail (HTTP 422)');
  });
});

describe('e-mail page', () => {
  it('escapes what people typed and reads right to left in Arabic', () => {
    const html = renderEmailHtml({
      locale: 'ar',
      dir: 'rtl',
      title: '<script>alert(1)</script>',
      text: 'a & b',
      button: { label: 'Open', url: 'https://doulisha.tn/ar/tickets/X?a=1&b="2"' },
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('a &amp; b');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('b=&quot;2&quot;');
  });
});
