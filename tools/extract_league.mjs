/**
 * League mechanic dialogue: status, TODO list and translation skeletons.
 *
 *   node tools/extract_league.mjs            status table + rewrites leagues/TODO.md
 *   node tools/extract_league.mjs <league>   writes leagues/<league>/<speaker>.json for every
 *                                            untranslated row of that league (tr: "")
 *
 * Skeleton format is the act NPC format: { npc, league, dialogues: [{ id, topic, en, tr }] }.
 * Existing `tr` values are kept, so re-running is safe. patch_dat.mjs loads leagues/*\/*.json.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Audio/Dialogue/Leagues/<folder> -> league slug
const LEAGUE_FOLDERS = {
  Mercenaries: 'mercenaries', SettlersOfKalguur: 'settlers-of-kalguur', TrialOfTheAncestors: 'trial-of-the-ancestors',
  Deepwater: 'deepwater', BreachTwo: 'breach', Augury: 'augury', Mirage: 'mirage',
  Affliction: 'affliction', Necropolis: 'necropolis', Abyss: 'abyss',
};

// Audio/Dialogue/NPC/<folder> -> league slug. A trailing Wild/Combat/Glyph/Narrator is stripped first.
// shortcut: Zana, Kirac, Cadiro and the conquerors serve several mechanics; filed under their main one.
const NPC_LEAGUES = {
  betrayal: ['BetrayalLeague', 'JunOrtoi'],
  maven: ['Maven', 'MavenBrain', 'Envoy'],
  ultimatum: ['Trialmaster', 'TrialmasterHideout'],
  heist: ['Karst', 'Vinderi', 'Tullina', 'Gianna', 'Isla', 'Niles', 'Huck', 'Tibbs', 'Nenet', 'Kurai', 'Adiyah', 'Nashta', 'VicVox', 'VinnyVox', 'VicVoxOmni', 'VinnyVoxOmni', 'OriathNobleman'],
  expedition: ['Gwennen', 'Dannig', 'Rog', 'Tujen'],
  legion: ['Hyrri', 'Lioneye', 'Aukuna', 'Viper', 'Vox', 'Kalandra'],
  harvest: ['Oshabi', 'OshabiBoss'],
  blight: ['Cassia', 'CassiaSing'],
  delve: ['Niko', 'Aul', 'Ahuatotli'],
  synthesis: ['Cavas', 'CavasCombat', 'CavasNarrator', 'ZanaNarrator'],
  delirium: ['Delirium'],
  incursion: ['Alva', 'AlvaModern'],
  bestiary: ['Einhar'],
  atlas: ['Zana', 'ZanaCombat', 'ZanaCombatNarrator', 'ShaperNarrator', 'ShaperCombatNarrator', 'Kirac', 'Leo', 'DroxTheWarlord', 'DroxTheWarlordCombat', 'Al-Hezmin', 'Al-HezminCombat', 'Veritania', 'VeritaniaCombat', 'BaranTheCrusader', 'BaranTheCrusaderCombat', 'Sirus', 'SirusCombat', 'Medved', 'Uhtred', 'Vorana', 'Olroth', 'TheBlackStar', 'CleansingFire', 'TheEaterOfWorlds', 'TheInfiniteHunger', 'TheInfiniteHunger2D', 'Cadiro', 'CadiroNew', 'TheMoltenOne', 'TheMoltenOneGlyph'],
  cosmetic: ['LoyalCompanion_Happy', 'LoyalCompanion_Angry', 'LoyalCompanion_Sad', 'LoyalCompanionDecoration_Happy', 'LoyalCompanionDecoration_Angry', 'LoyalCompanionDecoration_Sad', 'MercenarySpirit_WeaponEffect', 'CultistSpirit_WeaponEffect', 'TemplarZealotSpirit_WeaponEffect', 'PyromaniacSpirit_WeaponEffect', 'WarlordsLieutenant_Portal', 'Chieftain_Portal', 'ChaosOrbArmour', 'DemonCraftingBench', 'MaataMTX', 'FirstMateMTX', 'SnakeCompanion'],
  'trial-of-the-ancestors': ['Navali'],
  'unsorted-boss-shouts': ['Rigwald', 'Darnaw', 'Kadaris', 'Ara', 'Khor', 'Ormud', 'Ciergan', 'Clayborne', 'Freidrich', 'Whakano', 'Faustus'],
};
const NPC_TO_LEAGUE = new Map(Object.entries(NPC_LEAGUES).flatMap(([l, ns]) => ns.map((n) => [n, l])));

/** Audio path -> { league, speaker } or null when the row is not league content. */
export function classify(audio) {
  const p = (audio || '').split('/');
  if (p[2] === 'Leagues' && LEAGUE_FOLDERS[p[3]]) return { league: LEAGUE_FOLDERS[p[3]], speaker: p[4] && p.length > 5 ? p[4] : 'misc' };
  if (p[2] === 'MTX') return { league: 'cosmetic', speaker: p.slice(3, Math.min(p.length - 1, 6)).join('_') };
  if (p[2] === 'Atlas') return { league: 'atlas', speaker: p[4] || p[3] };
  if (p[2] === 'Character') return { league: 'misc', speaker: p[3] };
  if (p[2] === 'NPC') {
    const league = NPC_TO_LEAGUE.get(p[3]) ?? NPC_TO_LEAGUE.get(p[3].replace(/(Wild|Combat|Glyph|Narrator)$/, ''));
    if (league) return { league, speaker: p[3] };
  }
  return null;
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf-8'));

function translatedIds() {
  const done = new Set();
  const dirs = readdirSync(root).filter((d) => /^act\d+$/.test(d)).map((d) => join(root, d));
  const lg = join(root, 'leagues');
  if (existsSync(lg)) dirs.push(...readdirSync(lg, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(lg, e.name)));
  for (const dir of dirs)
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
      const data = readJson(join(dir, f));
      for (const d of data.dialogues ?? []) if (d.tr) done.add(d.id);
    }
  return done;
}

function main() {
  const rows = readJson(join(root, 'export/tables/English/NPCTextAudio.json'));
  const done = translatedIds();
  const byLeague = new Map(); // league -> speaker -> rows
  for (const r of rows) {
    if (!r.Text?.trim() || r.Text.startsWith('[DNT]')) continue; // placeholder rows are never translated
    const c = classify(r.Mono_AudioFile) ?? (r.Mono_AudioFile ? null : { league: 'misc', speaker: 'NoAudio' }); // rows without an audio path (quest-text-only lines)
    if (!c) continue;
    const speakers = byLeague.get(c.league) ?? new Map();
    byLeague.set(c.league, speakers);
    speakers.set(c.speaker, [...(speakers.get(c.speaker) ?? []), r]);
  }

  const league = process.argv[2];
  if (league) {
    const speakers = byLeague.get(league);
    if (!speakers) throw new Error(`Unknown league "${league}". Known: ${[...byLeague.keys()].join(', ')}`);
    const dir = join(root, 'leagues', league);
    mkdirSync(dir, { recursive: true });
    for (const [speaker, list] of speakers) {
      const path = join(dir, `${speaker}.json`);
      const old = new Map(existsSync(path) ? readJson(path).dialogues.map((d) => [d.id, d.tr]) : []);
      const dialogues = list.filter((r) => !done.has(r.Id) || old.has(r.Id))
        .map((r) => ({ id: r.Id, topic: r.Id.replace(/([a-z])([A-Z0-9])/g, '$1 $2'), en: r.Text, tr: old.get(r.Id) ?? '' }));
      if (!dialogues.length) continue;
      writeFileSync(path, JSON.stringify({ npc: speaker, league, dialogues }, null, 2).replace(/\n/g, '\r\n') + '\r\n');
      console.log(`leagues/${league}/${speaker}.json  ${dialogues.length}`);
    }
    return;
  }

  const lines = [...byLeague].map(([l, speakers]) => {
    const all = [...speakers.values()].flat();
    const todo = all.filter((r) => !done.has(r.Id)).length;
    return { l, total: all.length, todo, speakers: speakers.size };
  }).sort((a, b) => b.todo - a.todo);
  for (const x of lines) console.log(`${x.l.padEnd(24)} ${String(x.total - x.todo).padStart(5)}/${x.total}`);
  const md = [
    '# Lig çeviri listesi',
    '',
    'Bu dosya `node tools/extract_league.mjs` ile üretilir, elle düzenleme.',
    'Sıradaki lig için: `node tools/extract_league.mjs <lig>` iskeleti yazar, `tr` alanlarını doldur, `node tools/patch_dat.mjs` ile dene.',
    '',
    '| Lig | Çevrilen / Toplam | Konuşmacı dosyası | Durum |',
    '|---|---|---|---|',
    ...lines.map((x) => `| \`${x.l}\` | ${x.total - x.todo} / ${x.total} | ${x.speakers} | ${x.todo ? '[ ]' : '[x]'} |`),
    '',
  ].join('\n');
  mkdirSync(join(root, 'leagues'), { recursive: true });
  writeFileSync(join(root, 'leagues', 'TODO.md'), md);

  // README progress table sits between the leagues markers; its line endings are kept.
  const readme = join(root, 'README.md');
  const text = readFileSync(readme, 'utf-8');
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const status = (x) => (!x.todo ? '✅ Tamamlandı' : x.todo < x.total ? '🚧 Devam ediyor' : '⏳ Bekliyor');
  const table = ['| Lig | Diyalog | Durum |', '|-----|---------|-------|',
    ...lines.map((x) => `| \`${x.l}\` | ${x.total - x.todo} / ${x.total} | ${status(x)} |`)].join(nl);
  writeFileSync(readme, text.replace(/<!-- leagues:start -->[\s\S]*?<!-- leagues:end -->/, `<!-- leagues:start -->${nl}${table}${nl}<!-- leagues:end -->`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
