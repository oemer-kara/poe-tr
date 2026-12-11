/**
 * Patch PoE .datc64 tables with the Turkish translations in act*\/*.json, leagues/, divination-cards/ and item-flavour/.
 *
 * Translation files come in two shapes:
 *   - NPC dialogue: { npc, act, dialogues: [{ id, en, tr }] }       -> NPCTextAudio.Text, matched by row Id
 *   - Text table:   { table, columns: [...], strings: [{ en, tr }] } -> those columns, matched by English text
 *
 * For each table it reads tools/<Table>_original.datc64 and writes tools/<Table>_patched.datc64.
 * Translated strings are appended to the end of the variable data section and the row (or array)
 * pointers are moved to them, so no other offset in the file changes.
 *
 * Usage: node tools/patch_dat.mjs   (needs network: fetches the dat schema like `npx pathofexile-dat`)
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readDatFile, readColumn } from 'pathofexile-dat/dat.js';

const MAGIC = Buffer.alloc(8, 0xbb);
const TERM = Buffer.alloc(4);
const SIZE = { bool: 1, u8: 1, i8: 1, u16: 2, i16: 2, u32: 4, i32: 4, f32: 4, enumrow: 4,
  u64: 8, i64: 8, f64: 8, string: 8, row: 8, foreignrow: 16 };

/** Byte offset of each schema column within a row, plus the total row length. */
export function columnOffsets(columns) {
  let offset = 0;
  const out = columns.map((c) => {
    const at = offset;
    const size = c.array ? 16 : SIZE[c.type] * (c.interval ? 2 : 1);
    if (!size) throw new Error(`Unknown column type "${c.type}" for ${c.name}`);
    offset += size;
    return { ...c, offset: at };
  });
  return { columns: out, rowLength: offset };
}

function readString(vd, at) {
  let end = at;
  while (end + 3 < vd.length && vd.readUInt32LE(end) !== 0) end += 2;
  return vd.subarray(at, end).toString('utf16le');
}

/**
 * Returns a patched copy of `bytes`. `translate(columnName, english, rowIdx)` returns the
 * replacement string, or undefined to keep the original.
 */
export function patchDat(bytes, schemaColumns, translate) {
  const dat = readDatFile('.datc64', bytes);
  const { columns, rowLength } = columnOffsets(schemaColumns);
  if (rowLength !== dat.rowLength) {
    throw new Error(`Schema row length ${rowLength} != file row length ${dat.rowLength}`);
  }
  const fixed = Buffer.from(dat.dataFixed);
  const vd = Buffer.from(dat.dataVariable);
  const appended = [];
  const appendedAt = new Map(); // translated string -> new offset, so repeats share one copy
  let end = vd.length;

  // Repoint the 8-byte string pointer stored at buf[at] if its string has a translation.
  const patchPointer = (buf, at, column, row) => {
    const tr = translate(column, readString(vd, buf.readUInt32LE(at)), row);
    if (tr === undefined) return;
    if (!appendedAt.has(tr)) {
      const encoded = Buffer.concat([Buffer.from(tr, 'utf16le'), TERM]);
      appended.push(encoded);
      appendedAt.set(tr, end);
      end += encoded.length;
    }
    buf.writeBigUInt64LE(BigInt(appendedAt.get(tr)), at);
  };

  for (const c of columns.filter((c) => c.type === 'string')) {
    for (let row = 0; row < dat.rowCount; row++) {
      const at = row * rowLength + c.offset;
      if (!c.array) {
        patchPointer(fixed, at, c.name, row);
        continue;
      }
      const count = fixed.readUInt32LE(at);
      const arrAt = fixed.readUInt32LE(at + 8);
      // Array elements live in vd; arrays shared between rows get the same translation anyway.
      for (let i = 0; i < count; i++) patchPointer(vd, arrAt + i * 8, c.name, row);
    }
  }

  const head = Buffer.alloc(4);
  head.writeUInt32LE(dat.rowCount, 0);
  return Buffer.concat([head, fixed, vd, ...appended]);
}

// --- CLI ---

/** The installer's choice a translation folder belongs to: story (act*), leagues, ui, item-flavour, divination-cards. */
export const categoryOf = (dir) => (dir.startsWith('act') ? 'story' : dir.startsWith('leagues/') ? 'leagues' : dir);

/**
 * Read every translation file under `root`: table -> { byId: Map, byText: Map, columns: Set, sets: Map }.
 * `sets` holds the same entries split by category (categoryOf) for the installer's choices.
 */
export function loadPlans(root) {
  const plans = new Map();
  const plan = (table) => {
    if (!plans.has(table)) plans.set(table, { byId: new Map(), byText: new Map(), columns: new Set(), sets: new Map() });
    return plans.get(table);
  };
  const setOf = (p, dir) => {
    const cat = categoryOf(dir);
    if (!p.sets.has(cat)) p.sets.set(cat, { byId: new Map(), byText: new Map() });
    return p.sets.get(cat);
  };
  const leagueDirs = existsSync(join(root, 'leagues'))
    ? readdirSync(join(root, 'leagues'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `leagues/${e.name}`)
    : [];
  for (const dir of [...readdirSync(root).filter((d) => /^(act\d+|divination-cards|item-flavour|ui)$/.test(d)), ...leagueDirs]) {
    for (const file of readdirSync(join(root, dir)).filter((f) => f.endsWith('.json'))) {
      const data = JSON.parse(readFileSync(join(root, dir, file), 'utf-8'));
      if (data.dialogues) {
        const p = plan('NPCTextAudio');
        p.columns.add('Text');
        const set = setOf(p, dir);
        for (const d of data.dialogues) if (d.tr) { p.byId.set(d.id, d.tr); set.byId.set(d.id, d.tr); }
      } else {
        const p = plan(data.table);
        data.columns.forEach((c) => p.columns.add(c));
        const set = setOf(p, dir);
        for (const s of data.strings) if (s.tr) { p.byText.set(s.en, s.tr); set.byText.set(s.en, s.tr); }
      }
    }
  }
  return plans;
}

/** Fetch the dat schema; returns table name -> PoE1 schema columns. */
export async function loadSchema() {
  const { SCHEMA_URL, ValidFor } = await import('pathofexile-dat-schema');
  const schema = await (await fetch(SCHEMA_URL)).json();
  return (table) => {
    const tables = schema.tables.filter((t) => t.name === table);
    return (tables.find((t) => t.validFor & ValidFor.PoE1) ?? tables[0]).columns;
  };
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const toolsDir = join(root, 'tools');
  const plans = loadPlans(root);
  const schemaOf = await loadSchema();
  for (const [table, p] of plans) {
    const origPath = join(toolsDir, `${table}_original.datc64`);
    if (!existsSync(origPath)) {
      console.log(`SKIP ${table}: ${origPath} not found (extract it from the GGPK with VisualGGPK2)`);
      continue;
    }
    const sch = { columns: schemaOf(table) };
    const bytes = readFileSync(origPath);

    let ids = [];
    if (p.byId.size) {
      const { columns } = columnOffsets(sch.columns);
      const idCol = columns.find((c) => c.name === 'Id');
      ids = readColumn({ offset: idCol.offset, type: { string: {} } }, readDatFile('.datc64', bytes));
    }
    let count = 0;
    const out = patchDat(bytes, sch.columns, (column, en, row) => {
      if (!p.columns.has(column)) return undefined;
      const tr = p.byId.get(ids[row]) ?? p.byText.get(en);
      if (tr !== undefined) count++;
      return tr;
    });

    // Self-check: the library must still read every row of the patched file.
    const check = readDatFile('.datc64', out);
    if (check.rowCount !== readDatFile('.datc64', bytes).rowCount) throw new Error(`${table}: row count changed`);
    const outPath = join(toolsDir, `${table}_patched.datc64`);
    writeFileSync(outPath, out);
    console.log(`${table}: ${count} strings translated -> ${outPath}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
