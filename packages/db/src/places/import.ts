/**
 * PLC-01: refreshes the places catalog from OpenStreetMap, one request per
 * governorate. Run weekly by .github/workflows/places-import.yml. The app
 * itself never calls Overpass: it reads the `places` table.
 *
 * Usage: pnpm places:import [--report <file>] [--production]
 */
import { writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

import { GOVERNORATES } from '@doulisha/i18n';

import { createPoolDb } from '../client';
import { loadRootEnv, requireEnv } from '../load-env';
import { type OsmElement, type OsmPlace, overpassQuery, toPlace } from './osm';
import { coverageReport } from './report';
import { placeCoverage, savePlaces } from './save';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const ATTEMPTS = 4;
/** The public server is shared: one request at a time, with a pause between them. */
const PAUSE = 2_000;
const RETRY_PAUSE = 30_000;

async function fetchGovernorate(code: string): Promise<OsmPlace[] | null> {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const response = await fetch(OVERPASS_URL, {
        method: 'POST',
        headers: { 'User-Agent': 'places-import/1.0' },
        body: new URLSearchParams({ data: overpassQuery(code) }),
        signal: AbortSignal.timeout(150_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = (await response.json()) as { elements: OsmElement[]; remark?: string };
      // Overpass answers 200 with a remark when it ran out of time or memory.
      if (body.remark) throw new Error(body.remark);
      if (body.elements.length === 0) throw new Error('no elements');
      return body.elements.flatMap((element) => toPlace(element, code) ?? []);
    } catch (error) {
      console.warn(`${code}: attempt ${attempt} failed (${String(error)})`);
      if (attempt < ATTEMPTS) await wait(RETRY_PAUSE * attempt);
    }
  }
  return null;
}

loadRootEnv();
if (process.env.NEON_BRANCH === 'production' && !process.argv.includes('--production')) {
  console.error('This is the production database. Pass --production if you mean it.');
  process.exit(1);
}
const reportAt = process.argv.indexOf('--report');
const reportFile = reportAt > 0 ? process.argv[reportAt + 1] : undefined;

const startedAt = new Date();
const found: OsmPlace[] = [];
let complete = true;
for (const [code, name] of Object.entries(GOVERNORATES)) {
  const places = await fetchGovernorate(code);
  if (places) found.push(...places);
  else complete = false;
  console.warn(`${name}: ${places ? places.length : 'skipped'}`);
  await wait(PAUSE);
}

const { db, pool } = createPoolDb(requireEnv('DATABASE_URL'));
try {
  const result = await db.transaction((tx) => savePlaces(tx, found, { complete, startedAt }));
  console.warn('Places imported:', result);
  if (reportFile) writeFileSync(reportFile, coverageReport(await placeCoverage(db), startedAt));
  if (!result.complete) {
    console.error('Incomplete import: nothing was marked missing.');
    process.exitCode = 1;
  }
} finally {
  await pool.end();
}
