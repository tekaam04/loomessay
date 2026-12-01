// Written with Claude Code
// Pulls US four-year, bachelor's-granting colleges from the College Scorecard
// API (Issues log #9, BUILD_GUIDE section 10) into
// supabase/seed/data/scorecard.json, which build-seed.ts merges into the seed.
//   npm run schools:scorecard
// Needs DATA_GOV_API_KEY in .env.local. The key is used here only; it never
// goes into src/ or the committed JSON.
//
// Filter: still operating, predominantly awards bachelor's degrees, in the 50
// states or DC (state FIPS 1–56; territories are 60+).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ScorecardSchool } from '../supabase/seed/schoolData';
import { need } from './db';

const out = join(dirname(fileURLToPath(import.meta.url)), '../supabase/seed/data/scorecard.json');
const key = need('DATA_GOV_API_KEY');
const base = 'https://api.data.gov/ed/collegescorecard/v1/schools';
const fields = ['id', 'school.name', 'school.alias', 'school.city', 'school.state'];

interface Page {
  metadata: { total: number; page: number; per_page: number };
  results: Record<string, string | number | null>[];
}

async function page(n: number): Promise<Page> {
  const params = new URLSearchParams({
    api_key: key,
    'school.operating': '1',
    'school.degrees_awarded.predominant': '3',
    'school.state_fips__range': '1..56',
    fields: fields.join(','),
    per_page: '100',
    page: String(n),
    sort: 'id',
  });
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${base}?${params}`);
    if (res.ok) return (await res.json()) as Page;
    if (attempt >= 3) throw new Error(`Scorecard page ${n}: HTTP ${res.status}`);
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

const first = await page(0);
const pages = Math.ceil(first.metadata.total / first.metadata.per_page);
const rows = [...first.results];
for (let n = 1; n < pages; n++) rows.push(...(await page(n)).results);

const schools: ScorecardSchool[] = rows
  .map((r) => ({
    unitId: Number(r.id),
    name: String(r['school.name']).trim(),
    alias: r['school.alias'] ? String(r['school.alias']).trim() : null,
    city: String(r['school.city'] ?? '').trim(),
    state: String(r['school.state'] ?? '').trim(),
  }))
  .sort((a, b) => a.unitId - b.unitId);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(
  out,
  JSON.stringify(
    {
      source: `${base} (school.operating=1, school.degrees_awarded.predominant=3, states and DC)`,
      fetchedOn: new Date().toISOString().slice(0, 10),
      schools,
    },
    null,
    1,
  ) + '\n',
);
console.log(`Wrote ${schools.length} schools to ${out}`);
