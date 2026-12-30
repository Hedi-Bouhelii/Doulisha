/**
 * WAP-02: the message templates to submit to Meta, word for word
 * (docs/whatsapp-templates.md is made from them). WhatsApp only delivers a
 * message we start when its template is approved, so a change here means a new
 * approval. Meta refuses a text that starts or ends with a variable.
 */
export type WhatsAppLocale = 'ar' | 'fr' | 'en';

export interface WhatsAppTemplate {
  /** What each {{n}} is, for Meta's reviewers and for the caller. */
  variables: readonly string[];
  body: Record<WhatsAppLocale, string>;
  /** Text of the button that opens a page of the site. */
  button: Record<WhatsAppLocale, string>;
}

const OPEN = { fr: 'Ouvrir l’événement', en: 'Open the event', ar: 'فتح الفعالية' };

export const whatsappTemplates = {
  doulisha_new_booking: {
    variables: ['event', 'buyer', 'places', 'status', 'places taken'],
    body: {
      fr: 'Nouvelle réservation pour {{1}}.\nNom : {{2}}\nPlaces : {{3}}\nÉtat : {{4}}\nRemplissage : {{5}} places prises.',
      en: 'New booking for {{1}}.\nName: {{2}}\nPlaces: {{3}}\nStatus: {{4}}\nSo far: {{5}} places taken.',
      ar: 'حجز جديد في {{1}}.\nالاسم: {{2}}\nالأماكن: {{3}}\nالحالة: {{4}}\nالمجموع: {{5}} من الأماكن المحجوزة.',
    },
    button: OPEN,
  },
  doulisha_receipt: {
    variables: ['event', 'buyer', 'amount'],
    body: {
      fr: 'Un reçu de paiement est à vérifier pour {{1}}.\nNom : {{2}}\nMontant attendu : {{3}}.\nLa place est gardée en attendant votre réponse.',
      en: 'A payment receipt is waiting for you, for {{1}}.\nName: {{2}}\nAmount due: {{3}}.\nThe place is kept until you answer.',
      ar: 'وصل دفع ينتظر مراجعتك في {{1}}.\nالاسم: {{2}}\nالمبلغ المنتظر: {{3}}.\nالمكان محفوظ إلى حين إجابتك.',
    },
    button: { fr: 'Vérifier le reçu', en: 'Check the receipt', ar: 'مراجعة الوصل' },
  },
  doulisha_event_full: {
    variables: ['event', 'places'],
    body: {
      fr: 'Bonne nouvelle : {{1}} est complet, avec {{2}} places prises.',
      en: 'Good news: {{1}} is full, with {{2}} places taken.',
      ar: 'خبر سار: اكتمل العدد في {{1}}، مع {{2}} من الأماكن المحجوزة.',
    },
    button: OPEN,
  },
  doulisha_cancellation: {
    variables: ['event', 'buyer', 'places', 'places taken'],
    body: {
      fr: 'Une réservation a été annulée pour {{1}}.\nNom : {{2}}\nPlaces libérées : {{3}}\nIl reste {{4}} places prises.',
      en: 'A booking was cancelled for {{1}}.\nName: {{2}}\nPlaces freed: {{3}}\nThere are now {{4}} places taken.',
      ar: 'تم إلغاء حجز في {{1}}.\nالاسم: {{2}}\nالأماكن المحررة: {{3}}\nبقي {{4}} من الأماكن المحجوزة.',
    },
    button: OPEN,
  },
  doulisha_evening: {
    variables: ['event', 'date and time', 'confirmed places', 'places waiting for payment'],
    body: {
      fr: 'C’est demain : {{1}}, {{2}}.\nPlaces confirmées : {{3}}\nEn attente de paiement : {{4}}\nLa liste des participants est prête.',
      en: 'It is tomorrow: {{1}}, {{2}}.\nConfirmed places: {{3}}\nWaiting for payment: {{4}}\nYour participant list is ready.',
      ar: 'الموعد غدا: {{1}}، {{2}}.\nالأماكن المؤكدة: {{3}}\nفي انتظار الدفع: {{4}}\nقائمة المشاركين جاهزة.',
    },
    button: { fr: 'Voir la liste', en: 'See the list', ar: 'عرض القائمة' },
  },
} as const satisfies Record<string, WhatsAppTemplate>;

export type WhatsAppTemplateName = keyof typeof whatsappTemplates;

/** Authentication template: Meta writes its text, we only choose its name. */
export const WHATSAPP_CODE_TEMPLATE = 'doulisha_code';

/** Meta refuses line breaks, tabs, runs of spaces and empty values in a variable. */
export function templateValue(value: string): string {
  const text = value.replace(/\s+/g, ' ').trim();
  return (text.length > 100 ? `${text.slice(0, 99)}…` : text) || '-';
}

/** The message as people read it, for the dev outbox. */
export function renderWhatsAppTemplate(
  name: WhatsAppTemplateName,
  locale: WhatsAppLocale,
  values: readonly string[],
): string {
  return whatsappTemplates[name].body[locale].replace(
    /\{\{(\d+)\}\}/g,
    (_, n: string) => values[Number(n) - 1] ?? '',
  );
}
