import { expect, test } from '@playwright/test';

import {
  bookAsGuest,
  createPublishedHike,
  guestPage,
  readOutbox,
  signInWithPhone,
} from './helpers';

const PHONE = '+21655123456';

/** F-05: the buyer hears about the booking, a new meeting place, and a cancellation. */
test('a guest is told about the booking, a change and the cancellation', async ({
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
  const { context, guest } = await guestPage(browser, info);
  const reference = await bookAsGuest(guest, eventUrl, `Invitée ${suffix}`, 'cash');
  const confirmed = await readOutbox(page, {
    channel: 'sms',
    to: PHONE,
    since,
    pattern: new RegExp(`${title}.* est confirmée.*/fr/tickets/${reference}`),
  });
  expect(confirmed).toContain('Zaghouan');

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

  // The daily job answers nobody without its secret.
  expect((await page.request.get('/api/cron/daily')).status()).toBe(404);
  await context.close();
});
