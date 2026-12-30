import { expect, test } from '@playwright/test';

/** Radix components set their own direction: they must follow the page's. */
test('tabs read right to left in Arabic, and left to right in French', async ({ page }) => {
  for (const [locale, direction] of [
    ['ar', 'rtl'],
    ['fr', 'ltr'],
  ] as const) {
    await page.goto(`/${locale}/events/randonnee-foret-ain-draham`);
    const panel = page.getByRole('tabpanel');
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((node) => getComputedStyle(node).direction)).toBe(direction);
  }
});
