import { createHmac } from 'node:crypto';

import { createHttpDb } from '@doulisha/db';
import { loadRootEnv, requireEnv } from '@doulisha/db/load-env';
import { expect, test } from '@playwright/test';

import { signUpFresh } from './helpers';

/** SOC-01: the link of an e-mail stops the next ones, signed in or not, and only for its member. */
test('e-mails about new trips stop from the link, and start again from the account', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const name = `Suivi ${Date.now().toString(36)}`;
  await signUpFresh(page, name);
  loadRootEnv();
  const sql = createHttpDb(requireEnv('DATABASE_URL')).$client;
  const [user] = (await sql`select id from users where name = ${name}`) as { id: string }[];
  // As the site makes it (server/unsubscribe.ts).
  const secret = createHmac('sha256', process.env.BETTER_AUTH_SECRET!)
    .update('unsubscribe')
    .digest('hex');
  const key = createHmac('sha256', secret).update(user!.id).digest('base64url');

  await page.goto('/fr/account');
  await expect(page.getByTestId('news-emails')).toBeChecked();
  await page.goto(`/fr/unsubscribe?u=${user!.id}&k=${key.slice(1)}x`);
  await expect(page.getByText('Ce lien n’est pas valable')).toBeVisible();

  await page.goto(`/fr/unsubscribe?u=${user!.id}&k=${key}`);
  await page.getByTestId('unsubscribe').click();
  await expect(page.getByText('C’est fait')).toBeVisible();
  await page.goto('/fr/account');
  const news = page.getByTestId('news-emails');
  await expect(news).not.toBeChecked();
  await news.click();
  await expect(news).toBeChecked();
  await expect(news).toBeEnabled();
  await page.reload();
  await expect(news).toBeChecked();
});
