import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const skeleton = (t) => ({ tags: t.match(/<[^>]+>\{?|\}/g) ?? [], lines: t.split('\r\n').length });

for (const dir of ['divination-cards', 'item-flavour']) {
  const { strings } = JSON.parse(readFileSync(new URL(`../${dir}/flavour.json`, import.meta.url), 'utf8'));

  test(`${dir}: every flavour text is translated`, () => {
    assert.deepEqual(strings.filter((s) => !s.tr).map((s) => s.context), []);
  });

  test(`${dir}: translations keep markup tags, braces and line breaks`, () => {
    for (const s of strings) assert.deepEqual(skeleton(s.tr), skeleton(s.en), s.context);
  });
}
