import 'server-only';

import type { BuyerNotice, FollowNews, TripInvite } from '@doulisha/api';
import { cityName, formatEventDateTime, formatPrice, getDirection } from '@doulisha/i18n';
import {
  createMissingSender,
  createResendSender,
  mockEmailSender,
  mockSmsSender,
  renderEmailHtml,
  type EmailSender,
  type SmsSender,
} from '@doulisha/notifications';
import { getTranslations } from 'next-intl/server';
import QRCode from 'qrcode';

import { getServerEnv } from '@/env';

interface Senders {
  sms: SmsSender;
  email: EmailSender;
  /** Channels that really reach people: a provider, or the dev outbox outside production. */
  delivers: { sms: boolean; email: boolean };
}

let senders: Senders | undefined;

/** SMS and e-mail (F-05): real providers when configured, the dev outbox in development. */
export function getSenders(): Senders {
  if (senders) return senders;
  const env = getServerEnv();
  const live = env.NODE_ENV === 'production';
  const resend = env.RESEND_API_KEY && env.EMAIL_FROM && env.EMAIL_PROVIDER === 'resend';
  senders = {
    // No SMS provider yet (founder-actions.md).
    sms: live ? createMissingSender('sms') : mockSmsSender,
    email: resend
      ? createResendSender({ apiKey: env.RESEND_API_KEY!, from: env.EMAIL_FROM! })
      : live
        ? createMissingSender('email')
        : mockEmailSender,
    delivers: { sms: !live, email: Boolean(resend) || !live },
  };
  return senders;
}

/** Where a sign-in code can be delivered (J1): the forms offer nothing else. */
export function codeMethods(): ('phone' | 'email')[] {
  const { sms, email } = getSenders().delivers;
  return [...(sms ? (['phone'] as const) : []), ...(email ? (['email'] as const) : [])];
}

/**
 * Buyer messages (F-05, ADR 0018) in the language of the booking, on every
 * channel that works and the buyer gave. The e-mail carries the QR codes: a
 * guest who booked without an account can only open the ticket page in the
 * browser they booked with.
 */
export async function sendBuyerNotice(notice: BuyerNotice, appUrl: string) {
  const { locale } = notice;
  const t = await getTranslations({ locale, namespace: 'Notify' });
  const tReasons = await getTranslations({ locale, namespace: 'Payments.reasons' });
  const amount = notice.amountMillimes ?? 0;
  // Names and references written in Latin letters keep their order inside Arabic.
  const own = (text: string) =>
    getDirection(locale) === 'rtl' && text ? `\u2068${text}\u2069` : text;
  const values = {
    reference: own(notice.reference),
    event: own(notice.eventTitle),
    amount: formatPrice(amount, locale),
    reason: notice.reason ? tReasons(notice.reason as 'other') : '',
    note: own(notice.note ?? ''),
    when: formatEventDateTime(notice.startsAt, locale),
    place: own(notice.place),
    deadline: notice.deadline ? formatEventDateTime(notice.deadline, locale) : '',
  };
  const kind =
    notice.kind === 'event_cancelled' && amount > 0 ? 'event_cancelled_refund' : notice.kind;
  const text = t(kind, values).trim();
  const url = `${appUrl}/${locale}/tickets/${notice.reference}`;
  const { sms, email, delivers } = getSenders();

  const sending: Promise<void>[] = [];
  if (notice.to.phone && delivers.sms) {
    sending.push(sms.send({ to: notice.to.phone, body: notice.hasPage ? `${text} ${url}` : text }));
  }
  if (notice.to.email && delivers.email) {
    sending.push(sendEmail(notice.to.email));
  }
  const results = await Promise.allSettled(sending);
  const failures = results.flatMap((r) => (r.status === 'rejected' ? [r.reason as Error] : []));
  for (const failure of failures) console.error('Buyer message:', failure.message);
  // One channel is enough; trying again would repeat the message there.
  if (sending.length > 0 && failures.length === sending.length) throw failures[0]!;

  async function sendEmail(to: string) {
    const subject = t(`${kind}Subject`, values);
    const withCodes = ['booking_confirmed', 'payment_confirmed', 'reminder'].includes(kind);
    const images = await Promise.all(
      (withCodes ? notice.tickets : []).map(async (ticket, i) => ({
        id: `qr-${i + 1}`,
        caption: `${ticket.fullName} · ${ticket.ticketCode}`,
        png: await QRCode.toBuffer(ticket.ticketCode, { width: 440, margin: 2 }),
      })),
    );
    await email.send({
      to,
      subject,
      text: `${text}\n\n${images.map((i) => i.caption).join('\n')}${notice.hasPage ? `\n\n${t('open')}: ${url}` : ''}`,
      html: renderEmailHtml({
        locale,
        dir: getDirection(locale),
        title: subject,
        text,
        images,
        ...(notice.hasPage ? { button: { label: t('open'), url } } : {}),
      }),
      images: images.map(({ id, png }) => ({ id, png })),
    });
  }
}

/** SOC-01: new trips of the organizers a member follows, with a link that stops these e-mails. */
export async function sendFollowNews(news: FollowNews, appUrl: string, stopQuery: string) {
  const { locale, trips } = news;
  const t = await getTranslations({ locale, namespace: 'FollowNews' });
  const count = trips.length + news.more;
  const subject = t('subject', { count, organizer: trips[0]?.organizer ?? '' });
  const intro = t('intro', { count });
  const more = news.more > 0 ? t('more', { count: news.more }) : null;
  const links = trips.map((trip) => ({
    label: trip.title,
    detail: [
      trip.organizer,
      formatEventDateTime(trip.startsAt, locale),
      cityName(trip.city, locale),
    ]
      .filter(Boolean)
      .join(' · '),
    url: `${appUrl}/${locale}/events/${trip.slug}`,
  }));
  const feed = { label: t('open'), url: `${appUrl}/${locale}/feed` };
  const stop = { label: t('stop'), url: `${appUrl}/${locale}/unsubscribe?${stopQuery}` };
  await getSenders().email.send({
    to: news.to,
    subject,
    text: [
      intro,
      ...links.map((link) => `${link.label}\n${link.detail}\n${link.url}`),
      ...(more ? [more] : []),
      `${feed.label}: ${feed.url}`,
      `${t('why')}\n${stop.label}: ${stop.url}`,
    ].join('\n\n'),
    html: renderEmailHtml({
      locale,
      dir: getDirection(locale),
      title: subject,
      text: [intro, more].filter(Boolean).join(' '),
      links,
      button: feed,
      footer: { text: t('why'), ...stop },
    }),
    unsubscribeUrl: `${appUrl}/api/unsubscribe?${stopQuery}`,
  });
}

/** PRT-06: an organizer invites someone who came before and agreed, with a link that stops them. */
export async function sendTripInvite(invite: TripInvite, appUrl: string, stopQuery: string) {
  const { locale, trip, note } = invite;
  const t = await getTranslations({ locale, namespace: 'PastPeople' });
  // Names in Latin letters keep their order inside Arabic; subjects stay plain.
  const organizer =
    getDirection(locale) === 'rtl' ? `\u2068${invite.organizer.name}\u2069` : invite.organizer.name;
  const subject = t('mailSubject', { organizer: invite.organizer.name, title: trip.title });
  const intro = t('mailIntro', { organizer });
  const url = `${appUrl}/${locale}/events/${trip.slug}`;
  const detail = [formatEventDateTime(trip.startsAt, locale), cityName(trip.city, locale)]
    .filter(Boolean)
    .join(' · ');
  const why = t('mailWhy', { organizer });
  const stop = { label: t('mailStop'), url: `${appUrl}/${locale}/unsubscribe?${stopQuery}` };
  const words = note ? `${intro}\n\n« ${note} »` : intro;
  await getSenders().email.send({
    to: invite.to,
    subject,
    text: [words, `${trip.title}\n${detail}\n${url}`, `${why}\n${stop.label}: ${stop.url}`].join(
      '\n\n',
    ),
    html: renderEmailHtml({
      locale,
      dir: getDirection(locale),
      title: subject,
      text: words,
      links: [{ label: trip.title, detail, url }],
      button: { label: t('mailOpen'), url },
      footer: { text: why, ...stop },
    }),
    unsubscribeUrl: `${appUrl}/api/unsubscribe?${stopQuery}`,
  });
}
