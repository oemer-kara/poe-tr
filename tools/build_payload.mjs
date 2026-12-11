/**
 * Write installer/payload/ for the release installer:
 *   plan.json   every translation plus each table's string-column layout, so the installer can patch
 *               the player's own (possibly newer) tables without the schema or Node
 *   fonts/      the patched fonts, with the SHA-256 of the game file each one replaces
 *
 * Usage: node tools/build_payload.mjs   (needs network for the dat schema; run tools/patch_fonts.py first)
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlans, loadSchema, columnOffsets } from './patch_dat.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'installer', 'payload');
const fontsDir = join(root, 'tools', 'fonts');
const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

const schemaOf = await loadSchema();
const tables = [];
for (const [name, p] of loadPlans(root)) {
  const { columns, rowLength } = columnOffsets(schemaOf(name));
  tables.push({
    name,
    rowLength,
    stringColumns: columns.filter((c) => c.type === 'string').map((c) => ({ name: c.name, offset: c.offset, array: !!c.array })),
    columns: [...p.columns],
    idOffset: p.byId.size ? columns.find((c) => c.name === 'Id').offset : null,
    byId: Object.fromEntries(p.byId),
    byText: Object.fromEntries(p.byText),
  });
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });
const fonts = [];
for (const file of readdirSync(fontsDir).filter((f) => f.endsWith('_patched.ttf'))) {
  const name = file.replace('_patched', '');
  copyFileSync(join(fontsDir, file), join(out, 'fonts', name));
  fonts.push({ game: `art/2dart/fonts/${name}`, file: name, originalSha256: sha256(join(fontsDir, file.replace('_patched', '_original'))) });
}

writeFileSync(join(out, 'plan.json'), JSON.stringify({ tables, fonts }));
console.log(`${tables.length} tables, ${fonts.length} fonts -> ${out}`);
