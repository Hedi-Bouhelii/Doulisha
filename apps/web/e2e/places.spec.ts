import { expect, test } from '@playwright/test';

import { createPublishedHike, signInWithPhone } from './helpers';

/**
 * EVT-02, PLC-03: an organizer finds a place of the catalog; visitors get
 * directions to it, with the attribution OpenStreetMap asks for.
 */
test('an organizer picks a known place and visitors get directions', async ({ page }) => {
  test.setTimeout(120_000);
  await signInWithPhone(page, 'fr', '22000001');
  await createPublishedHike(page, 'fr', {
    title: `E2E Lieu ${Date.now().toString(36)}`,
    place: { search: 'zaghouan djebel', name: 'Djebel Zaghouan' },
  });
  await page.getByRole('tab', { name: 'Détails' }).click();
  const directions = page.getByTestId('directions');
  await expect(directions).toHaveAttribute('href', /destination=36\.35\d+,10\.11\d+/);
  await expect(page.getByRole('link', { name: '© OpenStreetMap contributors' })).toHaveAttribute(
    'href',
    'https://www.openstreetmap.org/copyright',
  );
  // The town was proposed from the place.
  await expect(page.locator('main')).toContainText('Djebel Zaghouan · Zaghouan');
});
