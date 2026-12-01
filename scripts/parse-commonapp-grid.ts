// Written with Claude Code
// Downloads Common App's 2026–27 "First-year deadlines, fees and requirements"
// grid and writes every college row's round dates to
// supabase/seed/data/commonapp-grid.json (Issues log #9).
//   npm run schools:grid
// The PDF goes to a temp folder and is read as data only (pdfjs text layer).
//
// Note: the grid's "Supplements: Writing" column is empty for every row in
// this edition, so the grid can't say which schools have no supplement; new
// schools get needs_student_prompts instead (see build-seed.ts).
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  GRID_SOURCE_URL,
  parseGridPage,
  type GridRow,
  type TextItem,
} from '../supabase/seed/schoolData';

const out = join(
  dirname(fileURLToPath(import.meta.url)),
  '../supabase/seed/data/commonapp-grid.json',
);

const res = await fetch(GRID_SOURCE_URL);
if (!res.ok) throw new Error(`Grid download: HTTP ${res.status}`);
const bytes = new Uint8Array(await res.arrayBuffer());
writeFileSync(join(mkdtempSync(join(tmpdir(), 'loom-grid-')), 'ReqGrid.pdf'), bytes);

const doc = await getDocument({ data: bytes, isEvalSupported: false }).promise;
const rows: GridRow[] = [];
let edition = '';
let updated = '';
for (let n = 1; n <= doc.numPages; n++) {
  const page = await doc.getPage(n);
  const content = await page.getTextContent();
  const items: TextItem[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str.trim()) continue;
    items.push({ x: it.transform[4] as number, y: it.transform[5] as number, str: it.str });
  }
  if (n === 1) {
    edition = items.find((i) => /^\d{4}-\d{2}$/.test(i.str.trim()))?.str.trim() ?? '';
    updated = items.find((i) => /^\d{2}-\d{2}-\d{4}$/.test(i.str.trim()))?.str.trim() ?? '';
  }
  rows.push(...parseGridPage(items, n));
}
if (edition !== '2026-27') throw new Error(`Expected the 2026-27 grid, found "${edition}"`);

writeFileSync(
  out,
  JSON.stringify(
    {
      source: GRID_SOURCE_URL,
      edition,
      updated,
      fetchedOn: new Date().toISOString().slice(0, 10),
      rows,
    },
    null,
    1,
  ) + '\n',
);
const odd = rows.filter((r) => r.other.length || !r.name);
console.log(`Wrote ${rows.length} grid rows (${edition}, updated ${updated}) to ${out}`);
if (odd.length) console.log('Rows with unexpected cells:', odd.slice(0, 20));
