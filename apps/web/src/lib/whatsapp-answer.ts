import type { WhatsAppAnswer, WhatsAppEvent } from '@doulisha/api';
import { formatEventDateTime, formatPrice, type Locale } from '@doulisha/i18n';
import type { WhatsAppReply } from '@doulisha/notifications';
import type { getTranslations } from 'next-intl/server';

type Translate = Awaited<ReturnType<typeof getTranslations<'WhatsAppAnswers'>>>;

const TOOLS = ['summary', 'unpaid', 'pickup'] as const;
/** WhatsApp takes 4096 characters: the rest of a long list is on the page. */
const LIST_MAX = 3500;

/** A name typed by someone else stays on its line and does not change the style of ours. */
const plain = (text: string) =>
  text
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** WAP-03: the answer in words. Every figure comes from the service (W3). */
export function writeWhatsAppAnswer(
  answer: WhatsAppAnswer,
  { t, locale, appUrl }: { t: Translate; locale: Locale; appUrl: string },
): Omit<WhatsAppReply, 'to'> {
  const url = (path: string) => `${appUrl}/${locale}${path}`;
  const page = (event: WhatsAppEvent) => url(`/organizer/events/${event.id}`);
  const day = (event: WhatsAppEvent) => formatEventDateTime(event.startsAt, locale);
  const head = (event: WhatsAppEvent) => [`*${plain(event.title)}*`, day(event)];
  const tools = (event?: WhatsAppEvent, but?: string) =>
    TOOLS.filter((tool) => tool !== but).map((tool) => ({
      id: event ? `${tool}:${event.id}` : tool,
      title: t(`tools.${tool}`),
    }));
  /** Lines while they fit, then how many of the `counted` ones are left out. */
  const fit = (lines: { text: string; counted: boolean }[]) => {
    let length = 0;
    const kept = lines.findIndex(({ text }) => (length += text.length + 1) > LIST_MAX);
    if (kept < 0) return lines.map(({ text }) => text);
    const left = lines.slice(kept).filter(({ counted }) => counted).length;
    return [...lines.slice(0, kept).map(({ text }) => text), t('more', { count: left })];
  };

  switch (answer.kind) {
    case 'unknown_number':
      return { body: t('unknownNumber', { url: url('/organizer/profile') }) };
    case 'too_many':
      return { body: t('tooMany', { url: url('/organizer') }) };
    case 'no_trip':
      return { body: t('noTrip', { url: url('/organizer/events/new') }) };
    case 'menu':
    case 'other':
      return { body: t(answer.kind), buttons: tools() };
    case 'help': {
      const path =
        answer.topic === 'create'
          ? '/organizer/events/new'
          : answer.topic === 'payments'
            ? '/organizer/payments'
            : '/organizer';
      return { body: t(`help.${answer.topic ?? 'general'}`, { url: url(path) }) };
    }
    case 'choose':
      return {
        body: [
          t(answer.missed ? 'missed' : 'chooseTrip'),
          ...(answer.more > 0
            ? [t('moreTrips', { count: answer.more, url: url('/organizer') })]
            : []),
        ].join('\n'),
        list: {
          button: t('choose'),
          rows: answer.events.map((event) => ({
            id: `${answer.tool}:${event.id}`,
            title: plain(event.title),
            description: day(event),
          })),
        },
      };
    case 'summary':
      return {
        body: [
          ...head(answer.event),
          '',
          answer.capacity === null
            ? t('booked', { count: answer.placesTaken })
            : t('bookedOf', { taken: answer.placesTaken, capacity: answer.capacity }),
          t('confirmed', { count: answer.confirmed }),
          ...(answer.held > 0 ? [t('held', { count: answer.held })] : []),
          ...(answer.waitlisted > 0 ? [t('waitlisted', { count: answer.waitlisted })] : []),
          ...(answer.dueMillimes > 0
            ? [t('due', { amount: formatPrice(answer.dueMillimes, locale) })]
            : []),
          '',
          page(answer.event),
        ].join('\n'),
        buttons: tools(answer.event, 'summary'),
      };
    case 'unpaid':
      return {
        body: [
          ...head(answer.event),
          '',
          ...(answer.orders.length === 0
            ? [t('allPaid')]
            : [
                t('unpaid', {
                  count: answer.orders.length,
                  amount: formatPrice(answer.dueMillimes, locale),
                }),
                ...fit(
                  answer.orders.map((order) => ({
                    counted: true,
                    text: [
                      `- ${plain(order.name)}`,
                      ...(order.people > 1 ? [t('people', { count: order.people })] : []),
                      formatPrice(order.dueMillimes, locale),
                      ...(order.receipt ? [t('receipt')] : []),
                    ].join(' · '),
                  })),
                ),
              ]),
          '',
          page(answer.event),
        ].join('\n'),
      };
    case 'pickup': {
      const total = answer.points.reduce((sum, point) => sum + point.people.length, 0);
      return {
        body: [
          ...head(answer.event),
          '',
          ...(total === 0
            ? [t('nobody')]
            : [
                t('coming', { count: total }),
                ...fit(
                  answer.points.flatMap((point) => [
                    {
                      counted: false,
                      text: `\n*${point.name ? plain(point.name) : t('noPoint')}* (${point.people.length})`,
                    },
                    ...point.people.map((name, index) => ({
                      counted: true,
                      text: `${index + 1}. ${plain(name)}`,
                    })),
                  ]),
                ),
              ]),
          '',
          page(answer.event),
        ].join('\n'),
      };
    }
  }
}
