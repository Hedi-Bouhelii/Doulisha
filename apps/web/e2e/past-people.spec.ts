import { createHttpDb } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { expect, test } from '@playwright/test';

import { createPublishedHike, guestPage, readOutbox, signInWithPhone } from './helpers';

/** PRT-06: a guest agrees when booking, is invited to the next trip, and says stop from the e-mail. */
test('an organizer invites past participants who agreed', async ({ page, browser }, info) => {
  test.setTimeout(300_000);
  const suffix = `${Date.now().toString(36)}${info.project.name[0]}`;
  await signInWithPhone(page, 'fr', '22000001');
  const past = await createPublishedHike(page, 'fr', {
    title: `E2E avant ${suffix}`,
    registration: 'pay_at_door',
  });
  const title = `E2E suite ${suffix}`;
  const next = await createPublishedHike(page, 'fr', { title, registration: 'pay_at_door' });

  const { context, guest } = await guestPage(browser, info);
  const email = `e2e-${suffix}@example.com`;
  await guest.goto(`${past.eventUrl}/book`);
  await guest.getByTestId('checkout-next-details').click();
  await guest.locator('#name-0').fill(`Hélène ${suffix}`);
  await guest.locator('#email-0').fill(email);
  // Their choice: the box is never ticked for them.
  await expect(guest.getByTestId('contact-ok')).not.toBeChecked();
  await guest.getByTestId('contact-ok').click();
  await guest.getByTestId('checkout-next-payment').click();
  await guest.getByTestId('pay-method-cash').click();
  await guest.getByTestId('confirm-booking').click();
  await guest.waitForURL(/\/fr\/tickets\/[^/?]+\?booked=1/);

  // The trip is over, and they came: a test cannot wait for that.
  loadRootEnv();
  const sql = createHttpDb(requireEnv('DATABASE_URL')).$client;
  await sql`update attendees set checked_in_at = now() where event_id = ${past.eventId}`;
  await sql`update events set starts_at = now() - interval '1 day', ends_at = null where id = ${past.eventId}`;

  await page.goto('/fr/organizer/people');
  await page.getByTestId('people-search').fill(`helene ${suffix}`);
  const person = page.getByTestId('past-person');
  await expect(person).toHaveCount(1);
  await expect(person).toContainText('Accepte vos invitations');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByTestId('invite-people').click();
  await page.getByTestId('invite-trip').selectOption(next.eventId);
  await expect(page.getByTestId('invite-reach')).toContainText('e-mail');
  await page.getByTestId('invite-note').fill('On remet ça ?');
  const since = Date.now();
  await page.getByTestId('invite-send').click();
  await expect(page.getByTestId('invite-result')).toBeVisible();

  const read = (pattern: RegExp) =>
    readOutbox(page, { channel: 'email', to: email, since, pattern });
  expect(await read(/« .+ »/)).toBe('« On remet ça ? »');
  const stop = await read(/https?:\/\/\S+\/unsubscribe\?\S+/);
  await guest.goto(stop);
  await expect(guest.getByText('invitations de cet organisateur')).toBeVisible();
  await guest.getByTestId('unsubscribe').click();
  await expect(guest.getByText('ne vous invitera plus')).toBeVisible();
  await page.reload();
  await page.getByTestId('people-search').fill(suffix);
  await expect(person).toHaveCount(1);
  await expect(person).not.toContainText('Accepte vos invitations');
  await context.close();
});
