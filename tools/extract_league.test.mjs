import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify } from './extract_league.mjs';

test('classify routes audio paths to leagues', () => {
  const p = (s) => `Audio/Dialogue/${s}.ogg`;
  assert.deepEqual(classify(p('Leagues/Mercenaries/Scion1/Line1')), { league: 'mercenaries', speaker: 'Scion1' });
  assert.deepEqual(classify(p('Leagues/Abyss/Line1')), { league: 'abyss', speaker: 'misc' });
  assert.deepEqual(classify(p('NPC/TullinaWild/Line1')), { league: 'heist', speaker: 'TullinaWild' });
  assert.equal(classify(p('NPC/Bestel/Line1')), null);
  assert.equal(classify(p('MTX/Hideout/Line1')), null);
  assert.equal(classify(''), null);
});
