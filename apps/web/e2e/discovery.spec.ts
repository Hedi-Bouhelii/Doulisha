import { expect, test, type Page } from '@playwright/test';

import { signInWithPhone, signUpFresh } from './helpers';

/**
 * The Where step (list and map), the activities a place suits, the address
 * filled in by a place, and who may open the organizer space. Runs without a
 * Google key: places come from our catalog.
 */
const TUNIS = { latitude: 36.8065, longitude: 10.1815 };

/** The map without its drawings: pins do not need them. */
const quietMap = (page: Page) =>
  page.route('https://tiles.openfreemap.org/**', (route) =>
    route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
  );
const places = (page: Page) => page.getByTestId('where-place');

test('the position fills the town in, and the list and the map show the same place', async ({
  page,
  context,
}) => {
  await quietMap(page);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(TUNIS);
  await page.goto('/fr/plan?do=food&act=restaurant&when=weekend&who=friends');
  await expect(page.getByTestId('where-status')).toContainText('Vous êtes près de Tunis');
  await expect(page.getByTestId('where-town')).toHaveValue('Tunis');
  await expect(places(page).first()).toBeVisible();
  const count = await places(page).count();
  expect(count).toBeGreaterThan(3);
  await expect(page.getByText('Jusqu’où')).toHaveCount(0);

  const pins = page.getByTestId('map-pin');
  await expect(pins.first()).toBeVisible();
  // List to map.
  await places(page).nth(2).getByTestId('where-choose').focus();
  await expect(places(page).nth(2)).toHaveAttribute('data-selected', 'true');
  const lit = page.locator('[data-testid="map-pin"][data-selected="true"]');
  await expect(lit).toHaveCount(1);
  const third = await places(page).nth(2).getByRole('heading').innerText();
  expect(await lit.getAttribute('aria-label')).toContain(third);
  // Map to list.
  const pin = pins.first();
  const name = (await pin.getAttribute('aria-label'))!.split(' · ')[0]!;
  await pin.focus();
  await page.keyboard.press('Enter');
  const card = page.locator('[data-testid="where-place"][data-selected="true"]');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText(name);
  await expect(card).toBeInViewport();

  // Another town by hand, and the earlier answers are still there.
  await page.getByTestId('where-town').selectOption('Sousse');
  await expect(page).toHaveURL(/do=food&act=restaurant&when=weekend&who=friends/);
  await expect(places(page).first()).toContainText('Sousse');
  // Choosing goes on with this place, up to the form of a trip.
  const chosen = await places(page).first().getByRole('heading').innerText();
  await places(page).first().getByTestId('where-choose').click();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  await expect(page.getByTestId('answer-area')).toContainText(chosen);
  await expect(page.getByTestId('planner-plan').getByTestId('place-link').first()).toHaveText(
    chosen,
  );
  await expect(page.getByTestId('plan-make-mine')).toHaveAttribute('href', /act=restaurant/);
});

/** Each activity shows its own kinds of places, and changing it changes them. */
test('places follow the activity', async ({ page }) => {
  test.setTimeout(180_000);
  await quietMap(page);
  const expected: [string, RegExp][] = [
    ['food&act=restaurant', /^Restaurant/],
    ['night&act=cinema', /^Cinéma/],
    ['nature&act=hiking', /^(Sentier|Sommet|Forêt|Parc naturel)/],
    ['sport&act=swimming', /^(Piscine|Plage|Parc aquatique)/],
    ['culture&act=museum', /^(Musée|Galerie d’art)/],
  ];
  for (const [query, kind] of expected) {
    await page.goto(`/fr/plan?do=${query}&when=weekend&skip=who,level&near=Tunis`);
    await expect(places(page).first()).toBeVisible();
    for (const text of await places(page).locator('h3 + p').allInnerTexts()) {
      expect(text, query).toMatch(kind);
    }
  }
  // Through the answers themselves, not only by address.
  await page.getByTestId('answer-activity').click();
  await page.getByTestId('choice-heritage_site').click();
  await expect(places(page).first()).toBeVisible();
  for (const text of await places(page).locator('h3 + p').allInnerTexts()) {
    expect(text).not.toMatch(/^Musée/);
  }
});

/** ADR 0034. The service is never called: our own answer is given its shape. */
test('a place of Tripadvisor without a position is listed, credited and not on the map', async ({
  page,
}) => {
  await quietMap(page);
  const link = 'https://www.tripadvisor.com/1';
  interface Card {
    ref: string;
    name: string;
    point: unknown;
    rating: number;
    ratings: number;
    tripadvisorUrl: string;
  }
  const dress = (card: Card, id: string): Card => ({
    ...card,
    ref: `tripadvisor:${id}`,
    rating: 4.5,
    ratings: 12,
    tripadvisorUrl: link,
  });
  type Answer = { result: { data: { json: Record<string, unknown> } } }[];
  let without: Card | undefined;
  await page.route('**/api/trpc/planner.discover*', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as Answer;
    const found = body[0]!.result.data.json;
    const places = (found.places as Card[])
      .slice(0, 4)
      .map((card, i) => dress(card, `restaurant-${i + 1}`));
    without = { ...places[3]!, name: 'Dar Essai', point: null };
    Object.assign(found, { source: 'tripadvisor', places: [...places.slice(0, 3), without] });
    await route.fulfill({ response, json: body });
  });
  await page.route('**/api/trpc/planner.results*', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as Answer;
    Object.assign(body[0]!.result.data.json, { chosen: without });
    await route.fulfill({ response, json: body });
  });

  await page.goto('/ar/plan?do=food&act=restaurant&when=weekend&skip=who,budget&near=Tunis');
  await expect(places(page)).toHaveCount(4);
  await expect(page.getByTestId('map-pin')).toHaveCount(3);
  await expect(page.getByTestId('tripadvisor-link').first()).toHaveAttribute('href', link);
  await expect(page.getByTestId('no-position')).toHaveCount(1);
  await expect(places(page).nth(3).getByTestId('no-position')).toBeVisible();
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);

  await places(page).nth(3).getByTestId('where-choose').click();
  await expect(page).toHaveURL(/area=tripadvisor(:|%3A)restaurant-4&near=Tunis/);
  const chosen = page.getByTestId('planner-chosen');
  await expect(chosen).toContainText('Dar Essai');
  await expect(page.getByTestId('chosen-no-position')).toBeVisible();
  // It would keep the name and address of a place we may only link to.
  await expect(chosen.locator('a[href*="/host/new"]')).toHaveCount(0);
  expect(await overflow()).toBeLessThanOrEqual(0);
});

test('a chosen place of Tripadvisor that cannot be read leaves the results', async ({ page }) => {
  await quietMap(page);
  await page.goto(
    '/fr/plan?do=food&act=restaurant&when=weekend&skip=who,budget&area=tripadvisor:restaurant-1&near=Tunis',
  );
  await expect(page.getByTestId('tripadvisor-gone')).toBeVisible();
  await expect(page.getByTestId('planner-place').first()).toBeVisible();
});

test('the picture beside the questions follows the choice', async ({ page, isMobile }) => {
  await page.goto('/fr/plan?do=sport');
  const visual = page.getByTestId('planner-visual');
  await expect(visual).toHaveAttribute('data-about', 'sport');
  if (!isMobile) {
    await page.getByTestId('choice-bowling').hover();
    await expect(visual).toHaveAttribute('data-about', 'bowling');
  }
  await page.getByTestId('choice-ball_sports').click();
  await expect(visual).toHaveAttribute('data-about', 'ball_sports');
  await expect(page.getByTestId('visual-days')).toContainText('sortie');
});

test('a member is not an organizer until they ask to be', async ({ page }) => {
  test.setTimeout(150_000);
  await signUpFresh(page, `Membre ${Date.now().toString(36)}`);
  await page.goto('/fr');
  await expect(page.locator('a[href$="/organizer"]')).toHaveCount(0);

  for (const path of ['', '/events/new', '/payments', '/people', '/profile']) {
    await page.goto(`/fr/organizer${path}`);
    await page.waitForURL(/\/fr\/organizers$/);
  }
  // The server refuses too, whatever the page shows.
  for (const call of ['editor.myEvents', 'editor.templates', 'organizer.dashboard']) {
    expect((await page.request.get(`/api/trpc/${call}`)).status(), call).toBe(403);
  }
  const create = await page.request.post('/api/trpc/editor.create', {
    data: { json: { templateKey: 'hiking_trip' } },
  });
  expect(create.status()).toBe(403);

  await page.getByTestId('become-organizer').click();
  await page.waitForURL(/\/fr\/organizer\/onboarding/);
  expect((await page.request.get('/api/trpc/editor.myEvents')).status()).toBe(200);
  await page.goto('/fr/organizers');
  await page.waitForURL(/\/fr\/organizer$/);
});

test('visitors are asked to sign in before the organizer space', async ({ page }) => {
  await page.goto('/fr/organizer/events/new');
  await page.waitForURL(/\/fr\/sign-in\?next=/);
  expect((await page.request.get('/api/trpc/editor.myEvents')).status()).toBe(401);
});

test('a place fills the address in, and the theme decides the activities', async ({ page }) => {
  test.setTimeout(150_000);
  await signInWithPhone(page, 'fr', '22000001');
  await page.goto('/fr/organizer/events/new');
  await page.getByTestId('template-hiking_trip').click();
  await page.waitForURL(/\/edit$/);
  await page.getByTestId('wizard-title').fill(`E2E Adresse ${Date.now().toString(36)}`);
  await page.getByTestId('wizard-next').click();

  const city = page.getByTestId('wizard-city');
  const address = page.getByTestId('wizard-address');
  await city.fill('Sfax');
  await page.getByTestId('place-search').fill('zaghouan djebel');
  await page.getByTestId('place-option').filter({ hasText: 'Djebel Zaghouan' }).first().click();
  await expect(page.getByTestId('address-filled')).toContainText('Adresse et ville remplies');
  await expect(city).toHaveValue('Zaghouan');
  await expect(address).toHaveValue(/Zaghouan/);
  // Still the organizer's to change, and kept.
  await address.fill('Au pied du djebel');
  await page.getByTestId('wizard-next').click();

  const activity = page.getByTestId('wizard-activity');
  await expect(activity).toBeVisible();
  const values = await activity
    .locator('option:not([disabled])')
    .evaluateAll((options) => options.map((o) => (o as HTMLOptionElement).value));
  expect(values).toContain('hiking');
  for (const other of ['restaurant', 'cinema', 'bowling', 'party', 'museum']) {
    expect(values).not.toContain(other);
  }
  const id = /events\/([0-9a-f-]+)\/edit/.exec(page.url())![1]!;
  const forced = await page.request.post('/api/trpc/editor.update', {
    data: { json: { eventId: id, patch: { activity: 'cinema' } } },
  });
  expect(forced.status()).toBe(400);
  await expect
    .poll(async () => {
      const response = await page.request.get(
        `/api/trpc/editor.get?input=${encodeURIComponent(JSON.stringify({ json: { eventId: id } }))}`,
      );
      return (await response.json()).result.data.json.event.address as string;
    })
    .toBe('Au pied du djebel');
});
