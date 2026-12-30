import { describe, expect, it } from 'vitest';

import type { PlannerAnswers } from './planner-answers';
import { answersFromSentence } from './sentence';

/** Wednesday 30 December 2026, noon in Tunisia. */
const NOW = new Date('2026-12-30T11:00:00Z');
const SATURDAY = '2027-01-02';
const SUNDAY = '2027-01-03';

const read = (sentence: string) => {
  const { refine, skipped, ...answers } = answersFromSentence(sentence, NOW);
  expect(skipped).toEqual([]);
  return refine.length > 0 ? { ...answers, refine } : answers;
};

/** R2: what is understood is filled in, and nothing else. */
const SENTENCES: [string, Partial<PlannerAnswers>][] = [
  // English
  [
    'cheap hike near Tunis saturday with friends',
    {
      intent: 'nature',
      activity: 'hiking',
      budget: 'under30',
      area: 'Tunis',
      when: SATURDAY,
      who: 'friends',
    },
  ],
  ['Yoga on the beach tomorrow', { intent: 'relax', activity: 'wellness', when: 'tomorrow' }],
  [
    'something free with the kids this weekend',
    { intent: 'kids', who: 'kids', budget: 'free', when: 'weekend' },
  ],
  ["I'm free on Sunday", { when: SUNDAY }],
  ['Surprise me!', { intent: 'surprise' }],
  ['easy bike ride near me', { intent: 'sport', activity: 'cycling', level: 'easy', area: 'here' }],
  [
    'museum in Sousse on 5 January, under 20 TND',
    {
      intent: 'culture',
      activity: 'museum',
      area: 'Sousse',
      when: '2027-01-05',
      budget: 'under30',
    },
  ],
  ['live music tonight', { intent: 'night', activity: 'concert', when: 'today' }],
  // French
  [
    'Rando facile près de chez moi dimanche',
    { intent: 'nature', activity: 'hiking', level: 'easy', area: 'here', when: SUNDAY },
  ],
  [
    'Un week-end camping en forêt entre amis à Aïn Draham',
    {
      intent: 'nature',
      activity: 'camping',
      when: 'weekend',
      who: 'friends',
      area: 'Aïn Draham',
    },
  ],
  ['plage calme à Kélibia', { intent: 'relax', activity: 'quiet_beach', area: 'Kélibia' }],
  [
    "Cours de cuisine en couple, jusqu'à 100 DT",
    { intent: 'food', activity: 'cooking_class', who: 'couple', budget: 'under100' },
  ],
  [
    'atelier poterie à Nabeul le 1er mars',
    { intent: 'culture', activity: 'workshop', area: 'Nabeul', when: '2027-03-01' },
  ],
  [
    'Sortie en famille à Hammam Lif demain',
    { who: 'family', area: 'Hammam Lif', when: 'tomorrow' },
  ],
  [
    'Match de padel ce soir à La Marsa',
    { intent: 'sport', activity: 'ball_sports', when: 'today', area: 'La Marsa' },
  ],
  ["quelque chose à l'intérieur s'il pleut", { refine: ['indoor'] }],
  // Arabic
  [
    'رحلة تخييم مع الأصدقاء نهاية الأسبوع',
    { intent: 'nature', activity: 'camping', who: 'friends', when: 'weekend' },
  ],
  [
    'نشاط مجاني للأطفال في سوسة غدًا',
    { intent: 'kids', who: 'kids', budget: 'free', area: 'Sousse', when: 'tomorrow' },
  ],
  [
    'زيارة متحف مع العائلة يوم الأحد',
    { intent: 'culture', activity: 'museum', who: 'family', when: SUNDAY },
  ],
  ['شاطئ هادئ قرب المهدية', { intent: 'relax', activity: 'quiet_beach', area: 'Mahdia' }],
  ['ورشة طبخ بأقل من ٣٠ دينار', { intent: 'food', activity: 'cooking_class', budget: 'under30' }],
  ['موقع أثري في دقة', { intent: 'culture', activity: 'heritage_site', area: 'Dougga' }],
  ['حفلة موسيقية الليلة', { intent: 'night', activity: 'concert', when: 'today' }],
  // Tunisian, in both alphabets
  [
    'نحب نمشي للبحر غدوة مع صحابي',
    { intent: 'nature', activity: 'beach', when: 'tomorrow', who: 'friends' },
  ],
  [
    'راندو ساهلة نهار السبت رخيصة',
    { intent: 'nature', activity: 'hiking', level: 'easy', when: SATURDAY, budget: 'under30' },
  ],
  [
    'حاجة بلاش مع الصغار الويكاند',
    { intent: 'kids', who: 'kids', budget: 'free', when: 'weekend' },
  ],
  ['نحب ناكلو في المرسى اليوم', { intent: 'food', area: 'La Marsa', when: 'today' }],
  [
    'n7eb nemchi lel b7ar ghodwa m3a s7abi',
    { intent: 'nature', activity: 'beach', when: 'tomorrow', who: 'friends' },
  ],
  [
    'rando sahla nhar essebt 9rib meni',
    { intent: 'nature', activity: 'hiking', level: 'easy', when: SATURDAY, area: 'here' },
  ],
  [
    'nesshrou fi Hammamet m3a s7abi, 50dt',
    { intent: 'night', area: 'Hammamet', who: 'friends', budget: 'under30' },
  ],
];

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
