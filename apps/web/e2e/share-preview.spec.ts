import { expect, type Page, test } from '@playwright/test';

/** F-06: what WhatsApp, Facebook, Messenger and Instagram read from a link. */
async function preview(page: Page) {
  const meta = async (property: string) =>
    (await page.locator(`meta[property="${property}"]`).first().getAttribute('content')) ?? '';
  const image = new URL(await meta('og:image'));
  const response = await page.request.get(`${image.pathname}${image.search}`);
  expect(response.headers()['content-type']).toBe('image/jpeg');
  const bytes = await response.body();
  expect(bytes.byteLength).toBeGreaterThan(5_000);
  expect(bytes.byteLength).toBeLessThan(300 * 1024);
  expect(await meta('og:image:width')).toBe('1200');
  return { title: await meta('og:title'), description: await meta('og:description') };
}

test('every kind of page has a title, a text and a light image to share', async ({ page }) => {
  await page.goto('/fr');
  expect((await preview(page)).title).toContain('Doulisha');

  await page.goto('/ar/explore');
  expect((await preview(page)).title).not.toBe('');

  const event = page.locator('a[href*="/ar/events/"]').first();
  await page.goto((await event.getAttribute('href'))!);
  const shared = await preview(page);
  expect(shared.title).toBe((await page.locator('h1').first().innerText()).trim());
  expect(shared.description).not.toBe('');

  const organizer = page.locator('a[href*="/ar/organizers/"]').first();
  await page.goto((await organizer.getAttribute('href'))!);
  expect((await preview(page)).title).toBe((await page.locator('h1').first().innerText()).trim());
});
