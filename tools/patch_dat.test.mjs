import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDatFile, readColumn } from 'pathofexile-dat/dat.js';
import { patchDat } from './patch_dat.mjs';

// Tiny datc64: 2 rows of { Name: string, Pins: string[], N: i32 }.
// Row 0: Name "Hello", Pins ["Go", "Hello"], N 7. Row 1: Name "Bye", Pins [], N 9.
const COLUMNS = [
  { name: 'Name', type: 'string', array: false },
  { name: 'Pins', type: 'string', array: true },
  { name: 'N', type: 'i32', array: false },
];

function buildDat() {
  const str = (s) => Buffer.concat([Buffer.from(s, 'utf16le'), Buffer.alloc(4)]);
  const vd = [Buffer.alloc(8, 0xbb)];
  let len = 8;
  const put = (buf) => { const at = len; vd.push(buf); len += buf.length; return at; };
  const hello = put(str('Hello')), go = put(str('Go')), bye = put(str('Bye'));
  const pins = Buffer.alloc(16);
  pins.writeUInt32LE(go, 0);
  pins.writeUInt32LE(hello, 8);
  const pinsAt = put(pins);

  const row = (name, count, arr, n) => {
    const r = Buffer.alloc(28);
    r.writeUInt32LE(name, 0);
    r.writeUInt32LE(count, 8);
    r.writeUInt32LE(arr, 16);
    r.writeInt32LE(n, 24);
    return r;
  };
  const head = Buffer.alloc(4);
  head.writeUInt32LE(2, 0);
  return Buffer.concat([head, row(hello, 2, pinsAt, 7), row(bye, 0, 0, 9), ...vd]);
}

function read(bytes) {
  const dat = readDatFile('.datc64', bytes);
  const col = (offset, type) => readColumn({ offset, type }, dat);
  return {
    Name: col(0, { string: {} }),
    Pins: col(8, { array: true, string: {} }),
    N: col(24, { integer: { unsigned: false, size: 4 } }),
  };
}

const TR = { Hello: 'Merhaba', Go: 'Git' };

test('translates string and string-array columns, keeps everything else', () => {
  const out = patchDat(buildDat(), COLUMNS, (_col, en) => TR[en]);
  assert.deepEqual(read(out), {
    Name: ['Merhaba', 'Bye'],
    Pins: [['Git', 'Merhaba'], []],
    N: [7, 9],
  });
});

test('passes column name and row index to translate', () => {
  const calls = [];
  patchDat(buildDat(), COLUMNS, (col, en, row) => { calls.push(`${col}:${row}:${en}`); });
  assert.deepEqual(calls.sort(), ['Name:0:Hello', 'Name:1:Bye', 'Pins:0:Go', 'Pins:0:Hello']);
});

test('rejects a schema that does not match the row length', () => {
  assert.throws(() => patchDat(buildDat(), COLUMNS.slice(0, 2), () => {}), /row length/);
});
