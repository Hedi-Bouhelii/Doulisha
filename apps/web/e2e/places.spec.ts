import { expect, test } from '@playwright/test';

import { createPublishedHike, guestPage, signInWithPhone } from './helpers';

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

/** One place per device, so a run on one never meets the other's changes. */
const COMPLETED = { desktop: 'Musée de Bulla Regia', mobile: 'Meninx - exposition archéologique' };

/** DSC-04, PLC-02: the team completes a place; visitors see it, plan around it and report it. */
test('an admin completes a place, a visitor plans around it, and a report takes it off the site', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const name = COMPLETED[info.project.name as 'desktop'];
  await signInWithPhone(page, 'fr', '20000001');
  await page.goto(`/fr/admin/places?q=${encodeURIComponent(name)}`);
  await page.getByTestId('admin-place').filter({ hasText: name }).first().click();
  const editor = page.getByTestId('place-editor');
  await editor.getByLabel('Description en français').fill('Un petit lieu au bord du site.');
  await editor.getByLabel('En voiture').check();
  await editor.getByLabel('Parking').selectOption({ label: 'À proximité' });
  await editor.getByLabel('Entrée par personne (DT)').fill('8,5');
  await editor.getByLabel('État').selectOption({ label: 'Vérifié' });
  await editor.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(editor.getByRole('status')).toHaveText('Enregistré.');
  await page.getByRole('link', { name: 'Voir la page' }).click();
  await page.waitForURL(/\/fr\/places\/[0-9a-f-]{36}-m/);
  const address = new URL(page.url()).pathname;

  const { context, guest } = await guestPage(browser, info);
  await guest.goto(address.replace('/fr/', '/ar/'));
  await expect(guest.getByRole('heading', { level: 1 })).toBeVisible();
  // In the language it was written in, for a reader of another one.
  await expect(guest.locator('p[lang="fr"]')).toHaveText('Un petit lieu au bord du site.');
  await expect(guest.getByTestId('practical')).toContainText('8,5');
  await expect(guest.getByRole('link', { name: '© OpenStreetMap contributors' })).toBeVisible();
  const overflow = await guest.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  // Plan around this: the place is not asked again.
  await guest.goto(address);
  await guest.getByTestId('plan-around').click();
  await guest.getByTestId('intent-culture').click();
  await expect(guest.getByTestId('answer-area')).toContainText(`Autour de ${name}`);
  for (let i = 0; i < 4; i += 1) {
    if (await guest.getByTestId('planner-skip').isVisible()) {
      const title = await guest.getByTestId('planner-title').textContent();
      await guest.getByTestId('planner-skip').click();
      await expect(guest.getByTestId('planner-title')).not.toHaveText(title!);
    }
  }
  await expect(guest.getByTestId('planner-results')).toBeVisible();
  await expect(guest.getByTestId('planner-plan').getByTestId('place-link').first()).toHaveText(
    name,
  );

  await signInWithPhone(guest, 'fr', '22000001');
  await guest.goto(address);
  await guest.getByTestId('report-place').click();
  await guest.getByTestId('report-reason-closed').click();
  await guest.getByTestId('report-send').click();
  await expect(guest.getByTestId('report-sent')).toBeVisible();

  await page.goto('/fr/admin/reports');
  const report = page.getByTestId('report-item').filter({ hasText: name }).first();
  await expect(report).toContainText('Fermé ou n’existe plus');
  await report.getByRole('button', { name: 'Retirer du site' }).click();
  await expect
    .poll(async () => (await guest.request.get(address)).status(), { timeout: 20_000 })
    .toBe(404);
  await page
    .getByTestId('report-item')
    .filter({ hasText: name })
    .first()
    .getByRole('button', { name: 'Remettre en ligne' })
    .click();
  await expect
    .poll(async () => (await guest.request.get(address)).status(), { timeout: 20_000 })
    .toBe(200);
  await context.close();
});
