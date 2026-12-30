import { foldText, toTunisInput } from '@doulisha/i18n';
import { answersFromSentence, type PlannerAnswers } from '@doulisha/templates';

/** WAP-03: what an organizer can ask. All of them only read. */
export const QUESTION_TOOLS = ['summary', 'unpaid', 'pickup'] as const;
export type QuestionTool = (typeof QUESTION_TOOLS)[number];

/** WAP-06: the questions with a written answer and a page to open. */
export const HELP_TOPICS = [
  'create',
  'payments',
  'checkin',
  'share',
  'change',
  'cancel',
  'message',
  'export',
  'waitlist',
] as const;
export type HelpTopic = (typeof HELP_TOPICS)[number];

export type Question =
  | { ask: QuestionTool; when?: PlannerAnswers['when'] }
  | { ask: 'help'; topic: HelpTopic | null }
  | { ask: 'menu' }
  | { ask: null };

/**
 * Words as `foldText` leaves them, in French, English, Arabic and Tunisian,
 * also typed in Latin letters. The first line that matches wins.
 */
// TODO(i18n-review): Tunisian words, to read with a native speaker (founder action 11).
const HOW =
  'comment|how (do|to|can)|aide|aidez|help|كيف|كيفاش|kif(ech|eh|ach)|مساعده|عاوني|3aweni|expli\\p{L}+';
const TOOLS: [QuestionTool, string][] = [
  [
    'unpaid',
    '(pas|jamais) (encore )?(fini de )?(paye\\p{L}*|regle\\p{L}*)|impayes?|reste a (payer|regler)|solde|doi(t|vent)|unpaid|(not|n t|hasn t|haven t|didn t) (yet )?(paid|pay)|owes?|balance|ma ?kh?alla?s\\p{L}*|m5all?sech|ma ?5all?s\\p{L}*|ما ?خلص\\p{L}*|لم يدفع\\p{L}*|ما ?دفع\\p{L}*|غير مدفوع\\p{L}*|باقي\\p{L}*|الباقي',
  ],
  [
    'pickup',
    'ramassage|points? de (depart|rendez ?vous|rencontre)|rdv|pick ?ups?|meeting points?|(liste|list)( des| of)?( participants| inscrits| people)?|qui vient|who( is| s)? coming|noms|names|قايمه|القايمه|ليسته|نقطه اللقاء|نقاط اللقاء|الانطلاق|شكون جاي|اسماء|الاسماء|chkoun (jey|jay|ji)|lista',
  ],
  [
    'summary',
    'combien|confirme\\p{L}*|inscrits?|participants?|reservations?|resume|bilan|remplissage|places?|payes?|how many|confirmed|booked|bookings?|summary|paid|قداش|كم|موكد\\p{L}*|مشارك\\p{L}*|المشاركين|حجز|حجوزات|الحجوزات|ملخص|ch7al|chhal|9ad+ech|kad+ech|9adeh|m2ak+d\\p{L}*|okkedou',
  ],
];
const TOPICS: [HelpTopic, string][] = [
  ['checkin', 'check ?in|scann?\\p{L}*|qr|entree|billets?|tickets?|مسح|تذاكر|تذكره|دخول'],
  ['cancel', 'annul\\p{L}+|cancel\\p{L}*|rembours\\p{L}+|refund\\p{L}*|الغاء|نلغي|استرجاع'],
  ['waitlist', '(liste d )?attente|wait ?list|انتظار|الانتظار'],
  [
    'payments',
    'pai\\p{L}+|pay\\p{L}*|d17|virement|recus?|receipts?|دفع|الدفع|خلاص|وصل|نخلص\\p{L}*',
  ],
  ['message', 'messages?|ecrire|prevenir|contacter|tell|write|رساله|نبعث|نكتب'],
  ['export', 'excel|export\\p{L}*|imprimer|print|csv|طباعه|تحميل'],
  [
    'share',
    'partag\\p{L}+|share|affiches?|posters?|story|publi\\p{L}+|نشر|ننشر|ملصق|مشاركه الرابط',
  ],
  ['change', 'modif\\p{L}+|chang\\p{L}+|edit|update|تعديل|نبدل|تغيير'],
  ['create', 'cre\\p{L}+|nouve\\p{L}+|new|create|انشاء|نعمل|فعاليه جديده|na3mel'],
];
const HELLO =
  'bonjour|bonsoir|salut|slt|hello|hi|hey|menu|start|salem|salam|aslema|3aslema|سلام|السلام( عليكم)?|عسلامه|اهلا|مرحبا|صباح الخير|قايمه الاوامر';

const PREFIX = '(?:[وبلفع]?ال|لل|[وبلف])?';
const has = (text: string, words: string) =>
  new RegExp(`(?:^|\\s)${PREFIX}(?:${words})(?=\\s|$)`, 'u').test(text);
const plain = (text: string) =>
  foldText(text)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Understands the usual questions without AI; `ask: null` when it does not. */
export function readQuestion(sentence: string, now = new Date()): Question {
  const text = plain(sentence);
  const topic = TOPICS.find(([, words]) => has(text, words))?.[0] ?? null;
  if (has(text, HOW)) return { ask: 'help', topic };
  const tool = TOOLS.find(([, words]) => has(text, words))?.[0];
  if (tool) return { ask: tool, when: answersFromSentence(sentence, now).when };
  return has(text, HELLO) && text.split(' ').length <= 3 ? { ask: 'menu' } : { ask: null };
}

const DAY = 86_400_000;

/** The first and last day meant, as YYYY-MM-DD in Tunisia. */
function daysOf(when: NonNullable<PlannerAnswers['when']>, now: Date): [string, string] {
  const day = (days: number) => toTunisInput(new Date(now.getTime() + days * DAY)).slice(0, 10);
  if (when === 'today') return [day(0), day(0)];
  if (when === 'tomorrow') return [day(1), day(1)];
  if (when !== 'weekend') return [when, when];
  const weekday = new Date(`${day(0)}T00:00:00Z`).getUTCDay();
  return weekday === 0 ? [day(0), day(0)] : [day(6 - weekday), day(7 - weekday)];
}

/** Words that tell one title from another: short ones are everywhere. */
const wordsOf = (text: string) =>
  new Set(
    plain(text)
      .split(' ')
      .filter((word) => word.length > 3),
  );

/**
 * The trips a question is about: those of the day it names, then those whose
 * title it quotes best. `missed` is true when nothing is on the day named, and
 * all are given to choose from: another trip is never answered silently.
 */
export function pickEvents<T extends { title: string; startsAt: Date }>(
  events: T[],
  sentence: string,
  when: PlannerAnswers['when'],
  now = new Date(),
): { events: T[]; missed: boolean } {
  let left = events;
  if (when) {
    const [from, to] = daysOf(when, now);
    left = events.filter(({ startsAt }) => {
      const day = toTunisInput(startsAt).slice(0, 10);
      return day >= from && day <= to;
    });
    if (left.length === 0) return { events, missed: events.length > 0 };
  }
  const said = wordsOf(sentence);
  const quoted = left.map((event) => [...wordsOf(event.title)].filter((w) => said.has(w)).length);
  const best = Math.max(0, ...quoted);
  return { events: best ? left.filter((_, i) => quoted[i] === best) : left, missed: false };
}

/** Meeting points the sentence names; all of them when it names none. */
export function pickPoints<T extends { name: string | null }>(points: T[], sentence: string): T[] {
  const said = wordsOf(sentence);
  const named = points.filter(({ name }) => name && [...wordsOf(name)].some((w) => said.has(w)));
  return named.length > 0 ? named : points;
}
