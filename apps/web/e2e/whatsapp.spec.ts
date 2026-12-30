import { createHmac } from 'node:crypto';

import { expect, test, type Page } from '@playwright/test';

import {
  bookAsGuest,
  createPublishedHike,
  E2E_PASSWORD,
  enterCode,
  guestPage,
  readOutbox,
} from './helpers';

/** A message as Meta delivers it. Without its keys, the site trusts the secret "dev" (server/whatsapp.ts). */
async function writeToDoulisha(
  page: Page,
  from: string,
  message: { text: string } | { tap: string },
  secret = 'dev',
) {
  const body = JSON.stringify({
    object: 'whatsapp_business_account',
    entry: [
      {
        changes: [
          {
            field: 'messages',
            value: {
              metadata: { phone_number_id: 'dev' },
              messages: [
                {
                  from: from.replace('+', ''),
                  id: `wamid.${Date.now()}.${Math.random()}`,
                  timestamp: String(Math.floor(Date.now() / 1000)),
                  ...('tap' in message
                    ? {
                        type: 'interactive',
                        interactive: { type: 'button_reply', button_reply: { id: message.tap } },
                      }
                    : { type: 'text', text: { body: message.text } }),
                },
              ],
            },
          },
        ],
      },
    ],
  });
  const response = await page.request.post('/api/whatsapp', {
    headers: {
      'content-type': 'application/json',
      'x-hub-signature-256': `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`,
    },
    data: body,
  });
  return response.status();
}

/** WAP-01: only Meta's calls are read, and an unknown number gets one line (W1). */
test('WhatsApp questions need a signed call and a linked number', async ({ page }) => {
  const check = (token: string) =>
    page.request.get(
      `/api/whatsapp?hub.mode=subscribe&hub.challenge=1158201444&hub.verify_token=${token}`,
    );
  expect(await (await check('dev')).text()).toBe('1158201444');
  expect((await check('other')).status()).toBe(404);

  const stranger = `+2165${Math.floor(1_000_000 + Math.random() * 8_999_999)}`;
  expect(await writeToDoulisha(page, stranger, { text: 'salut' }, 'forged')).toBe(401);
  const since = Date.now() - 1000;
  expect(await writeToDoulisha(page, stranger, { text: 'Combien de confirmés ?' })).toBe(200);
  const answer = await readOutbox(page, {
    channel: 'whatsapp',
    to: stranger,
    since,
    pattern: /[\s\S]+/,
  });
  expect(answer).toContain('n’est pas encore relié');
  expect(answer).toContain('/fr/organizer/profile');
});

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

  // WAP-03: the same number can ask, by writing or by tapping (W3).
  since = Date.now();
  expect(await writeToDoulisha(page, `+216${digits}`, { text: 'chhal confirmé?' })).toBe(200);
  const summary = await readOutbox(page, {
    channel: 'whatsapp',
    to: `+216${digits}`,
    since,
    pattern: /[\s\S]+/,
  });
  expect(summary).toContain(title);
  expect(summary).toContain('Places réservées : 1 sur 20');
  expect(summary).toContain('Confirmés : 1');
  since = Date.now();
  await writeToDoulisha(page, `+216${digits}`, { tap: `unpaid:${eventId}` });
  const unpaid = await readOutbox(page, {
    channel: 'whatsapp',
    to: `+216${digits}`,
    since,
    pattern: /[\s\S]+/,
  });
  expect(unpaid).toContain('1 réservation à payer');
  expect(unpaid).toContain(`Invitée ${suffix}`);

  // The choice was kept; then the number is forgotten.
  await page.goto('/fr/organizer/profile');
  await expect(page.getByTestId('alert-evening')).not.toBeChecked();
  await page.getByTestId('whatsapp-unlink').click();
  await expect(page.getByTestId('whatsapp-phone')).toBeVisible();
});
