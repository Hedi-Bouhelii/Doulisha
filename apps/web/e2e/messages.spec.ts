import { expect, test } from '@playwright/test';

import {
  bookAsGuest,
  createPublishedHike,
  guestPage,
  readOutbox,
  signInWithPhone,
} from './helpers';

const PHONE = '+21655123456';

/** F-05: the buyer hears about the booking and a new meeting place. */
test('a guest hears about the booking, a new place, and the organizer’s message (J4)', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const suffix = `${Date.now().toString(36)}${info.project.name[0]}`;
  const title = `E2E messages ${suffix}`;
  await signInWithPhone(page, 'fr', '22000001');
  const { eventId, eventUrl } = await createPublishedHike(page, 'fr', {
    title,
    registration: 'pay_at_door',
  });

  let since = Date.now() - 1000;
  const email = `e2e-${suffix}@test.doulisha.invalid`;
  const { context, guest } = await guestPage(browser, info);
  const reference = await bookAsGuest(guest, eventUrl, `Invitée ${suffix}`, 'cash', email);
  const confirmed = await readOutbox(page, {
    channel: 'sms',
    to: PHONE,
    since,
    pattern: new RegExp(`${title}.* est confirmée.*/fr/tickets/${reference}`),
  });
  expect(confirmed).toContain('Zaghouan');
  // J3: the confirmation arrives by e-mail with the booking reference.
  await readOutbox(page, { channel: 'email', to: email, since, pattern: new RegExp(reference) });

  // Nothing to announce yet; a new city makes the notice appear.
  await page.goto(`/fr/organizer/events/${eventId}`);
  await expect(page.getByTestId('present-count')).toBeVisible();
  await expect(page.getByTestId('change-notice')).toHaveCount(0);
  await page.goto(`/fr/organizer/events/${eventId}/edit`);
  await page.getByTestId('wizard-next').click();
  await page.getByTestId('wizard-city').fill('Nabeul');
  await expect(page.getByTestId('wizard-saved')).toBeVisible();
  await page.goto(`/fr/organizer/events/${eventId}`);
  since = Date.now() - 1000;
  await page.getByTestId('announce-change').click();
  await expect(page.getByTestId('change-notice')).toHaveCount(0);
  await readOutbox(page, { channel: 'sms', to: PHONE, since, pattern: /a changé.*Nabeul/ });

  // J4: a message to everyone, then the participants' WhatsApp group.
  await page.reload();
  await page.getByTestId('message-attendees').click();
  const text = `Rendez-vous à 7 h ${suffix}`;
  await page.getByTestId('broadcast-text').fill(text);
  since = Date.now() - 1000;
  await page.getByTestId('broadcast-send').click();
  await expect(page.getByTestId('broadcast-result')).toContainText('1');
  await readOutbox(page, { channel: 'sms', to: PHONE, since, pattern: new RegExp(text) });

  await page.goto(`/fr/organizer/events/${eventId}/edit`);
  await page.getByTestId('wizard-next').click();
  const group = page.getByTestId('wizard-whatsapp-group');
  await group.fill('https://example.com/groupe');
  await expect(page.locator('#whatsapp-group-error')).toBeVisible();
  await group.fill('https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv');
  await expect(page.getByTestId('wizard-saved')).toBeVisible();
  await guest.reload();
  await expect(guest.getByTestId('whatsapp-group')).toHaveAttribute(
    'href',
    'https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv',
  );

  // The daily job answers nobody without its secret.
  expect((await page.request.get('/api/cron/daily')).status()).toBe(404);
  await context.close();
});
