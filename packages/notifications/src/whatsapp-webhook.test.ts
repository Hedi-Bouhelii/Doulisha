import { createHmac } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { isFromMeta, readInboundWhatsApp } from './whatsapp-webhook';

const body = Buffer.from('{"object":"whatsapp_business_account"}');
const sign = (secret: string) =>
  `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;

describe('isFromMeta', () => {
  it('accepts only the signature made with the app secret', () => {
    expect(isFromMeta(body, sign('secret'), 'secret')).toBe(true);
    expect(isFromMeta(body, sign('other'), 'secret')).toBe(false);
    expect(isFromMeta(Buffer.from('{}'), sign('secret'), 'secret')).toBe(false);
    expect(isFromMeta(body, 'sha256=', 'secret')).toBe(false);
    expect(isFromMeta(body, null, 'secret')).toBe(false);
  });
});

const call = (messages: unknown[], phoneNumberId = '42') => ({
  object: 'whatsapp_business_account',
  entry: [
    {
      id: '1',
      changes: [
        { field: 'messages', value: { metadata: { phone_number_id: phoneNumberId }, messages } },
      ],
    },
  ],
});
const typed = {
  from: '21620000001',
  id: 'wamid.1',
  timestamp: '1798700000',
  type: 'text',
  text: { body: 'chhal confirmé samedi?' },
};

describe('readInboundWhatsApp', () => {
  it('reads what was typed and what was tapped', () => {
    const tap = (kind: string) => ({
      from: '21620000001',
      id: `wamid.${kind}`,
      timestamp: '1798700000',
      type: 'interactive',
      interactive: { type: kind, [kind]: { id: 'unpaid:x', title: 'Impayés' } },
    });
    expect(
      readInboundWhatsApp(call([typed, tap('button_reply'), tap('list_reply')]), '42'),
    ).toMatchObject([
      { id: 'wamid.1', from: '+21620000001', text: 'chhal confirmé samedi?', choice: null },
      { text: '', choice: 'unpaid:x' },
      { text: '', choice: 'unpaid:x' },
    ]);
  });

  it('leaves out other numbers, statuses, hidden senders and nonsense', () => {
    expect(readInboundWhatsApp(call([typed], '43'), '42')).toEqual([]);
    const { from: _from, ...hidden } = typed;
    expect(readInboundWhatsApp(call([hidden, null, 'x']), '42')).toEqual([]);
    for (const nonsense of [null, 'x', [], {}, { entry: [{ changes: 'x' }] }]) {
      expect(readInboundWhatsApp(nonsense, '42')).toEqual([]);
    }
  });
});
