import { createHttpDb } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { expect, test } from '@playwright/test';

import { createPublishedHike, guestPage, signInWithPhone, signUpFresh } from './helpers';

/** TRS-02: someone who was checked in reviews the trip, and the organizer answers in public. */
test('a participant reviews a finished trip and the organizer answers', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(300_000);
  const suffix = `${Date.now().toString(36)}${info.project.name[0]}`;
  await signInWithPhone(page, 'fr', '22000001');
  const { eventId, eventUrl } = await createPublishedHike(page, 'fr', {
    title: `E2E avis ${suffix}`,
    registration: 'pay_at_door',
  });

  const { context, guest: member } = await guestPage(browser, info);
  const name = await signUpFresh(member, `Nour ${suffix}`);
  await member.goto(`${eventUrl}/book`);
  await member.getByTestId('checkout-next-details').click();
  await member.locator('#name-0').fill(name);
  await member.getByTestId('checkout-next-payment').click();
  await member.getByTestId('pay-method-cash').click();
  await member.getByTestId('confirm-booking').click();
  await member.waitForURL(/\/fr\/tickets\/[^/?]+\?booked=1/);
  const ticket = member.url().split('?')[0]!;
  await member.goto(`${eventUrl}?tab=reviews`);
  await expect(member.getByTestId('review-form')).toHaveCount(0);

  // They came, and the trip is over: a test cannot wait for that.
  loadRootEnv();
  const sql = createHttpDb(requireEnv('DATABASE_URL')).$client;
  await sql`update attendees set checked_in_at = now() where event_id = ${eventId}`;
  await sql`update events set starts_at = now() - interval '1 day', ends_at = null where id = ${eventId}`;

  await member.goto(ticket);
  await member.getByTestId('leave-review').click();
  await member.waitForURL(/tab=reviews/);
  await expect(member.getByTestId('review-save')).toBeDisabled();
  await member.getByTestId('review-star-4').click();
  await member.getByTestId('review-body').fill(`Belle marche ${suffix}`);
  await member.getByTestId('review-save').click();
  const review = (on: typeof page) =>
    on.getByTestId('review').filter({ hasText: `Belle marche ${suffix}` });
  await expect(review(member)).toContainText(name);
  await expect(review(member).getByRole('img', { name: '4 sur 5' })).toBeVisible();

  await page.goto(`${eventUrl}?tab=reviews`);
  await review(page).getByTestId('review-answer').click();
  await review(page).getByTestId('review-reply-text').fill('Merci, à bientôt !');
  await review(page).getByTestId('review-reply-send').click();
  await expect(review(page).getByTestId('review-reply')).toContainText('Merci, à bientôt !');

  // Anyone reads both on the organizer's page.
  const visitor = await guestPage(browser, info);
  await visitor.guest.goto(eventUrl);
  await visitor.guest.getByRole('tab', { name: 'Organisateur' }).click();
  await expect(visitor.guest.getByTestId('rating')).toBeVisible();
  await visitor.guest.getByTestId('organizer-link').click();
  await expect(review(visitor.guest)).toContainText('Merci, à bientôt !');
  await expect(review(visitor.guest).getByTestId('item-menu')).toHaveCount(0);
  const overflow = await visitor.guest.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await visitor.context.close();

  // Their words stay theirs.
  await member.reload();
  await member.getByTestId('review-edit').click();
  await member.getByTestId('review-remove').click();
  await expect(review(member)).toHaveCount(0);
  await context.close();
});
