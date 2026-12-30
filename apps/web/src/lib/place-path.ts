const SLUG_MAX = 60;

/** `/places/<id>-<name>`: the id finds the place, the name is for people and search engines. */
export function placePath({ id, name }: { id: string; name: string | null }): string {
  const slug = (name ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .slice(0, SLUG_MAX)
    .replace(/^-|-$/g, '');
  return `/places/${id}${slug && `-${slug}`}`;
}

/** The id at the start of the last part of the address, or null. */
export function placeIdOf(segment: string): string | null {
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}(?=-|$)/.exec(segment)?.[0] ?? null;
}
