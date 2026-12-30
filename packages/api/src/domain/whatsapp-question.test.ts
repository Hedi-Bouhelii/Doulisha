import { describe, expect, it } from 'vitest';

import { pickEvents, pickPoints, readQuestion } from './whatsapp-question';

/** Wednesday 30 December 2026. */
const NOW = new Date('2026-12-30T09:00:00Z');

describe('readQuestion', () => {
  it.each([
    ['chhal confirmé samedi?', 'summary', '2027-01-02'],
    ['Combien de confirmés pour samedi ?', 'summary', '2027-01-02'],
    ['How many confirmed for Saturday?', 'summary', '2027-01-02'],
    ['قداش من واحد مؤكد غدوة؟', 'summary', 'tomorrow'],
    ['9addech confirmés ghodwa', 'summary', 'tomorrow'],
    ['كم عدد المشاركين', 'summary', undefined],
    ['chkoun ma khallasch?', 'unpaid', undefined],
    ['شكون ما خلصش؟', 'unpaid', undefined],
    ['Qui n’a pas payé le solde ?', 'unpaid', undefined],
    ['Who hasn’t paid the balance?', 'unpaid', undefined],
    ['les impayés de demain', 'unpaid', 'tomorrow'],
    ['من لم يدفع بعد؟', 'unpaid', undefined],
    ['Pick-up list at Bab Saadoun', 'pickup', undefined],
    ['Liste de ramassage à Bab Saadoun', 'pickup', undefined],
    ['القائمة متاع غدوة', 'pickup', 'tomorrow'],
    ['chkoun jey ghodwa', 'pickup', 'tomorrow'],
  ])('%s', (sentence, ask, when) => {
    expect(readQuestion(sentence, NOW)).toEqual({ ask, when });
  });

  it.each([
    ['Comment ajouter un événement ? créer', 'create'],
    ['Comment vérifier un paiement D17 ?', 'payments'],
    ['How do I scan the tickets?', 'checkin'],
    ['كيفاش نلغي الخرجة؟', 'cancel'],
    ['aide', null],
    ['kifech', null],
  ])('help: %s', (sentence, topic) => {
    expect(readQuestion(sentence, NOW)).toEqual({ ask: 'help', topic });
  });

  it('greets, and does not answer the rest (W6)', () => {
    expect(readQuestion('Salut !', NOW)).toEqual({ ask: 'menu' });
    expect(readQuestion('عسلامة', NOW)).toEqual({ ask: 'menu' });
    for (const other of [
      'write me a poem',
      'Quelle est la capitale du Japon ?',
      'اكتبلي قصيدة',
      '',
    ]) {
      expect(readQuestion(other, NOW), other).toEqual({ ask: null });
    }
  });
});

describe('pickEvents', () => {
  const saturday = { title: 'Randonnée à Zaghouan', startsAt: new Date('2027-01-02T07:00:00Z') };
  const sunday = { title: 'Randonnée à Aïn Draham', startsAt: new Date('2027-01-03T07:00:00Z') };
  const later = { title: 'Sahara', startsAt: new Date('2027-02-06T07:00:00Z') };
  const all = [saturday, sunday, later];

  it('finds the trip by its day or its title', () => {
    const pick = (text: string, when?: string) => pickEvents(all, text, when, NOW);
    expect(pick('samedi', '2027-01-02')).toEqual({ events: [saturday], missed: false });
    expect(pick('ce week-end', 'weekend').events).toEqual([saturday, sunday]);
    expect(pick('rando zaghouan').events).toEqual([saturday]);
    expect(pick('week-end à Zaghouan', 'weekend').events).toEqual([saturday]);
    expect(pick('chkoun ma khallasch').events).toEqual(all);
  });

  it('never answers for another day than the one asked', () => {
    expect(pickEvents(all, 'demain', 'tomorrow', NOW)).toEqual({ events: all, missed: true });
    expect(pickEvents([later], 'demain', 'tomorrow', NOW).missed).toBe(true);
    expect(pickEvents([], 'demain', 'tomorrow', NOW)).toEqual({ events: [], missed: false });
  });
});

it('pickPoints keeps the meeting point that is named', () => {
  const points = [{ name: 'Bab Saadoun' }, { name: 'Ariana centre' }, { name: null }];
  expect(pickPoints(points, 'liste bab saadoun')).toEqual([points[0]]);
  expect(pickPoints(points, 'liste')).toEqual(points);
});
