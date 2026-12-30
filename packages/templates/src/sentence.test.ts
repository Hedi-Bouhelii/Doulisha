import { describe, expect, it } from 'vitest';

import { answersFromSentence } from './sentence';
import { NOW, SENTENCES } from './sentence-examples';

const read = (sentence: string) => {
  const { refine, skipped, ...answers } = answersFromSentence(sentence, NOW);
  expect(skipped).toEqual([]);
  return refine.length > 0 ? { ...answers, refine } : answers;
};

describe('answersFromSentence (REC-02, R2)', () => {
  it('has the 30 sentences of the acceptance test', () => {
    expect(SENTENCES).toHaveLength(30);
  });

  it.each(SENTENCES)('%s', (sentence, expected) => {
    expect(read(sentence)).toEqual(expected);
  });

  it('leaves out what it does not know, instead of guessing', () => {
    expect(read('')).toEqual({});
    expect(read('bonjour, vous allez bien ?')).toEqual({});
    expect(read('10 personnes, 99/99')).toEqual({});
  });

  it('does not take a town for an activity', () => {
    expect(read('Houmt Souk')).toEqual({ area: 'Houmt Souk' });
    expect(read('حمام الأنف')).toEqual({ area: 'Hammam Lif' });
    expect(read('راس الجبل')).toEqual({ area: 'Ras Jebel' });
  });

  it('reads dates that have passed as next year, and the same day as today', () => {
    expect(read('le 15/02')).toEqual({ when: '2027-02-15' });
    expect(read('mercredi')).toEqual({ when: '2026-12-30' });
    expect(read('31 décembre')).toEqual({ when: '2026-12-31' });
  });

  it('keeps a radius among the choices', () => {
    expect(read('plage à 10 km de Bizerte')).toEqual({
      intent: 'nature',
      activity: 'beach',
      area: 'Bizerte',
      radiusKm: 15,
    });
  });
});
