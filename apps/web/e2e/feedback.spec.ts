import { expect, test } from '@playwright/test';

import { guestPage, signInWithPhone, signUpFresh } from './helpers';

/** F-10: an organizer writes to the team, and an admin reads and closes the message. */
test('an organizer reports a problem and the team handles it', async ({
  page,
  browser,
}, testInfo) => {
  const message = `Le bouton ne répond pas ${Date.now()}`;
  // A new account each time: ten messages a day at most.
  await signUpFresh(page, 'Organisateur Test');
  await page.goto('/fr/organizer');
  await page.getByTestId('become-organizer').click();
  await page.waitForURL(/\/organizer\/onboarding/);
  await page.getByTestId('feedback-open').click();
  await expect(page.getByTestId('feedback-send')).toBeDisabled();
  await page.getByTestId('feedback-message').fill(message);
  await page.getByTestId('feedback-send').click();
  await expect(page.getByTestId('feedback-sent')).toBeVisible();

  const { context, guest: admin } = await guestPage(browser, testInfo);
  await signInWithPhone(admin, 'fr', '20000001');
  await admin.goto('/fr/admin/feedback');
  const item = admin.getByTestId('feedback-item').filter({ hasText: message });
  await expect(item).toContainText('/organizer');
  await item.getByTestId('feedback-done').click();
  await expect(item).toContainText('Traité');
  await context.close();
});

/** F-12: towns are shown in Arabic on Arabic pages, and an Arabic search finds them. */
test('towns are in Arabic on Arabic pages', async ({ page }) => {
  await page.goto('/ar/explore?q=' + encodeURIComponent('تونس'));
  await expect(page.locator('main')).toContainText('تونس');
  await expect(page.locator('main a[href*="/events/"]').first()).toBeVisible();
});
