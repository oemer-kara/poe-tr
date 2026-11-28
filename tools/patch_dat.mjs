/**
 * Patch NPCTextAudio.datc64: replace Bestel's English dialogue with Turkish.
 * Reads from the original extracted datc64, writes a patched version.
 *
 * Usage: node tools/patch_dat.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');

// --- Constants ---
const MAGIC = Buffer.from([0xbb, 0xbb, 0xbb, 0xbb, 0xbb, 0xbb, 0xbb, 0xbb]);
const STRING_TERM = Buffer.from([0x00, 0x00, 0x00, 0x00]);
const TEXT_FIELD_OFFSET = 24; // Text column byte offset within each row

// --- Helpers ---
function findMagic(buf) {
  for (let i = 4; i <= buf.length - 8; i++) {
    if (buf[i] === 0xbb && buf.subarray(i, i + 8).equals(MAGIC)) return i;
  }
  return -1;
}

function readUtf16At(vd, offset) {
  if (offset >= vd.length || offset < 0) return null;
  let end = offset;
  while (end + 3 < vd.length && !(vd[end]===0 && vd[end+1]===0 && vd[end+2]===0 && vd[end+3]===0)) {
    end += 2;
  }
  return { text: vd.subarray(offset, end).toString('utf16le'), endPos: end + 4 };
}

function encodeUtf16(str) {
  return Buffer.concat([Buffer.from(str, 'utf16le'), STRING_TERM]);
}

// --- Load translations ---
const trMap = new Map();
import { readdirSync } from 'node:fs';
for (const file of readdirSync(join(projectRoot, 'act1')).filter(f => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(projectRoot, 'act1', file), 'utf-8'));
  for (const entry of data.dialogues) trMap.set(entry.id, entry.tr);
}
console.log(`Loaded ${trMap.size} translations`);

// --- Load and parse datc64 ---
const origPath = join(__dirname, 'NPCTextAudio_original.datc64');
const dat = readFileSync(origPath);
const rowCount = dat.readUInt32LE(0);
const magicOffset = findMagic(dat);
if (magicOffset === -1) throw new Error('Magic not found');

const rowLen = (magicOffset - 4) / rowCount;
// Variable data starts AT the magic (offsets include the 8 magic bytes)
const vd = dat.subarray(magicOffset);

console.log(`Rows: ${rowCount}, RowLen: ${rowLen}, VarData: ${vd.length} bytes`);

// --- Find Bestel rows and their Text string offsets ---
const patches = []; // { rowIdx, varOffset, oldLen, newBytes }

for (let row = 0; row < rowCount; row++) {
  const rowStart = 4 + row * rowLen;
  const idPtr = dat.readUInt32LE(rowStart + 0); // Id field
  const idInfo = readUtf16At(vd, idPtr);
  if (!idInfo) continue;

  const id = idInfo.text;
  if (!trMap.has(id)) continue;

  const textPtr = dat.readUInt32LE(rowStart + TEXT_FIELD_OFFSET);
  const textInfo = readUtf16At(vd, textPtr);
  if (!textInfo) continue;

  const oldStrBytes = textInfo.endPos - textPtr; // includes 4-byte terminator
  const newBytes = encodeUtf16(trMap.get(id));

  patches.push({
    rowIdx: row,
    id,
    varOffset: textPtr,
    oldLen: oldStrBytes,
    newLen: newBytes.length,
    newBytes,
  });

  console.log(`  ${id}: row ${row}, varOff ${textPtr}, ${oldStrBytes} -> ${newBytes.length} bytes`);
}

console.log(`\nPatching ${patches.length} entries...`);

// --- Rebuild variable data ---
// Sort patches by their position in varData
patches.sort((a, b) => a.varOffset - b.varOffset);

// Build a set of replacement regions
const replacements = new Map(); // varOffset -> { oldLen, newBytes }
for (const p of patches) {
  replacements.set(p.varOffset, { oldLen: p.oldLen, newBytes: p.newBytes });
}

// Rebuild varData: copy original, replacing patched regions
const newVdChunks = [];
let pos = 0;
const offsetShift = new Map(); // Maps old offsets to their cumulative shift

let cumulativeShift = 0;

// First pass: compute shifts
const shiftPoints = []; // sorted by position
for (const p of patches) {
  shiftPoints.push({ pos: p.varOffset, oldLen: p.oldLen, newLen: p.newBytes.length });
}

// Build new varData and track shifts
pos = 0;
cumulativeShift = 0;
let patchIdx = 0;

while (pos < vd.length) {
  if (patchIdx < shiftPoints.length && pos === shiftPoints[patchIdx].pos) {
    const sp = shiftPoints[patchIdx];
    const rep = replacements.get(pos);
    newVdChunks.push(rep.newBytes);
    cumulativeShift += (rep.newBytes.length - sp.oldLen);
    pos += sp.oldLen;
    patchIdx++;
  } else {
    // Find next patch point or end
    const nextPatch = patchIdx < shiftPoints.length ? shiftPoints[patchIdx].pos : vd.length;
    const chunkEnd = Math.min(nextPatch, vd.length);
    newVdChunks.push(vd.subarray(pos, chunkEnd));
    pos = chunkEnd;
  }
}

const newVd = Buffer.concat(newVdChunks);
console.log(`VarData: ${vd.length} -> ${newVd.length} bytes (delta: ${newVd.length - vd.length})`);

// --- Update string offsets in fixed rows ---
// Build a shift lookup: for any old offset, compute the new offset
// We need to know how much the data shifted at each position

const shiftTable = []; // { start, oldLen, newLen, shift }
let runningShift = 0;
for (const sp of shiftPoints) {
  shiftTable.push({
    start: sp.pos,
    end: sp.pos + sp.oldLen,
    shift: runningShift,
  });
  runningShift += (sp.newLen - sp.oldLen);
}

function remapOffset(oldOff) {
  let shift = 0;
  for (const entry of shiftTable) {
    if (oldOff < entry.start) break;
    if (oldOff >= entry.start && oldOff < entry.end) {
      // Points into a replaced region — it should be the start
      shift = entry.shift;
      break;
    }
    shift = entry.shift + (shiftTable.indexOf(entry) < shiftTable.length - 1 ? 0 : runningShift - entry.shift);
  }
  // Simpler: count cumulative shift from all patches before this offset
  let s = 0;
  for (const sp of shiftPoints) {
    if (sp.pos >= oldOff) break;
    s += (sp.newLen - sp.oldLen);
  }
  // For offsets AT a patch start, include that patch's shift? No — the new data starts at old + cumulative prior shifts
  return oldOff + s;
}

// All string field offsets in NPCTextAudio row (from schema):
// Id @ 0, Text @ 24, Mono_AudioFile @ 32, Stereo_AudioFile @ 40, Video @ 50
const ALL_STRING_OFFSETS = [0, 24, 32, 40, 50];

const newFixed = Buffer.from(dat.subarray(4, magicOffset));
let remappedCount = 0;

for (let row = 0; row < rowCount; row++) {
  const rowStart = row * rowLen;
  for (const fieldOff of ALL_STRING_OFFSETS) {
    const oldPtr = newFixed.readUInt32LE(rowStart + fieldOff);
    if (oldPtr > 0 && oldPtr < vd.length) {
      const newPtr = remapOffset(oldPtr);
      if (newPtr !== oldPtr) {
        newFixed.writeUInt32LE(newPtr, rowStart + fieldOff);
        remappedCount++;
      }
    }
  }

  // Array fields also have offsets: Characters @ 8 (count+offset), NPCs @ 70, Cooldown @ 107
  // These point to array data in varData, not strings directly, but they still shift
  const ARRAY_OFFSETS = [8, 70, 107]; // offset of the array field; the actual offset is at +8 within
  for (const arrOff of ARRAY_OFFSETS) {
    const countFieldOff = rowStart + arrOff;
    const offsetFieldOff = rowStart + arrOff + 8;
    if (offsetFieldOff + 4 <= newFixed.length) {
      const count = newFixed.readUInt32LE(countFieldOff);
      if (count > 0) {
        const oldOff = newFixed.readUInt32LE(offsetFieldOff);
        if (oldOff > 0 && oldOff < vd.length) {
          const newOff = remapOffset(oldOff);
          if (newOff !== oldOff) {
            newFixed.writeUInt32LE(newOff, offsetFieldOff);
            remappedCount++;
          }
        }
      }
    }
  }

  // foreignrow fields: NPCPortrait @ 86 (rid + unknown, 16 bytes) — the rid is a row index, not a varData offset
  // No remapping needed for foreign keys
}

console.log(`Remapped ${remappedCount} offsets`);

// --- Assemble final file ---
const header = Buffer.alloc(4);
header.writeUInt32LE(rowCount, 0);

const finalDat = Buffer.concat([header, newFixed, newVd]);
const outPath = join(__dirname, 'NPCTextAudio_patched.datc64');
writeFileSync(outPath, finalDat);
console.log(`\nPatched file: ${outPath} (${finalDat.length} bytes)`);

// --- Verify ---
console.log('\nVerification — reading patched file:');
const pdat = readFileSync(outPath);
const pRowCount = pdat.readUInt32LE(0);
const pMagic = findMagic(pdat);
const pVd = pdat.subarray(pMagic);
const pRowLen = (pMagic - 4) / pRowCount;

let verified = 0;
for (let row = 0; row < pRowCount; row++) {
  const rowStart = 4 + row * pRowLen;
  const idPtr = pdat.readUInt32LE(rowStart + 0);
  const idInfo = readUtf16At(pVd, idPtr);
  if (!idInfo) continue;
  if (!trMap.has(idInfo.text)) continue;

  const textPtr = pdat.readUInt32LE(rowStart + TEXT_FIELD_OFFSET);
  const textInfo = readUtf16At(pVd, textPtr);
  const expected = trMap.get(idInfo.text);

  if (textInfo && textInfo.text === expected) {
    verified++;
    console.log(`  OK: ${idInfo.text}`);
  } else {
    console.log(`  FAIL: ${idInfo.text}`);
    console.log(`    Expected: "${expected.substring(0, 50)}..."`);
    console.log(`    Got:      "${textInfo?.text?.substring(0, 50)}..."`);
  }
}
console.log(`\nVerified: ${verified}/${patches.length}`);
