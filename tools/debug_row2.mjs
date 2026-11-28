import { readFileSync } from 'node:fs';

const dat = readFileSync('C:/Users/okara/src/poe-tr/tools/NPCTextAudio_original.datc64');
const rowCount = dat.readUInt32LE(0);

let magicOffset = -1;
for (let i = 4; i < dat.length - 8; i++) {
  if (dat[i]===0xbb&&dat[i+1]===0xbb&&dat[i+2]===0xbb&&dat[i+3]===0xbb&&dat[i+4]===0xbb&&dat[i+5]===0xbb&&dat[i+6]===0xbb&&dat[i+7]===0xbb) {
    magicOffset = i; break;
  }
}

// Variable data starts AT the magic, not after it (matching pathofexile-dat library)
const vd = dat.subarray(magicOffset);
const rowLen = (magicOffset - 4) / rowCount;
console.log(`Rows: ${rowCount}, RowLen: ${rowLen}, Magic: ${magicOffset}, VarData size: ${vd.length}`);

function readStr(offset) {
  if (offset >= vd.length || offset < 0) return null;
  let end = offset;
  while (end + 3 < vd.length && !(vd[end]===0&&vd[end+1]===0&&vd[end+2]===0&&vd[end+3]===0)) end += 2;
  return vd.subarray(offset, end).toString('utf16le');
}

// Schema offsets (computed from types):
// Id: string(8) @ 0
// Characters: array foreignrow(16) @ 8
// Text: string(8) @ 24
// Mono_AudioFile: string(8) @ 32
// Stereo_AudioFile: string(8) @ 40
// HasStereo: bool(1) @ 48
// _bool: bool(1) @ 49
// Video: string(8) @ 50

const STRING_FIELDS = [
  { name: 'Id', offset: 0 },
  { name: 'Text', offset: 24 },
  { name: 'Mono_AudioFile', offset: 32 },
  { name: 'Stereo_AudioFile', offset: 40 },
  { name: 'Video', offset: 50 },
];

// Verify row 0
console.log('\nRow 0:');
for (const f of STRING_FIELDS) {
  const rowStart = 4;
  const ptr = dat.readUInt32LE(rowStart + f.offset);
  const str = readStr(ptr);
  console.log(`  ${f.name} (+${f.offset}): ptr=${ptr} "${str?.substring(0, 70)}"`);
}

// Find Bestel rows
console.log('\nBestel entries:');
let found = 0;
for (let row = 0; row < rowCount; row++) {
  const rowStart = 4 + row * rowLen;
  const idPtr = dat.readUInt32LE(rowStart + 0);
  const id = readStr(idPtr);
  if (id && id.startsWith('Bestel')) {
    const textPtr = dat.readUInt32LE(rowStart + 24);
    const audioPtr = dat.readUInt32LE(rowStart + 32);
    const text = readStr(textPtr);
    const audio = readStr(audioPtr);
    console.log(`  Row ${row}: Id="${id}", Audio="${audio?.substring(0, 50)}", Text="${text?.substring(0, 60)}..."`);
    found++;
  }
}
console.log(`Total Bestel rows: ${found}`);
