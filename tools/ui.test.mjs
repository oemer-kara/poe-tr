import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { strings } = JSON.parse(readFileSync(new URL('../ui/strings.json', import.meta.url), 'utf8'));
const done = strings.filter((s) => s.tr);
const skeleton = (t) => ({
  tokens: (t.match(/<[^>]+>|\{\d*\}|[{}]|%[sd](?![a-z])|\n/g) ?? []).sort(),
  lines: t.split('\n').length,
});

test('ui: translations keep placeholders, tags and line breaks', () => {
  for (const s of done) assert.deepEqual(skeleton(s.tr), skeleton(s.en), s.context);
});
