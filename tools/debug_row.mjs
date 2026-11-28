import { readFileSync } from 'node:fs';

const dat = readFileSync('C:/Users/okara/src/poe-tr/tools/NPCTextAudio_original.datc64');
const rowCount = dat.readUInt32LE(0);

let magic = -1;
for (let i = 4; i < dat.length - 8; i++) {
  if (dat[i]===0xbb&&dat[i+1]===0xbb&&dat[i+2]===0xbb&&dat[i+3]===0xbb&&dat[i+4]===0xbb&&dat[i+5]===0xbb&&dat[i+6]===0xbb&&dat[i+7]===0xbb) {
    magic = i; break;
  }
}
const varStart = magic + 8;
const rowLen = (magic - 4) / rowCount;
const vd = dat.subarray(varStart);

console.log(`Rows: ${rowCount}, Magic: ${magic}, VarStart: ${varStart}, RowLen: ${rowLen}`);
console.log(`\nRow 0 hex (first 60 bytes):`);
console.log(dat.subarray(4, 64).toString('hex'));

function readStr(offset) {
  if (offset >= vd.length || offset < 0) return null;
  let end = offset;
  while (end + 3 < vd.length && !(vd[end]===0&&vd[end+1]===0&&vd[end+2]===0&&vd[end+3]===0)) end += 2;
  return vd.subarray(offset, end).toString('utf16le');
}

// Try uint32 at every byte offset in row 0
console.log(`\nRow 0 potential string pointers:`);
const row0 = 4;
for (let off = 0; off < rowLen - 3; off++) {
  const val = dat.readUInt32LE(row0 + off);
  if (val > 0 && val < vd.length) {
    const str = readStr(val);
    if (str && str.length >= 3 && str.length < 300 && /^[A-Za-z]/.test(str)) {
      console.log(`  +${off}: ptr=${val} "${str.substring(0, 70)}"`);
    }
  }
}

// Find BestelIntoduction1 in varData and trace back to row
const searchBuf = Buffer.from('BestelIntoduction1', 'utf16le');
for (let i = 0; i < vd.length - searchBuf.length; i += 2) {
  if (vd.subarray(i, i + searchBuf.length).equals(searchBuf)) {
    console.log(`\n"BestelIntoduction1" at varData offset ${i}`);
    // Find which row references this
    for (let row = 0; row < rowCount; row++) {
      const rs = 4 + row * rowLen;
      for (let off = 0; off < rowLen - 3; off++) {
        if (dat.readUInt32LE(rs + off) === i) {
          console.log(`  Referenced by row ${row} at field offset +${off}`);
          // Dump this row's string fields
          for (let fo = 0; fo < rowLen - 3; fo++) {
            const v = dat.readUInt32LE(rs + fo);
            if (v > 0 && v < vd.length) {
              const s = readStr(v);
              if (s && s.length >= 3 && s.length < 300 && /^[A-Za-z\[]/.test(s)) {
                console.log(`    +${fo}: ptr=${v} "${s.substring(0, 70)}"`);
              }
            }
          }
          break;
        }
      }
    }
    break;
  }
}
