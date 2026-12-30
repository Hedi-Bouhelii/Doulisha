import type { WhatsAppAnswer } from '@doulisha/api';
import ar from '@doulisha/i18n/messages/ar.json';
import en from '@doulisha/i18n/messages/en.json';
import fr from '@doulisha/i18n/messages/fr.json';
import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { writeWhatsAppAnswer } from './whatsapp-answer';

const messages = { ar, fr, en };
const write = (answer: WhatsAppAnswer, locale: 'ar' | 'fr' | 'en' = 'fr') =>
  writeWhatsAppAnswer(answer, {
    t: createTranslator({ locale, messages: messages[locale], namespace: 'WhatsAppAnswers' }),
    locale,
    appUrl: 'https://doulisha.test',
  });
const event = {
  id: '0b9f8a52-6f0e-4d0c-9a53-3f1f0a4c2b11',
  title: 'Rando *Zaghouan*',
  startsAt: new Date('2027-01-02T07:00:00Z'),
};

describe('writeWhatsAppAnswer', () => {
  it('writes the figures of a trip, with the next questions to tap', () => {
    const { body, buttons } = write({
      kind: 'summary',
      event,
      capacity: 20,
      placesTaken: 14,
      confirmed: 12,
      held: 2,
      waitlisted: 0,
      dueMillimes: 90_000,
    });
    expect(body).toMatch(/^\*Rando Zaghouan\*\n/);
    expect(body).toContain('Places réservées : 14 sur 20');
    expect(body).toContain('Confirmés : 12');
    expect(body).toContain('En attente de paiement : 2');
    expect(body).toContain('Reste à encaisser : 90');
    expect(body).not.toContain('Liste d’attente');
    expect(body).toMatch(/https:\/\/doulisha\.test\/fr\/organizer\/events\/0b9f8a52[\w-]+$/);
    expect(buttons!.map((b) => b.id)).toEqual([`unpaid:${event.id}`, `pickup:${event.id}`]);
  });

  it('lists who has to pay and who starts where', () => {
    const unpaid = write({
      kind: 'unpaid',
      event,
      orders: [
        { name: 'Amel\nB.', people: 2, dueMillimes: 60_000, receipt: true },
        { name: 'Sami', people: 1, dueMillimes: 30_000, receipt: false },
      ],
      dueMillimes: 90_000,
    }).body;
    expect(unpaid).toContain('2 réservations à payer');
    expect(unpaid).toMatch(/- Amel B\. · 2 personnes · 60.+ · reçu à vérifier\n- Sami · 30/);

    const pickup = write({
      kind: 'pickup',
      event,
      points: [
        { name: 'Bab Saadoun', people: ['Amel', 'Sami'] },
        { name: null, people: ['Rim'] },
      ],
    }).body;
    expect(pickup).toContain('3 participants');
    expect(pickup).toContain('*Bab Saadoun* (2)\n1. Amel\n2. Sami\n');
    expect(pickup).toContain('*Sans point de rendez-vous* (1)\n1. Rim');
  });

  it('says how many people a long list leaves out', () => {
    const people = Array.from({ length: 400 }, (_, i) => `Participant numéro ${i + 1}`);
    const { body } = write({ kind: 'pickup', event, points: [{ name: 'Tunis', people }] });
    const shown = body.match(/^\d+\. /gm)!.length;
    expect(body.length).toBeLessThan(4096);
    expect(body).toContain(`… et ${400 - shown} de plus`);
    expect(body).toMatch(/organizer\/events\/[\w-]+$/);
  });

  it('has words for everything in the three languages, within the limits of WhatsApp', () => {
    const answers: WhatsAppAnswer[] = [
      ...(['unknown_number', 'menu', 'other', 'too_many', 'no_trip'] as const).map((kind) => ({
        kind,
      })),
      ...(
        [
          null,
          'create',
          'payments',
          'checkin',
          'share',
          'change',
          'cancel',
          'message',
          'export',
          'waitlist',
        ] as const
      ).map((topic) => ({ kind: 'help' as const, topic })),
      ...[true, false].map((missed) => ({
        kind: 'choose' as const,
        tool: 'unpaid' as const,
        events: [event],
        missed,
        more: 3,
      })),
      { kind: 'unpaid', event, orders: [], dueMillimes: 0 },
      { kind: 'pickup', event, points: [] },
    ];
    for (const locale of ['ar', 'fr', 'en'] as const) {
      for (const answer of answers) {
        const { body, buttons, list } = write(answer, locale);
        expect(body).not.toMatch(/WhatsAppAnswers|[{}]/);
        expect(body.length).toBeLessThan(1024);
        for (const button of buttons ?? []) expect(button.title.length).toBeLessThanOrEqual(20);
        if (list) expect(list.button.length).toBeLessThanOrEqual(20);
      }
    }
  });
});
