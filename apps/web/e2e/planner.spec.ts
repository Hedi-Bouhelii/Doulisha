import { expect, test, type Page } from '@playwright/test';

const answered = (page: Page) => page.getByTestId('planner-answers').getByRole('link');

/** J8, R1, R5: at most five taps to results, in Arabic and in French. */
for (const locale of ['ar', 'fr']) {
  test(`five taps lead to trips, places and a plan (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}/plan`);
    await page.getByTestId('intent-nature').click();
    await expect(page.getByTestId('planner-title')).toBeFocused();
    await page.getByTestId('choice-hiking').click();
    await page.getByTestId('choice-weekend').click();
    await page.getByTestId('choice-easy').click();
    // The place is the fifth and last question.
    await page.getByTestId('town-Tunis').click();

    await expect(page.getByTestId('planner-results')).toBeVisible();
    await expect(answered(page)).toHaveCount(5);
    await expect(page).toHaveURL(
      `/${locale}/plan?do=nature&act=hiking&when=weekend&level=easy&area=Tunis`,
    );
    const places = page.getByTestId('planner-place');
    await expect(places.first()).toBeVisible();
    await expect(places.first().getByTestId('reasons')).toContainText(
      locale === 'ar' ? 'كم' : 'km',
    );
    await expect(page.getByRole('link', { name: '© OpenStreetMap contributors' })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('an early answer changes without losing the others (R6)', async ({ page }) => {
  await page.goto('/fr/plan?do=nature&act=hiking&when=weekend&level=easy&area=Tunis');
  await page.getByTestId('answer-when').click();
  await expect(page.getByTestId('planner-title')).toHaveText('Quand ?');
  await page.getByTestId('choice-tomorrow').click();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  await expect(page).toHaveURL('/fr/plan?do=nature&act=hiking&when=tomorrow&level=easy&area=Tunis');

  // The browser's own Back button works like the page's.
  await page.goBack();
  await expect(page.getByTestId('planner-title')).toHaveText('Quand ?');
  await page.reload();
  await expect(page.getByTestId('planner-title')).toHaveText('Quand ?');
  await page.getByTestId('planner-skip').click();
  await expect(page).toHaveURL(/skip=when/);

  await page.getByRole('link', { name: 'Recommencer' }).click();
  await expect(page.getByTestId('intent-surprise')).toBeVisible();
});

test('refinements re-rank without a new question (REC-05)', async ({ page }) => {
  await page.goto('/fr/plan?do=culture&skip=activity,when,who&area=Tunis');
  await page.getByTestId('refine-closer').click();
  await expect(page).toHaveURL(/refine=closer/);
  await page.getByTestId('refine-family').click();
  await expect(page).toHaveURL(/refine=closer,family/);
  await expect(page.getByTestId('refine-closer')).toHaveAttribute('aria-current', 'true');
  await page.getByTestId('refine-closer').click();
  await expect(page).toHaveURL(/refine=family&/);
  await expect(page.getByTestId('planner-results')).toHaveAttribute('aria-busy', 'false');
});

test('the position is asked last, and never written in the address', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 36.4029, longitude: 10.1429 });
  const addresses: string[] = [];
  page.on('request', (request) => addresses.push(request.url()));
  await page.goto('/fr/plan?do=nature&act=hiking&when=weekend&level=easy');
  await page.getByTestId('planner-locate').click();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  await expect(page).toHaveURL(/area=here/);
  // Already allowed: a reload finds it again without a tap.
  await page.reload();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  expect(addresses.join('\n')).not.toContain('36.4');
});

test('without a position, a town does it', async ({ page }) => {
  await page.goto('/fr/plan?do=nature&act=hiking&when=weekend&level=easy');
  await page.getByTestId('planner-locate').click();
  await expect(page.getByText('Position indisponible. Choisissez une ville.')).toBeVisible();
  await page.locator('#planner-town').selectOption({ label: 'Tataouine' });
  await page.getByRole('button', { name: 'Voir les résultats' }).click();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  // Something to do everywhere, trips or not (R4).
  await expect(page.getByTestId('planner-place').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Créer ma sortie' })).toBeVisible();
});

test.describe('the map of the results (REC-04)', () => {
  const results = '/fr/plan?do=nature&act=hiking&when=weekend&level=easy&area=Tunis';

  test('a pin leads to its card', async ({ page }) => {
    await page.route('https://tiles.openfreemap.org/**', (route) =>
      route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
    );
    await page.goto(results);
    const pin = page.getByTestId('map-pin').first();
    await expect(pin).toBeVisible();
    const name = (await pin.getAttribute('aria-label'))!.split(' · ')[0]!;
    // Pins may overlap: the keyboard reaches each of them.
    await pin.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('li:focus')).toContainText(name);
  });

  test('without the map, the cards say everything', async ({ page }) => {
    await page.route('https://tiles.openfreemap.org/**', (route) => route.abort());
    await page.goto(results);
    await expect(page.getByTestId('planner-place').first()).toBeVisible();
    await expect(page.getByTestId('results-map')).toHaveCount(0);
  });
});
