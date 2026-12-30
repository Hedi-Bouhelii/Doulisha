import { cityName, GOVERNORATES } from '@doulisha/i18n';

import type { placeCoverage } from './save';

type Coverage = Awaited<ReturnType<typeof placeCoverage>>;

const CATEGORIES = ['nature', 'camping', 'parks', 'sport', 'stays', 'culture', 'wellness'] as const;
const sum = (rows: Coverage) => rows.reduce((total, row) => total + row.total, 0);
const row = (cells: (string | number)[]) => `| ${cells.join(' | ')} |`;

/** PLC-01: how many places we have per kind and per governorate, in Markdown. */
export function coverageReport(coverage: Coverage, date: Date): string {
  const kinds = [...new Set(coverage.map((c) => `${c.category}/${c.kind}`))].sort();
  return [
    '# Places coverage',
    '',
    `Written by \`pnpm places:import --report\` on ${date.toISOString().slice(0, 10)}. Data © OpenStreetMap contributors, ODbL.`,
    '',
    `**${sum(coverage)} places** can be proposed. Hidden places and places OpenStreetMap no longer has are left out. Forests, parks, sports grounds, hotels and historic places without a name are not imported.`,
    '',
    '## By kind',
    '',
    row(['Category', 'Kind', 'Places', 'With a name', 'Governorates (of 24)']),
    row(['---', '---', '---:', '---:', '---:']),
    ...kinds.map((key) => {
      const rows = coverage.filter((c) => `${c.category}/${c.kind}` === key);
      const [category = '', kind = ''] = key.split('/');
      const named = rows.reduce((total, r) => total + r.named, 0);
      return row([category, kind, sum(rows), named, rows.length]);
    }),
    '',
    '## By governorate',
    '',
    row(['Governorate', ...CATEGORIES, 'All']),
    row(['---', ...CATEGORIES.map(() => '---:'), '---:']),
    ...Object.entries(GOVERNORATES).map(([code, name]) => {
      const rows = coverage.filter((c) => c.governorate === code);
      return row([
        cityName(name, 'fr'),
        ...CATEGORIES.map((category) => sum(rows.filter((r) => r.category === category))),
        sum(rows),
      ]);
    }),
    '',
  ].join('\n');
}
