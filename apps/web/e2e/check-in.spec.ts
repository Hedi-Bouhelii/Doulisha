import { writeFileSync } from 'node:fs';

import { chromium, expect, test } from '@playwright/test';
import QRCode from 'qrcode';
import sharp from 'sharp';

import { bookAsGuest, createPublishedHike, guestPage, signInWithPhone } from './helpers';

/** A one-image film of a QR code, which Chromium plays instead of a camera. */
async function filmOf(code: string, path: string) {
  const [width, height] = [640, 480];
  const qr = await QRCode.toBuffer(code, { width: 360, margin: 4 });
  const gray = await sharp({ create: { width, height, channels: 3, background: '#888' } })
    .composite([{ input: qr }])
    .removeAlpha()
    .toColourspace('b-w')
    .raw()
    .toBuffer();
  const colour = Buffer.alloc((width * height) / 2, 128);
  writeFileSync(
    path,
    Buffer.concat([
      Buffer.from(`YUV4MPEG2 W${width} H${height} F10:1 Ip A1:1 C420jpeg\nFRAME\n`),
      gray,
      colour,
    ]),
  );
}

/** J5: this browser has no QR reader of its own, like Safari on iPhone. */
test('people come in by QR code, or by name without their ticket', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const suffix = `${Date.now().toString(36)}${info.project.name[0]}`;
  await signInWithPhone(page, 'fr', '22000001');
  const { eventId, eventUrl } = await createPublishedHike(page, 'fr', {
    title: `E2E entrée ${suffix}`,
    registration: 'pay_at_door',
  });
  const { context, guest } = await guestPage(browser, info);
  await bookAsGuest(guest, eventUrl, `Hélène ${suffix}`, 'cash');
  const code = (await guest.getByTestId('ticket-qr').locator('figcaption').innerText()).trim();
  await context.close();
  const second = await guestPage(browser, info);
  await bookAsGuest(second.guest, eventUrl, `Karim ${suffix}`, 'cash');
  await second.context.close();

  const film = info.outputPath('ticket.y4m');
  await filmOf(code, film);
  const phone = await chromium.launch({
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-video-capture=${film}`,
    ],
  });
  try {
    const door = await (
      await phone.newContext({
        baseURL: 'http://localhost:3000',
        viewport: info.project.use.viewport,
        storageState: await page.context().storageState(),
        permissions: ['camera'],
      })
    ).newPage();
    await door.goto(`/fr/organizer/events/${eventId}/check-in`);
    await expect(door.getByTestId('checkin-count')).toContainText('0');
    await expect(door.getByTestId('absent-count')).toContainText('2');

    await door.getByTestId('scan').click();
    const result = door.getByTestId('checkin-result');
    await expect(result).toHaveAttribute('data-tone', 'collect');
    await expect(result).toContainText(`Hélène ${suffix}`);
    await door.getByTestId('scan').click();
    await door.getByTestId('collect-and-check-in').click();
    await expect(result).toHaveAttribute('data-tone', 'ok');
    await expect(door.getByTestId('absent-count')).toContainText('1');

    // Without a ticket, and typed without the accent.
    await door.getByTestId('checkin-search').fill('helene');
    await expect(door.getByTestId('checkin-person')).toHaveCount(1);
    await expect(door.getByTestId('checkin-person').getByRole('button')).toHaveCount(0);
    await door.getByTestId('checkin-search').fill('karim');
    await door.getByTestId('checkin-person').getByRole('button').click();
    await door.getByTestId('collect-and-check-in').click();
    await expect(result).toContainText(`Karim ${suffix}`);
    await expect(result).toHaveAttribute('data-tone', 'ok');
    await expect(door.getByTestId('absent-count')).toContainText('0');
  } finally {
    await phone.close();
  }
});
