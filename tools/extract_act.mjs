/**
 * Write quest and dialogue-option translation files for one act from export/tables/English.
 * Existing `tr` values are kept, so it is safe to re-run after a game patch.
 *
 *   act<N>/quests.json            Quest.Name
 *   act<N>/quest_log.json         QuestStates.Text / Message / MapPinsTexts
 *   act<N>/dialogue_options.json  NPCTalk.DialogueOption / DialogueOption2 for the act's NPCs
 *                                 (NPCs that have a line in one of act<N>'s NPC dialogue files)
 *
 * Usage: node tools/extract_act.mjs 1
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const act = Number(process.argv[2]);
if (!act) throw new Error('Usage: node tools/extract_act.mjs <act number>');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const actDir = join(root, `act${act}`);
const table = (name) => JSON.parse(readFileSync(join(root, 'export/tables/English', `${name}.json`), 'utf-8'));

function write(file, tableName, columns, items) {
  const path = join(actDir, file);
  const old = existsSync(path) ? JSON.parse(readFileSync(path, 'utf-8')).strings : [];
  const oldTr = new Map(old.map((s) => [s.en, s.tr]));
  const seen = new Set();
  const strings = [];
  for (const { en, context } of items) {
    if (!en || seen.has(en)) continue;
    seen.add(en);
    strings.push({ context, en, tr: oldTr.get(en) ?? '' });
  }
  writeFileSync(path, JSON.stringify({ table: tableName, columns, strings }, null, 2) + '\n');
  console.log(`${path}: ${strings.length} strings`);
}

// Quests
const quests = table('Quest').filter((q) => q.Act === act);
const questName = new Map(quests.map((q) => [q._index, q.Name]));
write('quests.json', 'Quest', ['Name'], quests.map((q) => ({ en: q.Name, context: q.Id })));

const logItems = [];
for (const s of table('QuestStates').filter((s) => questName.has(s.Quest))) {
  const context = questName.get(s.Quest);
  logItems.push({ en: s.Text, context }, { en: s.Message, context });
  for (const pin of s.MapPinsTexts) logItems.push({ en: pin, context: `${context} (map pin)` });
}
write('quest_log.json', 'QuestStates', ['Text', 'Message', 'MapPinsTexts'], logItems);

// Dialogue options of the NPCs this act's dialogue files cover
const dialogueIds = new Set();
for (const f of readdirSync(actDir).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(actDir, f), 'utf-8'));
  if (data.dialogues) data.dialogues.forEach((d) => dialogueIds.add(d.id));
}
const audioRows = new Set(table('NPCTextAudio').filter((r) => dialogueIds.has(r.Id)).map((r) => r._index));
const talk = table('NPCTalk');
const npcs = new Set(talk.filter((t) => t.NPCTextAudioKeys.some((k) => audioRows.has(k))).map((t) => t.NPCKey));
const optionItems = [];
for (const t of talk.filter((t) => npcs.has(t.NPCKey))) {
  for (const en of [t.DialogueOption, t.DialogueOption2]) {
    // _no_weapon_ style names are internal script keys, never shown
    if (!en.startsWith('_')) optionItems.push({ en, context: `NPC ${t.NPCKey}` });
  }
}
write('dialogue_options.json', 'NPCTalk', ['DialogueOption', 'DialogueOption2'], optionItems);
