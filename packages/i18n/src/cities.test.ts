import { describe, expect, it } from 'vitest';

import { citiesMatching, cityName, cityNames, cityPosition, citySpellings } from './cities';
import { locales } from './locales';

describe('city names (F-12)', () => {
  it('shows a town in the reader’s language, however it was typed', () => {
    expect(cityName('Sousse', 'ar')).toBe('سوسة');
    expect(cityName('sidi bou said', 'fr')).toBe('Sidi Bou Saïd');
    expect(cityName('تونس', 'en')).toBe('Tunis');
    expect(cityName('اريانه', 'fr')).toBe('Ariana');
  });

  it('keeps a name it does not know, and an empty one empty', () => {
    expect(cityName('Oued Ellil', 'ar')).toBe('Oued Ellil');
    expect(cityName(null, 'ar')).toBeNull();
    // An empty form field stays text.
    expect(cityName('', 'ar')).toBe('');
  });

  it('has one distinct name per town and language', () => {
    for (const locale of locales) {
      const names = cityNames(locale);
      expect(new Set(names).size).toBe(names.length);
      for (const name of names) expect(cityName(name, locale)).toBe(name);
    }
  });

  it('finds every spelling for a search', () => {
    expect(citySpellings('Béja')).toEqual(['Béja', 'Beja', 'باجة']);
    expect(citySpellings('Oued Ellil')).toEqual(['Oued Ellil']);
    expect(citiesMatching('الحمام')).toContain('Hammamet');
    expect(citiesMatching('s')).toEqual([]);
  });

  it('knows where every town is, in Tunisia', () => {
    for (const city of cityNames('ar')) {
      const { lat, lng } = cityPosition(city)!;
      expect(lat).toBeGreaterThan(30.2);
      expect(lat).toBeLessThan(37.6);
      expect(lng).toBeGreaterThan(7.5);
      expect(lng).toBeLessThan(11.6);
    }
    expect(cityPosition('Atlantis')).toBeNull();
  });
});
