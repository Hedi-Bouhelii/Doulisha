import { describe, expect, it } from 'vitest';

import { placeIdOf, placePath } from './place-path';

const id = '0b8d2c1e-7a34-4c55-9d1f-2f6f0c9a1b23';

describe('placePath', () => {
  it('ends with the name, readable in both alphabets', () => {
    expect(placePath({ id, name: 'Grotte de l’Haouaria (entrée)' })).toBe(
      `/places/${id}-grotte-de-l-haouaria-entree`,
    );
    expect(placePath({ id, name: 'شَاطئ راس الجبل' })).toBe(`/places/${id}-شاطى-راس-الجبل`);
  });

  it('is the id alone without a name', () => {
    expect(placePath({ id, name: null })).toBe(`/places/${id}`);
    expect(placePath({ id, name: '…' })).toBe(`/places/${id}`);
  });

  it('is read back whatever follows the id', () => {
    expect(placeIdOf(id)).toBe(id);
    expect(placeIdOf(`${id}-old-name`)).toBe(id);
    expect(placeIdOf(`${id}0`)).toBeNull();
    expect(placeIdOf('grotte')).toBeNull();
  });
});
