import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (name: string, secret: string) =>
  createHmac('sha256', secret).update(name).digest('base64url');

/** Our address for a photo of Google Maps. Signed, because each one shown is billed. */
export function googlePhotoUrl(name: string, secret: string): string {
  return `/api/places/photo?${new URLSearchParams({ name, sig: sign(name, secret) })}`;
}

export function photoIsOurs(name: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(sign(name, secret));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
