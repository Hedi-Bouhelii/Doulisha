import { expect, test } from '@playwright/test';

import {
  bookAsGuest,
  createPublishedHike,
  E2E_PASSWORD,
  enterCode,
  guestPage,
  readOutbox,
} from './helpers';

/** WAP-02: an organizer proves a number, hears about a booking, then stops the alerts. */
test('an organizer gets a WhatsApp alert for a booking', async ({ page, browser }, info) => {
  test.setTimeout(240_000);
  // A new account and number each time: five codes a day at most.
  const digits = `9${Math.floor(1_000_000 + Math.random() * 8_999_999)}`;
  const suffix = `${Date.now().toString(36)}${info.project.name[0]}`;
  await page.goto('/fr/sign-up');
  await page.getByTestId('account-type-organizer').click();
  await page.locator('#phone').fill(digits);
  let since = Date.now() - 1000;
  await page.getByTestId('send-code').click();
  await enterCode(page, 'sms', `+216${digits}`, since);
  await expect(page).toHaveURL(/\/fr\/account\/setup/);
  await page.getByTestId('setup-name').fill(`Club ${suffix}`);
  await page.locator('#city').fill('Bizerte');
  await page.locator('#new-password').fill(E2E_PASSWORD);
  await page.getByTestId('setup-submit').click();
  await expect(page).toHaveURL(/\/fr\/organizer\/onboarding/);
  await page.getByTestId('profile-save').click();
  await page.getByTestId('org-category-outdoor').click();
  await page.getByTestId('profile-save').click();
  await page.getByTestId('org-d17').fill('22 123 456');
  await page.getByTestId('profile-save').click();
  await expect(page).toHaveURL(/\/fr\/organizer$/);

  await page.goto('/fr/organizer/profile');
  await page.getByTestId('whatsapp-phone').fill(digits);
  since = Date.now() - 1000;
  await page.getByTestId('whatsapp-submit').click();
  const code = await readOutbox(page, {
    channel: 'whatsapp',
    to: `+216${digits}`,
    since,
    pattern: /\d{6}/,
  });
  await page.getByTestId('whatsapp-code').fill(code === '000000' ? '000001' : '000000');
  await page.getByTestId('whatsapp-submit').click();
  await expect(page.getByTestId('whatsapp-alerts').getByRole('alert')).toBeVisible();
  await page.getByTestId('whatsapp-code').fill(code);
  await page.getByTestId('whatsapp-submit').click();
  await expect(page.getByTestId('whatsapp-number')).toHaveText(`+216${digits}`);
  await expect(page.getByTestId('alert-new_booking')).toBeChecked();
  await page.getByTestId('alert-evening').click();
  await expect(page.getByTestId('alert-evening')).not.toBeChecked();

  const title = `E2E WhatsApp ${suffix}`;
  const { eventId, eventUrl } = await createPublishedHike(page, 'fr', {
    title,
    registration: 'pay_at_door',
  });
  const { context, guest } = await guestPage(browser, info);
  since = Date.now() - 1000;
  await bookAsGuest(guest, eventUrl, `Invitée ${suffix}`, 'cash');
  await context.close();
  const alert = await readOutbox(page, {
    channel: 'whatsapp',
    to: `+216${digits}`,
    since,
    pattern: /Nouvelle réservation[\s\S]+/,
  });
  expect(alert).toContain(title);
  expect(alert).toContain(`Invitée ${suffix}`);
  expect(alert).toContain('1/20');
  expect(alert).toContain(`[fr/organizer/events/${eventId}]`);

  // The choice was kept; then the number is forgotten.
  await page.goto('/fr/organizer/profile');
  await expect(page.getByTestId('alert-evening')).not.toBeChecked();
  await page.getByTestId('whatsapp-unlink').click();
  await expect(page.getByTestId('whatsapp-phone')).toBeVisible();
});
