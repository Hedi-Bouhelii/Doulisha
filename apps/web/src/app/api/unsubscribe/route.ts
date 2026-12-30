import { setNewsEmails, stopContact } from '@doulisha/api';
import { hasLocale } from 'next-intl';

import { routing } from '@/i18n/routing';
import { getDb } from '@/server/db';
import { derivedSecret } from '@/server/deps';
import { readUnsubscribe } from '@/server/unsubscribe';

/**
 * SOC-01, PRT-06: stops e-mails about new trips, or one organizer's invitations, from the button of a mail app
 * (RFC 8058) or from our page. Only POST: mail apps open links on their own.
 */
export async function POST(request: Request) {
  const query = new URL(request.url).searchParams;
  const link = readUnsubscribe(query, derivedSecret('unsubscribe'));
  if (!link) return new Response('Not found', { status: 404 });
  if (link.organizerId) await stopContact(getDb(), link.userId, link.organizerId);
  else await setNewsEmails(getDb(), link.userId, false);
  const page = query.get('page');
  return hasLocale(routing.locales, page)
    ? new Response(null, {
        status: 303,
        headers: { location: `/${page}/unsubscribe?done=${link.organizerId ? 'organizer' : '1'}` },
      })
    : new Response('OK');
}
