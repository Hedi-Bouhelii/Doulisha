import { expect, test, type Page } from '@playwright/test';

import { bookAsGuest, enterCode, guestPage, signInWithPhone } from './helpers';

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
    await page.getByTestId('where-town').selectOption('Tunis');
    await page.getByTestId('where-around').click();

    await expect(page.getByTestId('planner-results')).toBeVisible();
    await expect(answered(page)).toHaveCount(5);
    // The town that was looked at stays, so that "Back" shows the same list.
    await expect(page).toHaveURL(
      `/${locale}/plan?do=nature&act=hiking&when=weekend&level=easy&area=Tunis&near=Tunis`,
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

/** J8 with a sentence, R2: only what is missing is asked. */
test('a sentence fills the answers in (REC-02)', async ({ page }) => {
  await page.goto('/fr/plan');
  const sentence = page.getByTestId('planner-sentence');
  await sentence.fill('bonjour');
  await sentence.press('Enter');
  await expect(page.getByText('Nous n’avons pas compris')).toBeVisible();

  // The day and the town are kept while the visitor says what to do.
  await sentence.fill('demain à Tunis');
  await sentence.press('Enter');
  await expect(page).toHaveURL('/fr/plan?when=tomorrow&area=Tunis');
  await expect(answered(page)).toHaveCount(2);
  await page.getByTestId('planner-sentence').fill('rando facile et pas chère entre amis');
  await page.getByTestId('planner-sentence').press('Enter');
  await expect(page.getByTestId('planner-results')).toBeVisible();
  await expect(page).toHaveURL(
    '/fr/plan?do=nature&act=hiking&when=tomorrow&who=friends&level=easy&budget=under30&area=Tunis',
  );
});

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
  // Read on arrival, and the town is filled in.
  await expect(page.getByTestId('where-status')).toContainText('Zaghouan');
  await expect(page.getByTestId('where-town')).toHaveValue('Zaghouan');
  await page.getByTestId('where-around').click();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  await expect(page).toHaveURL(/area=here/);
  // Already allowed: a reload finds it again without a tap.
  await page.reload();
  await expect(page.getByTestId('planner-results')).toBeVisible();
  expect(addresses.join('\n')).not.toContain('36.4');
});

test('without a position, a town does it', async ({ page }) => {
  await page.goto('/fr/plan?do=nature&act=hiking&when=weekend&level=easy');
  await expect(page.getByTestId('where-status')).toContainText('Position indisponible');
  // Places all over the country meanwhile.
  await expect(page.getByTestId('where-place').first()).toBeVisible();
  await page.getByTestId('where-town').selectOption({ label: 'Tataouine' });
  await page.getByTestId('where-around').click();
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

/** Signs in on the page the visitor was sent to, without choosing where to go next. */
async function signInHere(page: Page) {
  await page.waitForURL(/\/sign-in\?next=/);
  await page.getByTestId('use-code').click();
  await page.locator('#phone').fill('22000001');
  const since = Date.now() - 1000;
  await page.getByTestId('send-code').click();
  await enterCode(page, 'sms', '+21622000001', since);
}

/** J9: from the Planner to a ticket of an organizer's trip. */
test('a trip found in the Planner is booked, and counts for it (J9)', async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const name = `Planner ${Date.now().toString(36)}${testInfo.project.name[0]}`;
  await page.goto('/fr/plan?do=nature&act=hiking&skip=when,level,area');
  const trip = page.getByTestId('planner-trip').first();
  await trip.getByRole('link').click();
  await page.waitForURL(/\/fr\/events\/[^/]+$/);
  expect(await page.evaluate(() => sessionStorage.getItem('doulisha.utm'))).toContain('planner');
  await bookAsGuest(page, page.url(), name, null);
  await expect(page.getByTestId('booked-banner')).toBeVisible();
});

/** J10, INV-04: from a place of the Planner to an invitation, through signing in. */
test('a plan becomes a private trip with an invitation to share (J10)', async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  await page.goto('/fr/plan?do=culture&when=weekend&skip=activity,who&area=Zaghouan&km=3');
  const place = page.getByTestId('planner-place').first();
  await place.getByTestId('make-mine').click();

  // Signing in comes back to the form, still filled.
  await signInHere(page);
  await page.waitForURL(/\/fr\/host\/new\?places=/);
  const title = await page.getByTestId('host-title').inputValue();
  expect(title.length).toBeGreaterThan(2);
  await expect(page.locator('#host-where')).toHaveValue(title);
  await expect(page.getByTestId('plan-stop')).toHaveCount(1);
  await page.locator('#plan-add').fill('Café du village');
  await page.getByTestId('plan-add-text').click();
  await expect(page.getByTestId('plan-stop')).toHaveCount(2);
  await page.getByTestId('host-create').click();
  await expect(page.getByTestId('invite-ready')).toBeVisible();
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me/);
  const inviteUrl = (await page.getByTestId('invite-url').innerText()).trim();

  // The host changes the plan on the invitation itself.
  await page.goto(inviteUrl);
  await page.getByTestId('plan-edit').click();
  await page.locator('input[type="time"]').last().fill('11:30');
  await page.getByTestId('plan-save').click();
  await expect(page.getByTestId('invite-plan')).toContainText('11:30');

  const { guest, context } = await guestPage(browser, testInfo);
  await guest.goto(inviteUrl);
  await expect(guest.getByTestId('invite-plan')).toContainText('Café du village');
  await expect(guest.getByTestId('invite-plan')).toContainText(title);
  await expect(guest.getByTestId('plan-edit')).toHaveCount(0);
  await context.close();
});

/** J11, R7: the account is asked at the end, and the link opens the same plan elsewhere. */
test('a plan is shared, and its reader plans something similar (J11, R7)', async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  await page.goto('/fr/plan?do=culture&act=heritage_site&when=2099-06-01&skip=who&area=Tunis');
  await page.getByTestId('plan-share').click();
  // Signing in finishes what was asked, without another tap.
  await signInHere(page);
  await page.waitForURL(/\/fr\/plan\/[\w-]{16}$/);
  await expect(page.getByTestId('plan-whatsapp')).toHaveAttribute('href', /wa\.me/);
  const stops = await page.getByTestId('plan-stops').getByRole('listitem').allInnerTexts();
  expect(stops.length).toBeGreaterThan(1);

  const { guest, context } = await guestPage(browser, testInfo);
  await guest.goto(page.url());
  await expect(guest.getByRole('heading', { level: 1 })).toHaveText('Site historique · Tunis');
  expect(await guest.getByTestId('plan-stops').getByRole('listitem').allInnerTexts()).toEqual(
    stops,
  );
  await expect(guest.getByTestId('plan-delete')).toHaveCount(0);
  await expect(guest.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const image = await guest.locator('meta[property="og:image"]').getAttribute('content');
  const response = await guest.request.get(new URL(image!).pathname + new URL(image!).search);
  expect(response.headers()['content-type']).toBe('image/jpeg');
  // The reader starts from the same wish, at their own place and date.
  await guest.getByTestId('plan-similar').click();
  await expect(guest).toHaveURL('/fr/plan?do=culture&act=heritage_site');
  await context.close();

  await page.goto('/fr/plan/mine');
  await expect(page.getByTestId('my-plans')).toContainText('Site historique · Tunis');
  const url = await page.getByTestId('my-plans').getByRole('link').first().getAttribute('href');
  await page.goto(url!);
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('plan-delete').click();
  await page.waitForURL(/\/plan\/mine$/);
  expect((await page.goto(url!))?.status()).toBe(404);
});

test('a trip nobody organizes yet can be wished for', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/fr/plan?do=night&act=show&when=2099-06-01&skip=who&area=Tunis');
  await page.getByTestId('want-trip').click();
  await signInHere(page);
  await expect(
    page.getByText('Merci, c’est noté. Les alertes arriveront plus tard.').first(),
  ).toBeVisible();
});

/** REC-07, REC-03: an admin sees the funnel, the missing trips, and changes a question. */
test('an admin follows the Planner and edits a question', async ({ page, browser }, info) => {
  test.setTimeout(120_000);
  // Each device adds its own search, for a town without trips.
  const town = info.project.name === 'mobile' ? 'Kesra' : 'Tamezret';
  await page.goto(`/fr/plan?do=culture&act=museum&when=2099-06-01&skip=who&area=${town}`);
  await expect(page.getByTestId('planner-results')).toBeVisible();

  const { context, guest: admin } = await guestPage(browser, info);
  await signInWithPhone(admin, 'fr', '20000001');
  await admin.goto('/fr/admin/planner');
  await expect(admin.getByTestId('funnel-opened')).toBeVisible();
  await expect(admin.getByRole('row', { name: new RegExp(`Musée.*${town}`) })).toBeVisible();

  const question = admin.getByTestId('question-level');
  await question.locator('summary').click();
  const words = question.getByLabel('En français');
  await words.fill('Un effort de quel genre ?');
  await question.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(question.getByRole('status')).toBeVisible();
  await page.goto('/fr/plan?do=nature&act=hiking&when=weekend');
  await expect(page.getByTestId('planner-title')).toHaveText('Un effort de quel genre ?');
  await words.fill('Avec quel effort ?');
  await question.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(question.getByRole('status')).toBeVisible();
  const overflow = await admin.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await context.close();
});
