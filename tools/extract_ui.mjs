/**
 * Dumps ClientStrings (UI text) to ui/strings.json skeleton: { table, columns, strings: [{context, en, tr}] }.
 * Existing `tr` values are kept, so re-running is safe. Needs tools/ClientStrings_original.datc64.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatFile, readColumn } from 'pathofexile-dat/dat.js';
import { columnOffsets } from './patch_dat.mjs';

const { SCHEMA_URL, ValidFor } = await import('pathofexile-dat-schema');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const schema = await (await fetch(SCHEMA_URL)).json();
const tables = schema.tables.filter((t) => t.name === 'ClientStrings');
const sch = tables.find((t) => t.validFor & ValidFor.PoE1) ?? tables[0];
const dat = readDatFile('.datc64', readFileSync(join(root, 'tools/ClientStrings_original.datc64')));
const { columns } = columnOffsets(sch.columns);
const col = (n) => { const c = columns.find((c) => c.name === n); return readColumn({ offset: c.offset, type: { string: {} } }, dat); };
const ids = col('Id'), text = col('Text');

const out = join(root, 'ui/strings.json');
mkdirSync(dirname(out), { recursive: true });
const old = existsSync(out) ? new Map(JSON.parse(readFileSync(out, 'utf-8')).strings.map((s) => [s.en, s.tr])) : new Map();
const seen = new Set(), strings = [];
ids.forEach((id, i) => {
  if (!text[i] || seen.has(text[i])) return; // patch matches by English text, so one entry per text
  seen.add(text[i]);
  strings.push({ context: id, en: text[i], tr: old.get(text[i]) ?? '' });
});
writeFileSync(out, JSON.stringify({ table: 'ClientStrings', columns: ['Text'], strings }, null, 2));
console.log(`${strings.length} unique of ${ids.length} rows -> ${out}; schema cols: ${sch.columns.map((c) => c.name).join(',')}`);
