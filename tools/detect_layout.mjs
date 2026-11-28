/**
 * Auto-detect NPCTextAudio.datc64 field layout by scanning for string pointers.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawDat = readFileSync(join(__dirname, 'NPCTextAudio_original.datc64'));

const MAGIC = Buffer.from([0xbb, 0xbb, 0xbb, 0xbb, 0xbb, 0xbb, 0xbb, 0xbb]);

function findMagic(buf) {
  for (let i = 4; i <= buf.length - 8; i++) {
    if (buf[i] === 0xbb && buf.subarray(i, i + 8).equals(MAGIC)) return i;
  }
  return -1;
}

function readUtf16At(varData, offset) {
  if (offset >= varData.length || offset < 0) return null;
  let end = offset;
  while (end + 3 < varData.length) {
    if (varData[end] === 0 && varData[end+1] === 0 && varData[end+2] === 0 && varData[end+3] === 0) break;
    end += 2;
  }
  if (end <= offset) return '';
  return varData.subarray(offset, end).toString('utf16le');
}

const rowCount = rawDat.readUInt32LE(0);
const magicOffset = findMagic(rawDat);
const tableStart = 4;
const rowLength = (magicOffset - tableStart) / rowCount;
const varStart = magicOffset + 8;
const varData = rawDat.subarray(varStart);

console.log(`Rows: ${rowCount}, Row length: ${rowLength}, VarData size: ${varData.length}`);

// Find a row that belongs to Bestel by scanning ALL rows at ALL possible string offsets
// Try to find which field offset contains "BestelIntoduction1" or similar

console.log('\nScanning for field offsets with Bestel strings...');

// First, let's find where "BestelIntoduction1" is in varData
const searchStr = Buffer.from('BestelIntoduction1', 'utf16le');
let bestelVarPos = -1;
for (let i = 0; i < varData.length - searchStr.length; i += 2) {
  if (varData.subarray(i, i + searchStr.length).equals(searchStr)) {
    bestelVarPos = i;
    break;
  }
}
console.log(`"BestelIntoduction1" found in varData at offset: ${bestelVarPos}`);

if (bestelVarPos >= 0) {
  // Now find which row+field has a uint32 value equal to bestelVarPos
  for (let row = 0; row < rowCount; row++) {
    const rowStart = tableStart + (row * rowLength);
    for (let off = 0; off < rowLength - 3; off++) {
      const val = rawDat.readUInt32LE(rowStart + off);
      if (val === bestelVarPos) {
        console.log(`  Match: row ${row}, field offset ${off}`);
        // Read surrounding fields to understand layout
        console.log(`  Row ${row} string fields:`);
        for (let foff = 0; foff < rowLength - 3; foff++) {
          const ptr = rawDat.readUInt32LE(rowStart + foff);
          if (ptr < varData.length && ptr > 0) {
            const str = readUtf16At(varData, ptr);
            if (str && str.length > 2 && str.length < 500 && /^[\x20-\x7EÀ-ɏ]/.test(str)) {
              console.log(`    offset ${foff}: "${str.substring(0, 80)}${str.length > 80 ? '...' : ''}"`);
            }
          }
        }
        break;
      }
    }
    if (bestelVarPos >= 0 && row > 5000) break; // don't scan forever
  }
}

// Also dump first row's field scan to understand the general layout
console.log('\nRow 0 string fields:');
const rowStart0 = tableStart;
for (let foff = 0; foff < rowLength - 3; foff++) {
  const ptr = rawDat.readUInt32LE(rowStart0 + foff);
  if (ptr < varData.length && ptr > 0) {
    const str = readUtf16At(varData, ptr);
    if (str && str.length > 2 && str.length < 500 && /^[\x20-\x7EÀ-ɏ]/.test(str)) {
      console.log(`  offset ${foff}: "${str.substring(0, 80)}${str.length > 80 ? '...' : ''}"`);
    }
  }
}
