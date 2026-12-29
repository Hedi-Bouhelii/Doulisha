import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { createCloudinaryStorage, verifyUploadResponse } from '@doulisha/storage';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';

/**
 * Module MED against the real Cloudinary account (T1, T2, T10): originals are
 * kept byte for byte, and private files refuse unsigned links. Skipped without
 * keys. The test files go to their own `doulisha/checks` folder.
 */
const env = join(__dirname, '../../../.env.local');
if (existsSync(env)) process.loadEnvFile(env);

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

test.skip(!cloudName || !apiKey || !apiSecret, 'needs the Cloudinary keys');

const sha256 = (data: Buffer) => createHash('sha256').update(data).digest('hex');

for (const isPrivate of [false, true]) {
  test(`${isPrivate ? 'a private file' : 'an original'} is stored untouched${isPrivate ? ' and refuses unsigned links (T10)' : ' (T1, T2)'}`, async ({}, info) => {
    test.skip(info.project.name !== 'desktop', 'the provider does not depend on the screen');
    const config = {
      cloudName: cloudName!,
      apiKey: apiKey!,
      apiSecret: apiSecret!,
      folder: 'doulisha/checks',
    };
    const storage = createCloudinaryStorage(config);
    const file = await sharp(randomBytes(400 * 300 * 3), {
      raw: { width: 400, height: 300, channels: 3 },
    })
      .resize(4000, 3000)
      .jpeg({ quality: 92 })
      .toBuffer();
    expect(file.length).toBeLessThan(10 * 1024 * 1024);

    const publicId = `doulisha/checks/${randomUUID()}`;
    const form = storage.signUpload({
      publicId,
      private: isPrivate,
      allowedFormats: ['jpg'],
      contentType: 'image/jpeg',
      maxBytes: 10 * 1024 * 1024,
      now: new Date(),
    });
    if (form.method !== 'POST') throw new Error('Expected a Cloudinary form');
    const body = new FormData();
    for (const [name, value] of Object.entries(form.fields)) body.append(name, value);
    body.append('file', new Blob([new Uint8Array(file)], { type: 'image/jpeg' }), 'check.jpg');
    const response = await fetch(form.url, { method: 'POST', body });
    expect(response.status).toBe(200);
    const answer = (await response.json()) as {
      public_id: string;
      version: number;
      signature: string;
      width: number;
      height: number;
      bytes: number;
    };
    expect(verifyUploadResponse(answer, config.apiSecret)).toBe(true);
    expect(answer).toMatchObject({ width: 4000, height: 3000, bytes: file.length });

    const url = storage.originalUrl({ publicId, format: 'jpg', private: isPrivate })!;
    const original = await fetch(url);
    expect(sha256(Buffer.from(await original.arrayBuffer()))).toBe(sha256(file));

    if (isPrivate) {
      for (const type of ['authenticated', 'upload']) {
        const open = await fetch(
          `https://res.cloudinary.com/${config.cloudName}/image/${type}/${publicId}.jpg`,
        );
        expect(open.ok).toBe(false);
      }
    }
  });
}
