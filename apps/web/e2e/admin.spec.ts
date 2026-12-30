import { expect, test } from '@playwright/test';

import {
  createPublishedHike,
  E2E_PASSWORD,
  enterCode,
  guestPage,
  signInWithPhone,
  signUpFresh,
} from './helpers';

/** ACC-03: an organizer asks for the badge and an admin gives it. */
test('an organizer gets the verified badge', async ({ page, browser }, info) => {
  test.setTimeout(180_000);
  const digits = `9${Math.floor(1_000_000 + Math.random() * 8_999_999)}`;
  const name = `Club vérifié ${Date.now().toString(36)}${info.project.name[0]}`;
  await page.goto('/fr/sign-up');
  await page.getByTestId('account-type-organizer').click();
  await page.locator('#phone').fill(digits);
  const since = Date.now() - 1000;
  await page.getByTestId('send-code').click();
  await enterCode(page, 'sms', `+216${digits}`, since);
  await page.getByTestId('setup-name').fill(name);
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
  await page.getByTestId('request-verification').click();
  await expect(page.getByTestId('request-verification')).toHaveCount(0);

  const { context, guest: admin } = await guestPage(browser, info);
  await signInWithPhone(admin, 'fr', '20000001');
  await admin.goto('/fr/admin');
  await admin.getByRole('link', { name: 'Chiffres clés' }).click();
  await expect(admin.getByTestId('kpi-bookings')).toContainText('150');
  await admin.goto('/fr/admin');
  await admin.getByRole('link', { name: 'Vérification des organisateurs' }).click();
  const item = admin.getByTestId('verification-item').filter({ hasText: name });
  await expect(item).toContainText(`+216${digits}`);
  await item.getByTestId('refuse').click();
  await expect(item.getByTestId('refuse-confirm')).toBeDisabled();
  await item.getByTestId('refuse-reason').fill('Ajoutez votre page Instagram');
  await item.getByTestId('refuse-confirm').click();
  await expect(item).toHaveCount(0);

  await page.reload();
  await expect(page.getByTestId('verification')).toContainText('Ajoutez votre page Instagram');
  await page.getByTestId('request-verification').click();
  await expect(page.getByTestId('request-verification')).toHaveCount(0);
  await admin.reload();
  await item.getByTestId('verify').click();
  await expect(item.getByTestId('verify')).toHaveCount(0);
  await context.close();
  await page.reload();
  await expect(page.getByTestId('organizer-name')).toBeVisible();
  await expect(page.getByTestId('verification')).toHaveCount(0);
});

/** ADM-01, TRS-01: a trip is featured, reported, taken off the site and put back. */
test('an admin features a trip, and answers a report about it', async ({ page, browser }, info) => {
  test.setTimeout(240_000);
  const title = `E2E À la une ${Date.now().toString(36)}${info.project.name[0]}`;
  await signInWithPhone(page, 'fr', '22000001');
  const { eventId, eventUrl } = await createPublishedHike(page, 'fr', { title });

  const { context, guest: admin } = await guestPage(browser, info);
  await signInWithPhone(admin, 'fr', '20000001');
  await admin.goto(`/fr/admin/events?q=${encodeURIComponent(title)}`);
  const event = admin.getByTestId('admin-event').filter({ hasText: title });
  await event.getByTestId('event-feature').click();
  await expect(event).toContainText('Ne plus mettre à la une');

  const { context: other, guest: member } = await guestPage(browser, info);
  await signUpFresh(member, 'Membre Test');
  await member.goto('/fr');
  await expect(member.getByRole('link', { name: new RegExp(title) }).first()).toContainText(
    'À la une',
  );
  await member.goto(eventUrl);
  await member.getByTestId('report-event').click();
  await member.getByTestId('report-reason-scam').click();
  await member.getByTestId('report-send').click();
  await expect(member.getByTestId('report-sent')).toBeVisible();

  await admin.goto('/fr/admin/reports');
  const report = admin.getByTestId('report-item').filter({ hasText: title });
  await expect(report).toContainText('Arnaque');
  await report.getByTestId('report-remove').click();
  await expect(report.getByTestId('report-restore')).toBeVisible();
  expect((await member.goto(eventUrl))!.status()).toBe(404);
  await page.goto(`/fr/organizer/events/${eventId}`);
  await expect(page.getByTestId('event-hidden')).toBeVisible();

  await report.getByTestId('report-restore').click();
  await expect(report.getByTestId('report-restore')).toHaveCount(0);
  expect((await member.goto(eventUrl))!.status()).toBe(200);
  await other.close();
  await context.close();
});
