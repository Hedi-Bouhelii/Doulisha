import { expect, test } from '@playwright/test';

import { signUpFresh } from './helpers';

/** DSC-06: a visitor keeps a trip, signs in at that moment, and finds it with a place. */
test('a trip and a place are kept, also when signing in on the way', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/fr/explore');
  await page.locator('a[href*="/fr/events/"]').first().click();
  await page.waitForURL(/\/fr\/events\/[^/]+$/);
  const trip = page.url();
  const title = await page.getByRole('heading', { level: 1 }).textContent();
  await page.getByTestId('favorite').click();
  await page.waitForURL(/sign-in\?next=/);

  await signUpFresh(page, 'Membre Favoris');
  await page.goto(trip);
  await expect(page.getByText('Ajouté aux favoris')).toBeVisible();
  await expect(page.getByTestId('favorite')).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/fr/plan?do=culture&act=museum&skip=when,who&area=Tunis');
  await page.getByTestId('planner-place').first().getByTestId('place-link').click();
  await page.waitForURL(/\/fr\/places\//);
  const place = await page.getByRole('heading', { level: 1 }).textContent();
  await page.getByTestId('favorite').click();
  await expect(page.getByTestId('favorite')).toHaveText('Retirer des favoris');
  // The button waits for the server; leaving earlier would lose the change.
  await expect(page.getByTestId('favorite')).toBeEnabled();

  await page.goto('/fr/favorites');
  await expect(page.getByTestId('favorite-trip')).toContainText(title!);
  await expect(page.getByTestId('favorite-place')).toContainText(place!);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByTestId('favorite-place').getByTestId('place-link').click();
  await page.waitForURL(/\/fr\/places\//);
  await page.getByTestId('favorite').click();
  await expect(page.getByTestId('favorite')).toHaveText('Ajouter aux favoris');
  await expect(page.getByTestId('favorite')).toBeEnabled();
  await page.goto('/fr/favorites');
  await expect(page.getByTestId('favorite-place')).toHaveCount(0);
  await expect(page.getByTestId('favorite-trip')).toHaveCount(1);
});
