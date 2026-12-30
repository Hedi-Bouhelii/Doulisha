import { cityIn, foldText, toTunisInput } from '@doulisha/i18n';

import type { Activity } from './planner';
import {
  HERE,
  RADII_KM,
  readPlannerAnswers,
  type Budget,
  type PlannerAnswers,
  type PlannerIntent,
} from './planner-answers';

/**
 * REC-02 without AI: the words people use for the Planner's own answers, in
 * French, English, Arabic and Tunisian, also typed in Latin letters ("ghodwa",
 * "b7ar"). Written as `foldText` leaves them: lower case, no accents, أ as ا,
 * ة as ه, ى as ي. Each entry is a regular expression for whole words; the
 * first that matches wins, so the more precise come first.
 */
type Words<T extends string> = readonly (readonly [T, string])[];

// TODO(i18n-review): Tunisian words, to read with a native speaker (founder action 11).
const ACTIVITY_WORDS: Words<Activity> = [
  // What one does comes before where: "yoga on the beach" is yoga.
  [
    'quiet_beach',
    'plages? (calme|tranquille|deserte)s?|(quiet|calm) beach(es)?|(شط|شاطي|بحر) (هادي|رايض)',
  ],
  [
    'cooking_class',
    '(cours|atelier) de cuisine|cooking (class|workshop|course)(es)?|ورشه طبخ|(دروس?|ورشه) (طبخ|الطبخ|طياب)',
  ],
  ['food_tour', 'street ?food|food tour|balade gourmande|جوله اكل'],
  ['restaurant', 'restaurants?|restos?|مطعم|مطاعم|ريستو'],
  ['brunch', 'brunch|petit dejeuner|breakfast|فطور( الصباح)?|ftour|برانش'],
  ['picnic', 'pique ?niques?|picnics?|بيكنيك|نزهه'],
  ['camping', 'camping|camper|bivouac|camp|تخييم|كامبينغ|نخيمو?|خيمه|kamping'],
  ['hiking', 'randos?|randonnees?|hik(e|es|ing)|trekking|trek|هايكينغ|راندو|تسلق جبال'],
  ['running', 'course a pied|courir|running|run|jogging|footing|جري|نجري|nejri'],
  ['workout', 'musculation|muscu|workout|fitness|crossfit|street workout|تمارين|رياضه في الهواء'],
  ['cycling', 'velos?|vtt|cycling|bike|biking|دراجه|دراجات|بسكلات|bisklet'],
  [
    'ball_sports',
    'padel|foot|football|soccer|volley(ball)?|basket(ball)?|tennis|handball|بادل|كوره|كره|koura',
  ],
  ['swimming', 'natation|nager|swim|swimming|سباحه|نعوم|n3oum'],
  ['climbing', 'escalade|climbing|تسلق'],
  [
    'water_sports',
    'kayak|plongee|diving|snorkell?ing|kitesurf|surf|paddle|voile|sailing|غوص|كاياك',
  ],
  ['wellness', 'spa|hammam|yoga|massage|حمام|يوغا|مساج'],
  ['workshop', 'ateliers?|workshops?|poterie|pottery|ورشه|ورشات'],
  ['concert', 'concerts?|musique|live music|حفله|حفل موسيقي|كونسار|موسيقي'],
  ['party', 'soirees?|fetes?|party|clubbing|danser|dance|سهريه|حفل|chta7'],
  ['cinema', 'cinemas?|cine|films?|movies?|سينما|فيلم|filme?'],
  ['show', 'spectacles?|theatre|theater|stand ?up|comedie|مسرح|مسرحيه|عرض'],
  ['bowling', 'bowling|بولينغ|بولينج'],
  ['animals', 'zoo|animaux|animals|حيوانات|بلفيدير'],
  ['waterfall', 'cascades?|waterfalls?|شلالا?ت?|chalel'],
  [
    'forest_walk',
    '(balade|promenade|marche)( \\S+)? (foret|bois)|forets?|forests?|غابه|ghaba|للغابه',
  ],
  ['medina_walk', 'medinas?|souks?|المدينه (العتيقه|العربي)|مدينه عتيقه|سوق|blad el ?arbi'],
  [
    'heritage_site',
    'sites? (archeologiques?|historiques?|romains?)|ruines?|ruins|archaeolog\\p{L}+|amphitheatres?|اثار|اثري|موقع اثري|athar',
  ],
  ['museum', 'musees?|museums?|متحف|متاحف|mat7af|mathaf'],
  ['guest_house', 'maisons? d.?hotes?|guest ?houses?|gite|دار ضيافه|دار الضيافه|dar dhiafa'],
  ['beach', 'plages?|beach(es)?|mer|sea|baignade|se baigner|شاطي|شط|بحر|b7ar|bhar|chatt'],
  [
    'viewpoint',
    'point de vue|belle vue|viewpoint|sunset|coucher (de|du) soleil|اطلاله|غروب( الشمس)?|منظر',
  ],
  ['park', 'parcs?|parks?|jardins?|حديقه|منتزه|بارك'],
  ['hiking', 'montagnes?|mountains?|مشي|جبل|جبال|jbal|jebel'],
];

const INTENT_WORDS: Words<PlannerIntent> = [
  ['surprise', 'surpre\\p{L}+|surprise|n.?importe quoi|anything|whatever|فاجيني|اي حاجه|ay ?7aja'],
  ['sport', 'sports?|sportif|sportive|bouger|رياضه|سبور|riadha'],
  ['nature', 'nature|plein air|outdoors?|الطبيعه|طبيعه|tabi3a'],
  ['food', 'manger|gastronomie|food|eat|eating|ماكله|ناكل\\p{L}*|اكل|nekl\\p{L}*|makla'],
  ['culture', 'culture|culturel(le)?|cultural|histoire|history|ثقافه|ثقافيه|تاريخ'],
  [
    'relax',
    'relax\\p{L}*|detente|se detendre|repos|reposer|calme|chill|راحه|نرتاح\\p{L}*|استرخاء|nerta7\\p{L}*',
  ],
  [
    'night',
    'night out|nightlife|ce soir|tonight|sortir le soir|سهره|نسهرو?|الليله|sahra|nes{1,2}h?rou',
  ],
  ['kids', 'enfants?|kids?|children|الاطفال|اطفال|اولاد\\p{L}*|صغار\\p{L}*|sghar|s8ar|wled\\p{L}*'],
];

const WHO_WORDS: Words<NonNullable<PlannerAnswers['who']>> = [
  [
    'kids',
    'enfants?|bebes?|kids?|children|(my|mon|mes) (son|daughter|fils|filles?)|اطفال|الاطفال|اولاد\\p{L}*|صغار\\p{L}*|sghar|s8ar|wledi|wled',
  ],
  ['family', 'famille|family|parents|عايله|عايلتي|العايله|3ayl?a|3ayelti|3ila'],
  [
    'couple',
    'en couple|couple|amoureux|girlfriend|boyfriend|wife|husband|ma femme|mon mari|copine|زوجتي|زوجي|مرتي|راجلي|خطيبتي|خطيبي|marti|rajli',
  ],
  [
    'friends',
    'amis?|amies|copains?|potes?|friends?|اصدقاء|الاصدقاء|اصدقايي|اصحابي|صحابي|اصحاب|s7abi|sha?bi|as7abi',
  ],
  ['solo', 'seule?|solo|alone|by myself|on my own|وحدي|بمفردي|wa7di'],
];

const LEVEL_WORDS: Words<NonNullable<PlannerAnswers['level']>> = [
  ['easy', 'faciles?|easy|debutants?|beginners?|ساهل|ساهله|سهل|سهله|sehla?|sahla?'],
  ['moderate', 'moyen(ne)?|modere|moderate|intermediaire|intermediate|متوسط|متوسطه'],
  [
    'challenging',
    'difficiles?|hard|challenging|difficult|intense|صعب|صعبه|صعيب|صعيبه|wa3ra?|s3iba?',
  ],
];

const BUDGET_WORDS: Words<Budget> = [
  [
    'free',
    'gratuit(e|s|es)?|(?<!(i m|i am|we re|we are) )free|sans payer|مجاني|مجانيه|مجانا|بلاش|blech|batel',
  ],
  [
    'under30',
    'pas chere?s?|pas trop chere?s?|bon marche|petit (budget|prix)|economique|cheap|low budget|budget friendly|رخيص|رخيصه|ارخص|rkhis|rkhisa',
  ],
];

const WHEN_WORDS: Words<'today' | 'tomorrow' | 'weekend'> = [
  [
    'weekend',
    'week ?ends?|fin de semaine|نهايه (هذا )?الاسبوع|عطله نهايه الاسبوع|ويكاند|ويكند|الويكاند|الويكند|wikend',
  ],
  ['tomorrow', 'demain|tomorrow|غدا|غدوه|ghodwa|ghodoua|8odwa'],
  [
    'today',
    'aujourd.?hui|today|tonight|ce soir|cet apres ?midi|this (evening|afternoon)|اليوم|الليله|lyoum|elyoum|lyouma|ellila',
  ],
];

/** Sunday first, like `Date.getUTCDay`. */
const DAYS = [
  'dimanche|sunday|الاحد|نهار الاحد|(el|l)?a7ad|la?had',
  'lundi|monday|الاثنين|الاثنيين|لثنين|(el|l)?ethnin|thnin',
  'mardi|tuesday|الثلاثاء|الثلاث|(eth?)?thleth\\p{L}?',
  'mercredi|wednesday|الاربعاي|لاربعاي|الاربعه|(el|l)?erb3a|larb3a',
  'jeudi|thursday|الخميس|(el|l)?khmis',
  'vendredi|friday|الجمعه|(ej|el)?jem3a|jomaa',
  'samedi|saturday|السبت|(es)?sebt|essebt',
];

const MONTHS = [
  'janvier|january|jan|جانفي|يناير',
  'fevrier|february|feb|فيفري|فبراير',
  'mars|march|مارس',
  'avril|april|افريل|ابريل',
  'mai|may|ماي|مايو',
  'juin|june|جوان|يونيو',
  'juillet|july|جويليه|يوليو',
  'aout|august|اوت|اغسطس',
  'septembre|september|سبتمبر',
  'octobre|october|اكتوبر',
  'novembre|november|نوفمبر',
  'decembre|december|ديسمبر',
];

const NEAR_ME =
  'pres (de moi|de chez moi|d.?ici)|autour de moi|(near|around|close to) (me|here)|nearby|قريب\\p{L}* مني|بالقرب مني|حولي|بحذايا|قريب لي|b7dheya|(9|q)rib (lia|liya|meni)';
const RAIN = 'pluie|pleut|rain|rainy|indoors?|interieur|مطر|المطر|شتاء|chta';

/** Letters Arabic sticks to the next word: "and", "with", "to", "in", "the". */
const PREFIX = '(?:[وبلفع]?ال|لل|[وبلف])?';

function find(text: string, words: string): RegExpExecArray | null {
  return new RegExp(`(?:^|\\s)${PREFIX}(?:${words})(?=\\s|$)`, 'u').exec(text);
}
const first = <T extends string>(text: string, list: Words<T>): T | undefined =>
  list.find(([, words]) => find(text, words))?.[0];

const DAY = 86_400_000;

/** A day named in the sentence, as a date in Tunisia: the next one to come. */
function dayIn(text: string, now: Date): string | undefined {
  const today = toTunisInput(now).slice(0, 10);
  const date = (year: number, month: number, day: number) => {
    const value = new Date(Date.UTC(year, month, day));
    return value.getUTCMonth() === month ? value.toISOString().slice(0, 10) : undefined;
  };
  const upcoming = (month: number, day: number) => {
    const year = Number(today.slice(0, 4));
    const found = date(year, month, day);
    return found && found < today ? date(year + 1, month, day) : found;
  };
  const numbers = /(?:^|\s)(\d{1,2})\/(\d{1,2})(?=\s|\/|$)/.exec(text);
  if (numbers && Number(numbers[2]) <= 12) {
    const found = upcoming(Number(numbers[2]) - 1, Number(numbers[1]));
    if (found) return found;
  }
  for (const [month, names] of MONTHS.entries()) {
    const written =
      new RegExp(`(?:^|\\s)(\\d{1,2})(?:er|st|nd|rd|th)? (?:${names})(?=\\s|$)`, 'u').exec(text) ??
      new RegExp(`(?:^|\\s)(?:${names}) (\\d{1,2})(?:st|nd|rd|th)?(?=\\s|$)`, 'u').exec(text);
    if (written) return upcoming(month, Number(written[1]));
  }
  const weekday = DAYS.findIndex((names) => find(text, names));
  if (weekday < 0) return undefined;
  const start = Date.parse(`${today}T00:00:00Z`);
  const ahead = (weekday - new Date(start).getUTCDay() + 7) % 7;
  return new Date(start + ahead * DAY).toISOString().slice(0, 10);
}

/** An amount in dinars becomes the widest choice that stays within it. */
function budgetIn(text: string): Budget | undefined {
  const amount = /(\d+)\s?(?:dt|tnd|dinars?|د ت|دينار|دنانير|dinar)(?=\s|$)/.exec(text);
  if (!amount) return first(text, BUDGET_WORDS);
  const dinars = Number(amount[1]);
  return dinars === 0 ? 'free' : dinars < 100 ? 'under30' : 'under100';
}

function radiusIn(text: string): number | undefined {
  const km = /(\d+)\s?(?:km|kilometres?|kilometers?|كم|كيلومتر)(?=\s|$)/.exec(text);
  return km ? RADII_KM.find((radius) => radius >= Number(km[1])) : undefined;
}

/**
 * Reads "cheap hike near Tunis saturday with friends" (R2). What it does not
 * recognize is left out, and the Planner asks for it; it never guesses.
 */
export function answersFromSentence(sentence: string, now = new Date()): PlannerAnswers {
  // Digits glued to a unit are kept; the rest of the punctuation only separates words.
  const typed = foldText(sentence.slice(0, 300))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/(\d)[.,](\d)/g, '$1$2')
    .replace(/[^\p{L}\p{N}/]+/gu, ' ')
    .trim();
  const { city, rest: text } = cityIn(typed);
  const activity = first(text, ACTIVITY_WORDS);
  const who = first(text, WHO_WORDS);
  // "With the kids" is company when something to do is named, a wish otherwise.
  const intent = activity ? undefined : first(text, INTENT_WORDS);
  return readPlannerAnswers({
    activity,
    intent,
    who,
    when: dayIn(text, now) ?? first(text, WHEN_WORDS),
    level: first(text, LEVEL_WORDS),
    budget: budgetIn(text),
    area: find(text, NEAR_ME) ? HERE : (city ?? undefined),
    radiusKm: radiusIn(text),
    refine: find(text, RAIN) ? ['indoor'] : [],
  });
}
