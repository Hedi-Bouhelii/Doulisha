import { describe, expect, it } from 'vitest';

import { whatsappGroupSchema } from './events';

describe('WhatsApp group link (COM-02)', () => {
  const link = 'https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv';

  it('accepts the ways people paste it', () => {
    for (const value of [link, `${link}/`, `${link}?mode=ac_t`, ` ${link.slice(8)} `]) {
      expect(whatsappGroupSchema.parse(value)).toBe(link);
    }
  });

  it('refuses any other address', () => {
    for (const value of [
      'https://example.com/AbCdEfGhIjKlMnOp',
      'https://chat.whatsapp.com.example.com/AbCdEfGhIjKlMnOp',
      'javascript:alert(1)//chat.whatsapp.com/AbCdEfGhIjKlMnOp',
      'http://chat.whatsapp.com/AbCdEfGhIjKlMnOp',
      'https://chat.whatsapp.com/',
    ]) {
      expect(whatsappGroupSchema.safeParse(value).success).toBe(false);
    }
  });
});
