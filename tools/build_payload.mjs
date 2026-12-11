/**
 * Write installer/payload/ for the release installer:
 *   plan.json   every translation, split by category (the installer's choices), plus each table's
 *               string-column layout, so the installer can patch the player's own (possibly newer)
 *               tables without the schema or Node
 *   fonts/      the patched fonts, with the SHA-256 of the game file each one replaces
 *
 * Usage: node tools/build_payload.mjs   (needs network for the dat schema; run tools/patch_fonts.py first)
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlans, loadSchema, columnOffsets } from './patch_dat.mjs';

// The installer's choices, in merge order: patch_dat reads story (act*), divination-cards, item-flavour,
// ui, then leagues, and a later file wins on the same English text, so the installer merges in this order too.
// Each example is a real translation, looked up below so it never drifts from the files.
const CATEGORIES = [
  { id: 'story', title: 'Hikâye (Act 1-11)', description: 'NPC diyalogları, boss replikleri, görev adları, görev günlüğü ve diyalog seçenekleri',
    example: { file: 'act1/merveil.json', key: 'MerveilExitWrath', speaker: 'Merveil' } },
  { id: 'divination-cards', title: 'Divination Card alt yazıları', description: 'Kartların altındaki sözler',
    example: { file: 'divination-cards/flavour.json', key: "Vinia's Token", speaker: "Vinia's Token" } },
  { id: 'item-flavour', title: 'Eşya alt yazıları', description: 'Unique, harita, scarab, fragman ve gem alt yazıları',
    example: { file: 'item-flavour/flavour.json', key: 'UniqueOneHandSword1' } },
  { id: 'ui', title: 'Arayüz', description: 'Menüler, düğmeler, ipuçları, hata mesajları ve eğitimler',
    example: { file: 'ui/strings.json', en: ['Log In', 'Options', 'Credits'] } },
  { id: 'leagues', title: 'Lig mekanikleri', description: '27 lig, Atlas ve lig NPC\'leri: Einhar, Alva, Jun, Kirac, Zana ve diğerleri',
    example: { file: 'leagues/bestiary/Einhar.json', key: 'EinharBeastCapture1', speaker: 'Einhar' } },
];

function example({ file, key, en, speaker }) {
  const data = JSON.parse(readFileSync(join(root, file), 'utf8'));
  const rows = data.dialogues ?? data.strings;
  if (en) return en.map((e) => rows.find((r) => r.en === e)?.tr ?? fail(e)).join(' · ');
  const tr = rows.find((r) => (r.id ?? r.context) === key)?.tr ?? fail(key);
  return speaker ? `${speaker}: “${tr}”` : `“${tr}”`;
}
function fail(what) { throw new Error(`build_payload: example "${what}" not found`); }

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'installer', 'payload');
const fontsDir = join(root, 'tools', 'fonts');
const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

const schemaOf = await loadSchema();
const tables = [];
const counts = {};
for (const [name, p] of loadPlans(root)) {
  const { columns, rowLength } = columnOffsets(schemaOf(name));
  for (const cat of p.sets.keys()) if (!CATEGORIES.some((c) => c.id === cat)) throw new Error(`unknown category ${cat}`);
  const sets = CATEGORIES.filter((c) => p.sets.has(c.id)).map((c) => {
    const set = p.sets.get(c.id);
    counts[c.id] = (counts[c.id] ?? 0) + set.byId.size + set.byText.size;
    return { category: c.id, byId: Object.fromEntries(set.byId), byText: Object.fromEntries(set.byText) };
  });
  tables.push({
    name,
    rowLength,
    stringColumns: columns.filter((c) => c.type === 'string').map((c) => ({ name: c.name, offset: c.offset, array: !!c.array })),
    columns: [...p.columns],
    idOffset: p.byId.size ? columns.find((c) => c.name === 'Id').offset : null,
    sets,
  });
}
const categories = CATEGORIES.map((c) => ({ id: c.id, title: c.title, description: c.description, count: counts[c.id] ?? 0, example: example(c.example) }));

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });
const fonts = [];
for (const file of readdirSync(fontsDir).filter((f) => f.endsWith('_patched.ttf'))) {
  const name = file.replace('_patched', '');
  copyFileSync(join(fontsDir, file), join(out, 'fonts', name));
  fonts.push({ game: `art/2dart/fonts/${name}`, file: name, originalSha256: sha256(join(fontsDir, file.replace('_patched', '_original'))) });
}

writeFileSync(join(out, 'plan.json'), JSON.stringify({ categories, tables, fonts }));
console.log(`${tables.length} tables, ${fonts.length} fonts -> ${out}`);
for (const c of categories) console.log(`  ${c.id}: ${c.count} | ${c.example}`);
