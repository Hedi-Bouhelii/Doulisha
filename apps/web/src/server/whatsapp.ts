import 'server-only';

import type { ServiceDeps } from '@doulisha/api';
import { formatEventDateTime, formatPrice } from '@doulisha/i18n';
import {
  createWhatsAppSender,
  mockWhatsAppSender,
  type WhatsAppMessage,
  type WhatsAppSender,
} from '@doulisha/notifications';
import { getTranslations } from 'next-intl/server';

import type { ServerEnv } from '@/env';
import { writeWhatsAppAnswer } from '@/lib/whatsapp-answer';

/**
 * WAP-01: what the webhook needs to trust a call, or null while it is not set
 * up. With the dev outbox, fixed values stand in for Meta's.
 */
export function whatsappWebhook(env: ServerEnv) {
  if (env.WHATSAPP_ENABLED !== 'true') return null;
  if (env.WHATSAPP_APP_SECRET && env.WHATSAPP_VERIFY_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID) {
    return {
      appSecret: env.WHATSAPP_APP_SECRET,
      verifyToken: env.WHATSAPP_VERIFY_TOKEN,
      phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
    };
  }
  if (env.NODE_ENV === 'production' || env.WHATSAPP_TOKEN) return null;
  return { appSecret: 'dev', verifyToken: 'dev', phoneNumberId: 'dev' };
}

/**
 * WAP-02 behind WHATSAPP_ENABLED (D7): the Cloud API with its two keys, the
 * dev outbox without them in development, and nothing at all on a live site
 * that is not set up.
 */
export function whatsappDeps(env: ServerEnv): ServiceDeps['whatsapp'] {
  if (env.WHATSAPP_ENABLED !== 'true') return undefined;
  let sender: WhatsAppSender;
  if (env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID) {
    sender = createWhatsAppSender({
      token: env.WHATSAPP_TOKEN,
      phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
    });
  } else if (env.NODE_ENV !== 'production') {
    sender = mockWhatsAppSender;
  } else {
    console.warn('WhatsApp is on, but WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID is missing.');
    return undefined;
  }
  return {
    sendCode: (code) => sender.sendCode(code),
    async sendAnswer({ to, locale, answer }) {
      const t = await getTranslations({ locale, namespace: 'WhatsAppAnswers' });
      const appUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
      await sender.reply({ to, ...writeWhatsAppAnswer(answer, { t, locale, appUrl }) });
    },
    async sendAlert({ to, locale, eventId, eventTitle, ...alert }) {
      const t = await getTranslations({ locale, namespace: 'WhatsApp' });
      const page = `${locale}/organizer/events/${eventId}`;
      const message = (): Pick<WhatsAppMessage, 'template' | 'values' | 'path'> => {
        switch (alert.kind) {
          case 'new_booking':
            return {
              template: 'doulisha_new_booking',
              values: [
                eventTitle,
                alert.buyer,
                String(alert.places),
                t(`booking.${alert.status}`),
                alert.fill,
              ],
              path: page,
            };
          case 'receipt':
            return {
              template: 'doulisha_receipt',
              values: [eventTitle, alert.buyer, formatPrice(alert.amountMillimes, locale)],
              path: `${locale}/organizer/payments`,
            };
          case 'event_full':
            return {
              template: 'doulisha_event_full',
              values: [eventTitle, String(alert.places)],
              path: page,
            };
          case 'cancellation':
            return {
              template: 'doulisha_cancellation',
              values: [eventTitle, alert.buyer, String(alert.places), alert.fill],
              path: page,
            };
          case 'evening':
            return {
              template: 'doulisha_evening',
              values: [
                eventTitle,
                formatEventDateTime(alert.startsAt, locale),
                String(alert.confirmed),
                String(alert.waiting),
              ],
              path: page,
            };
        }
      };
      await sender.send({ to, locale, ...message() });
    },
  };
}
