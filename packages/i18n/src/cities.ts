import { CITY_POSITIONS } from './city-positions';
import type { Locale } from './locales';

/**
 * F-12: names of Tunisian governorates and main towns. French first, then
 * Arabic; English is the French name without accents unless written third.
 */
const CITIES: readonly (readonly [fr: string, ar: string, en?: string])[] = [
  // Governorates
  ['Tunis', 'تونس'],
  ['Ariana', 'أريانة'],
  ['Ben Arous', 'بن عروس'],
  ['La Manouba', 'منوبة', 'Manouba'],
  ['Nabeul', 'نابل'],
  ['Zaghouan', 'زغوان'],
  ['Bizerte', 'بنزرت'],
  ['Béja', 'باجة'],
  ['Jendouba', 'جندوبة'],
  ['Le Kef', 'الكاف', 'El Kef'],
  ['Siliana', 'سليانة'],
  ['Sousse', 'سوسة'],
  ['Monastir', 'المنستير'],
  ['Mahdia', 'المهدية'],
  ['Sfax', 'صفاقس'],
  ['Kairouan', 'القيروان'],
  ['Kasserine', 'القصرين'],
  ['Sidi Bouzid', 'سيدي بوزيد'],
  ['Gabès', 'قابس'],
  ['Médenine', 'مدنين'],
  ['Tataouine', 'تطاوين'],
  ['Gafsa', 'قفصة'],
  ['Tozeur', 'توزر'],
  ['Kébili', 'قبلي'],
  // Greater Tunis
  ['La Marsa', 'المرسى'],
  ['Carthage', 'قرطاج'],
  ['Sidi Bou Saïd', 'سيدي بوسعيد'],
  ['Gammarth', 'قمرت'],
  ['La Goulette', 'حلق الوادي'],
  ['Le Bardo', 'باردو', 'Bardo'],
  ['La Soukra', 'سكرة'],
  ['Raoued', 'رواد'],
  ['Radès', 'رادس'],
  ['Ezzahra', 'الزهراء'],
  ['Hammam Lif', 'حمام الأنف'],
  ['Hammam Chott', 'حمام الشط'],
  ['Mornag', 'مرناق'],
  // North and Cap Bon
  ['Hammamet', 'الحمامات'],
  ['Kélibia', 'قليبية'],
  ['Korba', 'قربة'],
  ['Korbous', 'قربص'],
  ['El Haouaria', 'الهوارية'],
  ['Grombalia', 'قرمبالية'],
  ['Soliman', 'سليمان'],
  ['Menzel Temime', 'منزل تميم'],
  ['Beni Khiar', 'بني خيار'],
  ['Rtiba', 'الرتيبة'], // TODO(i18n-review)
  ['Ras Jebel', 'رأس الجبل'],
  ['Ghar El Melh', 'غار الملح'],
  ['Rafraf', 'رفراف'],
  ['Menzel Bourguiba', 'منزل بورقيبة'],
  ['Mateur', 'ماطر'],
  ['Sejnane', 'سجنان'],
  ['Tabarka', 'طبرقة'],
  ['Aïn Draham', 'عين دراهم'],
  ['Bulla Regia', 'بلاريجيا'],
  ['Testour', 'تستور'],
  ['Téboursouk', 'تبرسق'],
  ['Dougga', 'دقة'],
  ['Nefza', 'نفزة'],
  ['El Fahs', 'الفحص'],
  ['Zriba', 'الزريبة'],
  ['Makthar', 'مكثر'],
  ['Kesra', 'كسرى'],
  // Centre
  ['Port El Kantaoui', 'القنطاوي'],
  ['Hergla', 'هرقلة'],
  ['Enfidha', 'النفيضة'],
  ['Ksar Hellal', 'قصر هلال'],
  ['Moknine', 'المكنين'],
  ['El Jem', 'الجم'],
  ['Chebba', 'الشابة'],
  ['Kerkennah', 'قرقنة'],
  ['Sbeïtla', 'سبيطلة'],
  ['Haïdra', 'حيدرة'],
  // South
  ['Djerba', 'جربة'],
  ['Houmt Souk', 'حومة السوق'],
  ['Midoun', 'ميدون'],
  ['Zarzis', 'جرجيس'],
  ['Ben Gardane', 'بن قردان'],
  ['Matmata', 'مطماطة'],
  ['Tamezret', 'تمزرط'],
  ['Toujane', 'توجان'],
  ['Chenini', 'شنني'],
  ['Ksar Ghilane', 'قصر غيلان'],
  ['Douz', 'دوز'],
  ['Nefta', 'نفطة'],
  ['Tamerza', 'تمغزة'],
  ['Chebika', 'الشبيكة'],
  ['Métlaoui', 'المتلوي'],
  ['Skhira', 'الصخيرة'],
];

/** Governorates by ISO 3166-2 code, with the name `cityName` translates. */
export const GOVERNORATES: Readonly<Record<string, string>> = {
  'TN-11': 'Tunis',
  'TN-12': 'Ariana',
  'TN-13': 'Ben Arous',
  'TN-14': 'La Manouba',
  'TN-21': 'Nabeul',
  'TN-22': 'Zaghouan',
  'TN-23': 'Bizerte',
  'TN-31': 'Béja',
  'TN-32': 'Jendouba',
  'TN-33': 'Le Kef',
  'TN-34': 'Siliana',
  'TN-41': 'Kairouan',
  'TN-42': 'Kasserine',
  'TN-43': 'Sidi Bouzid',
  'TN-51': 'Sousse',
  'TN-52': 'Monastir',
  'TN-53': 'Mahdia',
  'TN-61': 'Sfax',
  'TN-71': 'Gafsa',
  'TN-72': 'Tozeur',
  'TN-73': 'Kébili',
  'TN-81': 'Gabès',
  'TN-82': 'Médenine',
  'TN-83': 'Tataouine',
};

const stripAccents = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** The same text for spellings people mix up: accents, hyphens, hamza, taa marbuta, vowels. */
export function foldText(value: string): string {
  return stripAccents(value.replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا'))
    .replace(/[\u0653-\u0655]/g, '')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/[\s\-_'’]+/g, ' ')
    .trim();
}

interface City {
  fr: string;
  ar: string;
  en: string;
}
const cities: City[] = CITIES.map(([fr, ar, en]) => ({ fr, ar, en: en ?? stripAccents(fr) }));
const byKey = new Map(
  cities.flatMap((city) =>
    [city.fr, city.en, city.ar].map((name) => [foldText(name), city] as const),
  ),
);

/** A town's name in the reader's language; a name we do not know is shown as typed. */
export function cityName(city: string, locale: Locale): string;
export function cityName(city: string | null | undefined, locale: Locale): string | null;
export function cityName(city: string | null | undefined, locale: Locale): string | null {
  if (!city) return city ?? null;
  return byKey.get(foldText(city))?.[locale] ?? city;
}

/**
 * The town named in a sentence, in its French spelling, and the sentence
 * without it: "Hammam Lif" is no hammam. The longest name wins. Arabic may
 * stick a preposition to the name: "لتونس", "بالمرسى".
 */
export function cityIn(text: string): { city: string | null; rest: string } {
  const folded = ` ${foldText(text)} `;
  let best: { city: string; form: string } | null = null;
  for (const [name, city] of byKey) {
    const forms = /[\u0600-\u06ff]/.test(name)
      ? [name, ...['ل', 'ب', 'ف', 'و'].map((letter) => letter + name), name.replace(/^ال/, 'لل')]
      : [name];
    for (const form of forms) {
      if (form.length > (best?.form.length ?? 0) && folded.includes(` ${form} `)) {
        best = { city: city.fr, form };
      }
    }
  }
  return best
    ? { city: best.city, rest: folded.replace(` ${best.form} `, ' ').trim() }
    : { city: null, rest: folded.trim() };
}

/** Where a town is; null when we do not know it. */
export function cityPosition(city: string): { lat: number; lng: number } | null {
  const position = CITY_POSITIONS[byKey.get(foldText(city))?.fr ?? ''];
  return position ? { lat: position[0], lng: position[1] } : null;
}

/** The town closest to a point, in its French spelling: a way to say "around there" without the point. */
export function nearestCity({ lat, lng }: { lat: number; lng: number }): string {
  const shrink = Math.cos((lat * Math.PI) / 180);
  const far = ([townLat, townLng]: readonly [number, number]) =>
    (townLat - lat) ** 2 + ((townLng - lng) * shrink) ** 2;
  return Object.entries(CITY_POSITIONS).reduce((best, town) =>
    far(town[1]) < far(best[1]) ? town : best,
  )[0];
}

/** Every known name in one language, for suggestion lists. */
export function cityNames(locale: Locale): string[] {
  return cities.map((city) => city[locale]);
}

/** Every spelling of one town, so a search in one language finds the others. */
export function citySpellings(city: string): string[] {
  const known = byKey.get(foldText(city));
  return known ? [...new Set([known.fr, known.en, known.ar, city])] : [city];
}

/** Every spelling of the towns whose name contains the text (at least 2 letters). */
export function citiesMatching(text: string): string[] {
  const needle = foldText(text);
  if (needle.length < 2) return [];
  return [
    ...new Set(
      cities
        .filter((city) =>
          [city.fr, city.en, city.ar].some((name) => foldText(name).includes(needle)),
        )
        .flatMap((city) => [city.fr, city.en, city.ar]),
    ),
  ];
}
