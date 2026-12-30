import ar from '@doulisha/i18n/messages/ar.json';
import en from '@doulisha/i18n/messages/en.json';
import fr from '@doulisha/i18n/messages/fr.json';
import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { caption, excerpt, hashtag, posterTexts, priceText, type StudioEvent } from './studio';

const messages = { ar, fr, en };
type Translate = Parameters<typeof priceText>[2];
const translator = (locale: 'ar' | 'fr' | 'en') =>
  createTranslator({ locale, messages: messages[locale], namespace: 'Studio' }) as Translate;

const event: StudioEvent = {
  title: 'Rando à Zaghouan',
  description: 'Une belle montée.\nEt un pique-nique.\n\nApportez de l’eau.',
  language: 'fr',
  startsAt: new Date('2027-01-10T07:00:00Z'),
  venueName: 'Djebel Zaghouan',
  city: 'Zaghouan',
  prices: [30_000],
  placesLeft: 4,
  categoryName: 'Sorties et nature',
  activity: 'Randonnée',
};
const link = 'https://example.tn/fr/events/rando';

describe('captions (STU-02)', () => {
  it('says what the event says, for Instagram', () => {
    const text = caption('instagram', event, 'fr', translator('fr'), link);
    expect(text).toContain('Une belle montée. Et un pique-nique.');
    expect(text).not.toContain('Apportez');
    expect(text).toContain('08:00');
    expect(text).toContain('📍 Djebel Zaghouan · Zaghouan');
    expect(text).toContain('30\u00a0DT');
    expect(text).toContain('4 places');
    expect(text).toContain(link);
    expect(text).toContain('#Randonnée #Zaghouan');
  });

  it('is short, bold and without hashtags on WhatsApp', () => {
    const text = caption('whatsapp', event, 'fr', translator('fr'), link);
    expect(text.startsWith('*Rando à Zaghouan*')).toBe(true);
    expect(text).not.toContain('#');
    expect(text).not.toContain('Une belle montée');
  });

  it('writes Arabic without the French description', () => {
    const text = caption('facebook', event, 'ar', translator('ar'), link);
    expect(text).toContain('زغوان');
    expect(text).not.toContain('Une belle montée');
  });

  it('does not announce places when there is no limit, or plenty', () => {
    for (const placesLeft of [null, 40, 0]) {
      const text = caption('facebook', { ...event, placesLeft }, 'en', translator('en'), link);
      expect(text).not.toContain('⏳');
    }
  });
});

describe('poster texts (STU-01)', () => {
  it('cuts what would not fit', () => {
    const texts = posterTexts({ ...event, title: 'x'.repeat(200) }, 'fr', translator('fr'), 'a.tn');
    expect(texts.title).toHaveLength(90);
    expect(texts.line).toContain('a.tn');
  });

  it('gives the price as it is sold', () => {
    const t = translator('en');
    expect(priceText([], 'en', t)).toBe('Free');
    expect(priceText([30_000], 'en', t)).toBe('30\u00a0DT');
    expect(priceText([50_000, 30_000], 'en', t)).toBe('From 30\u00a0DT');
  });
});

it('makes hashtags and excerpts that read well', () => {
  expect(hashtag('Sidi Bou Saïd')).toBe('#SidiBouSaïd');
  expect(hashtag('سيدي بوسعيد')).toBe('#سيدي_بوسعيد');
  expect(hashtag('!')).toBe('');
  expect(excerpt('un deux trois quatre', 12)).toBe('un deux…');
  expect(excerpt(null)).toBe('');
});
