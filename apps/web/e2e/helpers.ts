import { type Browser, expect, type Page, type TestInfo } from '@playwright/test';

interface OutboxMessage {
  channel: 'sms' | 'email';
  to: string;
  sentAt: string;
  body?: string;
  text?: string;
}

/** Password given to seeded accounts the first time E2E signs them in (ADR 0016). */
export const E2E_PASSWORD = 'doulisha-e2e-2026';

/**
 * Waits for a message from the mock SMS or email sender (development only),
 * ignoring anything sent before `since` so earlier runs cannot interfere.
 */
export async function readOutbox(
  page: Page,
  {
    channel,
    to,
    since,
    pattern,
  }: { channel: 'sms' | 'email' | 'whatsapp'; to: string; since: number; pattern: RegExp },
): Promise<string> {
  let match: string | undefined;
  await expect
    .poll(async () => {
      const response = await page.request.get('/api/dev/outbox');
      const { messages } = (await response.json()) as { messages: OutboxMessage[] };
      const message = messages.find(
        (m) => m.channel === channel && m.to === to && Date.parse(m.sentAt) >= since,
      );
      match = (message?.body ?? message?.text)?.match(pattern)?.[0];
      return match;
    })
    .toBeTruthy();
  return match!;
}

/** Enters the 6-digit code that the mock sender delivered. */
export async function enterCode(page: Page, channel: 'sms' | 'email', to: string, since: number) {
  await expect(page.locator('#otp')).toBeVisible();
  const code = await readOutbox(page, { channel, to, since, pattern: /\d{6}/ });
  await page.locator('#otp').fill(code);
  await page.getByTestId('verify-code').click();
}

/**
 * Finishes account setup when it appears (new accounts, and seeded accounts
 * signing in for the first time): keeps or sets the name, sets the password.
 */
export async function completeSetupIfAsked(page: Page, name?: string) {
  // The sign-in form goes to /account/setup only when the account needs it.
  await page.waitForURL(
    (url) => !url.pathname.endsWith('/sign-in') && !url.pathname.endsWith('/sign-up'),
  );
  if (!/\/account\/setup/.test(page.url())) return;
  const nameField = page.getByTestId('setup-name');
  await nameField.waitFor();
  if (name || !(await nameField.inputValue())) await nameField.fill(name ?? 'Membre E2E');
  const password = page.locator('#new-password');
  if (await password.count()) await password.fill(E2E_PASSWORD);
  await page.getByTestId('setup-submit').click();
  await page.waitForURL((url) => !/\/account\/setup/.test(url.pathname));
}

/** Signs in with a phone code ("Receive a code instead") on the given locale. */
export async function signInWithPhone(page: Page, locale: string, localPhone: string) {
  const e164 = `+216${localPhone.replace(/\s/g, '')}`;
  await page.goto(`/${locale}/sign-in`);
  await page.getByTestId('use-code').click();
  await page.locator('#phone').fill(localPhone);
  const since = Date.now() - 1000;
  await page.getByTestId('send-code').click();
  await enterCode(page, 'sms', e164, since);
  await completeSetupIfAsked(page);
}

/**
 * Signs up a brand-new participant with a random phone number and returns its
 * name. For tests that post: rate limits (10 posts an hour) would otherwise
 * trip on the seeded accounts over repeated runs.
 */
export async function signUpFresh(page: Page, name: string) {
  const phone = `9${Math.floor(1_000_000 + Math.random() * 8_999_999)}`;
  await page.goto('/fr/sign-up');
  await page.locator('#phone').fill(phone);
  const since = Date.now() - 1000;
  await page.getByTestId('send-code').click();
  await enterCode(page, 'sms', `+216${phone}`, since);
  await page.waitForURL(/\/account\/setup/);
  await page.getByTestId('setup-name').fill(name);
  await page.locator('#new-password').fill(E2E_PASSWORD);
  await page.getByTestId('setup-submit').click();
  await page.waitForURL((url) => !/\/account\/setup/.test(url.pathname));
  return name;
}

/**
 * Creates and publishes a hike at 30 DT (paid online/D17/transfer, or paid at
 * the door), from the organizer space of the signed-in organizer: only the
 * price is filled, the default ticket does the rest. Returns the event id and
 * the public page URL. Each test gets fresh places, whatever earlier runs booked.
 */
export async function createPublishedHike(
  page: Page,
  locale: string,
  {
    title,
    capacity = 20,
    registration = 'paid',
    cover,
    place,
  }: {
    title: string;
    capacity?: number;
    registration?: 'paid' | 'pay_at_door';
    /** A cover to upload on the first step (MED). */
    cover?: { name: string; mimeType: string; buffer: Buffer };
    /** A place to find in the catalog, instead of a town typed by hand (EVT-02). */
    place?: { search: string; name: string };
  },
) {
  await page.goto(`/${locale}/organizer/events/new`);
  await page.getByTestId('template-hiking_trip').click();
  await page.waitForURL(/\/organizer\/events\/[0-9a-f-]+\/edit$/);
  const eventId = /events\/([0-9a-f-]+)\/edit/.exec(page.url())![1]!;

  await page.getByTestId('wizard-title').fill(title);
  if (cover) {
    await page.locator('input[type="file"]').setInputFiles(cover);
    await expect(page.getByTestId('cover-preview').locator('img')).toBeVisible();
  }
  await page.getByTestId('wizard-next').click();
  if (place) {
    await page.getByTestId('place-search').fill(place.search);
    await page.getByTestId('place-option').filter({ hasText: place.name }).first().click();
    await expect(page.getByTestId('place-picked')).toBeVisible();
  } else {
    await page.getByTestId('wizard-city').fill('Zaghouan');
  }
  await page.getByTestId('wizard-next').click();
  await page.locator('#detail-difficulty').fill('2');
  await page.getByTestId('wizard-next').click();
  // Free events have no ticket editor at all.
  await page.getByTestId('wizard-registration-free_rsvp').click();
  await expect(page.getByTestId('free-no-tickets')).toBeVisible();
  await expect(page.getByTestId('ticket-price-0')).toHaveCount(0);
  await page.getByTestId(`wizard-registration-${registration}`).click();
  await page.getByTestId('wizard-capacity').fill(String(capacity));
  // A new event already has one ticket with a default name: only the price is needed.
  await expect(page.getByTestId('ticket-name-0')).not.toHaveValue('');
  await expect(page.getByTestId('remove-ticket-0')).toHaveCount(0);
  await page.getByTestId('ticket-price-0').fill('30');

  await page.getByTestId('wizard-step-publish').click();
  await expect(page.getByTestId('publish-event')).toBeVisible();
  await expect(page.getByTestId('publish-problems')).toHaveCount(0);
  // Asked once per person: the first publication of a fresh database (F-09).
  const agreement = page.getByTestId('accept-agreement');
  if (await agreement.count()) {
    await page.getByTestId('publish-event').click();
    await expect(page.getByTestId('wizard-published')).toHaveCount(0);
    await agreement.click();
  }
  await page.getByTestId('publish-event').click();
  await expect(page.getByTestId('wizard-published')).toBeVisible();
  await page.getByTestId('view-published').click();
  await page.waitForURL(new RegExp(`/${locale}/events/[^/]+$`));
  return { eventId, eventUrl: page.url() };
}

/** A visitor of their own, on the same device as the project. */
export async function guestPage(browser: Browser, info: TestInfo) {
  const { viewport, userAgent, isMobile, hasTouch, deviceScaleFactor } = info.project.use;
  const context = await browser.newContext({
    viewport,
    userAgent,
    isMobile,
    hasTouch,
    deviceScaleFactor,
    acceptDownloads: true,
  });
  return { context, guest: await context.newPage() };
}

/** Books one place without an account, and returns the reference. */
export async function bookAsGuest(
  guest: Page,
  eventUrl: string,
  name: string,
  /** Null keeps the one the page proposes. */
  method: 'd17' | 'cash' | null,
  email?: string,
) {
  await guest.goto(`${eventUrl}/book`);
  await guest.getByTestId('checkout-next-details').click();
  await guest.locator('#name-0').fill(name);
  // Without a way to be reached, checkout stays on this step.
  await guest.getByTestId('checkout-next-payment').click();
  await expect(guest.locator('#phone-0')).toHaveAttribute('aria-invalid', 'true');
  await guest.locator('#phone-0').fill('55 123 456');
  if (email) await guest.locator('#email-0').fill(email);
  await guest.getByTestId('checkout-next-payment').click();
  if (method) await guest.getByTestId(`pay-method-${method}`).click();
  await guest.getByTestId('confirm-booking').click();
  await guest.waitForURL(/\/fr\/tickets\/[^/?]+\?booked=1/);
  return /tickets\/([^?]+)/.exec(guest.url())![1]!;
}
