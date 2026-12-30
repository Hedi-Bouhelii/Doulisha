import { askGoogle } from '@doulisha/api';

import { getDb } from '@/server/db';
import { derivedSecret, getServiceDeps } from '@/server/deps';
import { photoIsOurs } from '@/server/google-photos';

/** Enough for a card on a sharp screen. */
const WIDTH = 640;

/**
 * Sends the browser to a photo of Google Maps without giving it our key. Their
 * terms forbid keeping the picture: only the browser remembers it, briefly.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const name = params.get('name') ?? '';
  if (!photoIsOurs(name, params.get('sig') ?? '', derivedSecret('google-photos'))) {
    return new Response(null, { status: 403 });
  }
  const url = await askGoogle(getDb(), getServiceDeps().google, 'photo', (maps) =>
    maps.photo(name, WIDTH),
  );
  if (!url) return new Response(null, { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { Location: url, 'Cache-Control': 'private, max-age=600' },
  });
}
