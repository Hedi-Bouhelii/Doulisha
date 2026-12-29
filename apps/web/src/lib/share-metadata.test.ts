import { describe, expect, it } from 'vitest';

import { sharePreview, shareText } from './share-metadata';

describe('share previews (F-06)', () => {
  it('joins what is known on one line', () => {
    expect(shareText('sam. 6 mars', null, 'Zaghouan', ' Une\n\nbelle  rando ')).toBe(
      'sam. 6 mars · Zaghouan · Une belle rando',
    );
  });

  it('cuts long texts at a word', () => {
    const text = shareText('randonnée '.repeat(40));
    expect(text.length).toBeLessThanOrEqual(160);
    expect(text).toMatch(/randonnée…$/);
  });

  it('gives apps an image with its size, and no address unless asked', () => {
    const { openGraph } = sharePreview({ locale: 'ar', image: '/x', alt: 'X', title: 'X' });
    expect(openGraph).toMatchObject({ locale: 'ar_AR', images: [{ width: 1200, height: 630 }] });
    expect(openGraph).not.toHaveProperty('url');
  });
});
