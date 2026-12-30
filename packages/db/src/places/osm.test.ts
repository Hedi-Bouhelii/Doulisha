import { describe, expect, it } from 'vitest';

import { type OsmElement, overpassQuery, toPlace } from './osm';
import { coverageReport } from './report';

const node = (tags: Record<string, string>, more: Partial<OsmElement> = {}): OsmElement => ({
  type: 'node',
  id: 1,
  lat: 36.7,
  lon: 8.6,
  tags,
  ...more,
});

describe('OpenStreetMap elements as places (PLC-01)', () => {
  it('keeps the names by language and drops mapping notes', () => {
    const place = toPlace(
      node({ tourism: 'museum', name: 'شمتو', 'name:fr': 'Chemtou', source: 'survey', fee: 'yes' }),
      'TN-32',
    );
    expect(place).toMatchObject({
      category: 'culture',
      kind: 'museum',
      name: 'شمتو',
      nameAr: 'شمتو',
      nameFr: 'Chemtou',
      nameEn: null,
      governorate: 'TN-32',
      location: { lat: 36.7, lng: 8.6 },
      tags: { tourism: 'museum', name: 'شمتو', 'name:fr': 'Chemtou', fee: 'yes' },
    });
  });

  it('does not take a protected old town for a nature reserve', () => {
    const medina = { name: 'Médina', boundary: 'protected_area', tourism: 'attraction' };
    expect(toPlace(node(medina), 'TN-11')?.kind).toBe('attraction');
    const marsh = { name: 'Sebkha', boundary: 'protected_area' };
    expect(toPlace(node(marsh), 'TN-11')?.kind).toBe('nature_reserve');
  });

  it('uses the centre of an area', () => {
    const area = node(
      { leisure: 'park', name: 'Belvédère' },
      { type: 'way', lat: undefined, lon: undefined, center: { lat: 36.82, lon: 10.17 } },
    );
    expect(toPlace(area, 'TN-11')?.location).toEqual({ lat: 36.82, lng: 10.17 });
  });

  it('keeps a viewpoint without a name, but not a hotel or a wood', () => {
    expect(toPlace(node({ tourism: 'viewpoint' }), 'TN-32')?.name).toBeNull();
    expect(toPlace(node({ tourism: 'hotel' }), 'TN-32')).toBeNull();
    expect(toPlace(node({ natural: 'wood' }), 'TN-32')).toBeNull();
    // A word for the thing is not its name.
    expect(toPlace(node({ historic: 'ruins', name: 'Ruines' }), 'TN-32')).toBeNull();
    expect(toPlace(node({ natural: 'beach', name: 'plage' }), 'TN-32')?.name).toBeNull();
  });

  it('leaves out private places and anything out of scope', () => {
    expect(
      toPlace(node({ leisure: 'pitch', name: 'Club', access: 'private' }), 'TN-32'),
    ).toBeNull();
    expect(toPlace(node({ amenity: 'bank', name: 'Banque' }), 'TN-32')).toBeNull();
  });

  it('asks for one governorate, positions and tags only', () => {
    const query = overpassQuery('TN-32');
    expect(query).toContain('["ISO3166-2"="TN-32"]');
    expect(query).toContain('["natural"~"^(beach|cave_entrance|spring|peak|wood)$"]');
    expect(query).toContain('nwr(area.a)["historic"];');
    expect(query).toContain('out center tags;');
  });
});

it('writes the coverage by kind and governorate', () => {
  const report = coverageReport(
    [
      { category: 'nature', kind: 'beach', governorate: 'TN-32', total: 7, named: 2 },
      { category: 'nature', kind: 'beach', governorate: 'TN-21', total: 3, named: 3 },
    ],
    new Date('2026-12-30T00:00:00Z'),
  );
  expect(report).toContain('**10 places**');
  expect(report).toContain('| nature | beach | 10 | 5 | 2 |');
  expect(report).toContain('| Jendouba | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |');
  expect(report).toContain('© OpenStreetMap contributors');
});
