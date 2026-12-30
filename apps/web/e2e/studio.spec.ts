import { expect, test } from '@playwright/test';

import { createPublishedHike, guestPage, signInWithPhone } from './helpers';

/** STU-01, STU-02: a poster with the organizer's own words, and captions to paste. */
test('an organizer makes a poster and a caption from an event', async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(150_000);
  await signInWithPhone(page, 'fr', '22000001');
  const title = `E2E Studio ${Date.now().toString(36)}`;
  const { eventId } = await createPublishedHike(page, 'fr', { title });

  await page.goto(`/fr/organizer/events/${eventId}`);
  await page.getByTestId('open-studio').click();
  await expect(page.getByTestId('poster-text-title')).toHaveValue(title);
  const preview = page.getByTestId('poster-preview');
  await expect(preview).toHaveAttribute('data-ready', 'true');

  // The image follows the words, the design and the format.
  const drawn = page.waitForResponse(
    (response) => response.url().includes('/poster?') && response.url().includes('Places+en+or'),
  );
  await page.getByTestId('poster-format-story').click();
  await page.getByTestId('poster-template-card').click();
  await page.getByTestId('poster-text-line').fill('Places en or');
  const response = await drawn;
  expect(response.headers()['content-type']).toBe('image/jpeg');
  expect(response.url()).toContain('format=story');
  await expect(preview).toHaveAttribute('data-ready', 'true');
  const size = await preview
    .locator('img')
    .evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
  expect(size).toEqual([1080, 1920]);
  const download = page.waitForEvent('download');
  await page.getByTestId('poster-download').click();
  expect((await download).suggestedFilename()).toMatch(/^doulisha-.+-story\.jpg$/);

  // The long booking link must not make the page wider than a phone.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);

  // Captions in another language than the screen, with the tracked link.
  const instagram = page.getByTestId('caption-instagram');
  await expect(instagram).toHaveValue(new RegExp(`${title}[^]*utm_source=instagram`));
  await page.getByTestId('caption-language-ar').click();
  await expect(instagram).toHaveValue(/زغوان[^]*\/ar\/events\//);

  // Nobody else can put words under the event's name.
  const { context, guest } = await guestPage(browser, testInfo);
  expect((await guest.request.get(response.url())).status()).toBe(404);
  await context.close();
});
