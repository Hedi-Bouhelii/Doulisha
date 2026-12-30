import { expect, test } from '@playwright/test';

/** DSC-02: the Planner is the first thing a visitor sees. */
for (const locale of ['ar', 'fr']) {
  test(`the home page starts with the Planner (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const tile = page.getByTestId('intent-nature');
    const firstRow = await tile.boundingBox();
    expect(firstRow!.y).toBeLessThan(page.viewportSize()!.height);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await tile.click();
    await expect(page).toHaveURL(`/${locale}/plan?do=nature`);
    await expect(page.getByTestId('choice-hiking')).toBeVisible();
  });
}

test('the search bar takes a sentence, or a name', async ({ page }) => {
  await page.goto('/fr');
  await page.getByTestId('home-search').fill('Rando facile samedi près de Zaghouan');
  await page.getByTestId('home-search').press('Enter');
  await expect(page).toHaveURL(
    /\/fr\/plan\?do=nature&act=hiking&when=\d{4}-\d\d-\d\d&level=easy&area=Zaghouan$/,
  );

  await page.goto('/fr');
  await page.getByTestId('home-search').fill('Couscous');
  await page.getByTestId('home-search').press('Enter');
  await expect(page).toHaveURL(/\/fr\/explore\?q=Couscous/);
});

test('"near me" never puts the exact position in an address', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 36.80651, longitude: 10.18153 });
  const addresses: string[] = [];
  page.on('request', (request) => addresses.push(decodeURIComponent(request.url())));

  await page.goto('/fr');
  await page
    .locator('section', { has: page.locator('#near-me') })
    .getByRole('button')
    .click();
  await expect.poll(() => addresses.some((url) => url.includes('36.8'))).toBe(true);

  await page.goto('/fr/explore?available=1');
  await page.locator('#near-me').click();
  await expect(page.locator('input[name="lat"]')).toHaveValue('36.8');
  await page.getByTestId('apply-filters').click();
  await expect(page).toHaveURL(/lat=36\.8&lng=10\.2/);
  expect(addresses.filter((url) => /36\.80|10\.18/.test(url))).toEqual([]);
});
