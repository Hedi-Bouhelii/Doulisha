import { expect, test } from '@playwright/test';

import { createPublishedHike, guestPage, signInWithPhone, signUpFresh } from './helpers';

/** A helper opens the organizer's link and checks people in, without seeing the rest. */
test('an organizer gets help at the door', async ({ page, browser }, info) => {
  test.setTimeout(240_000);
  const suffix = `${Date.now().toString(36)}${info.project.name[0]}`;
  await signInWithPhone(page, 'fr', '22000001');
  const { eventId, eventUrl } = await createPublishedHike(page, 'fr', {
    title: `E2E aide ${suffix}`,
    registration: 'pay_at_door',
  });

  const buyer = await guestPage(browser, info);
  const name = await signUpFresh(buyer.guest, `Nour ${suffix}`);
  await buyer.guest.goto(`${eventUrl}/book`);
  await buyer.guest.getByTestId('checkout-next-details').click();
  await buyer.guest.locator('#name-0').fill(name);
  await buyer.guest.getByTestId('checkout-next-payment').click();
  await buyer.guest.getByTestId('pay-method-cash').click();
  await buyer.guest.getByTestId('confirm-booking').click();
  await buyer.guest.waitForURL(/\/fr\/tickets\/[^/?]+\?booked=1/);
  await buyer.context.close();

  await page.goto(`/fr/organizer/events/${eventId}`);
  await page.getByTestId('staff-name').fill('Sami');
  await page.getByTestId('staff-add').click();
  const member = page.getByTestId('staff-member').filter({ hasText: 'Sami' });
  const url = (await member.getByTestId('staff-copy').getAttribute('data-url'))!;
  const path = new URL(url).pathname;

  const { context, guest: helper } = await guestPage(browser, info);
  await helper.goto(path);
  await expect(helper.getByTestId('staff-sign-in')).toBeVisible();
  await signUpFresh(helper, `Aide ${suffix}`);
  await helper.goto(path);
  await helper.getByTestId('staff-accept').click();
  await helper.waitForURL(/check-in/);
  const person = helper.getByTestId('checkin-person').filter({ hasText: name });
  await person.getByRole('button').click();
  await helper.getByTestId('collect-and-check-in').click();
  await expect(helper.getByTestId('checkin-result')).toHaveAttribute('data-tone', 'ok');
  const overflow = await helper.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  // The trip itself stays with the organizer.
  await helper.goto(`/fr/organizer/events/${eventId}`);
  await expect(helper.getByTestId('open-check-in')).toHaveCount(0);
  await helper.goto('/fr/organizer');
  await expect(helper.getByTestId('helping-at')).toContainText(`E2E aide ${suffix}`);

  await page.reload();
  await expect(member).toContainText(`Aide ${suffix}`);
  await member.getByTestId('staff-remove').click();
  await expect(member).toHaveCount(0);
  await helper.goto(`/fr/organizer/events/${eventId}/check-in`);
  await expect(helper.getByTestId('checkin-search')).toHaveCount(0);
  await context.close();
});
