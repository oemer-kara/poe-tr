import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { strings } = JSON.parse(readFileSync(new URL('../ui/strings.json', import.meta.url), 'utf8'));
const done = strings.filter((s) => s.tr);
const skeleton = (t) => ({
  tokens: (t.match(/<[^>]+>|\{\d*\}|[{}]|%[sd](?![a-z])|\n/g) ?? []).sort(),
  lines: t.split('\n').length,
});

// Labels the game writes into item Ctrl+C text and Client.txt whispers. Trade tools
// (Awakened PoE Trade, renderer/public/data/en/client_strings.js) parse them in English.
const CLIPBOARD = [
  'Level', 'ItemDisplayStringClass', 'ItemDisplayStringSockets', 'ItemPopupRequirements', 'ItemDisplayRequirementFromJewel',
  'ItemDisplayStackSize', 'ItemDisplayWeaponPhysicalDamage', 'ItemDisplayWeaponElementalDamage', 'ItemDisplayWeaponChaosDamage',
  'ItemDisplaySkillGemCriticalStrikeChance', 'ItemDisplayWeaponAttacksPerSecond', 'ItemDisplayShieldBlockChance',
  'ItemDisplayCharges1Charge', 'ItemDisplayChargesNCharges', 'ItemDisplayChargesCurrentOfMax1', 'ItemDisplayChargesCurrentOfMaxN',
  'ItemDisplayImprintUnidentified', 'ItemPopupShaperItem', 'ItemPopupElderItem', 'ItemPopupCrusaderItem', 'ItemPopupRedeemerItem',
  'ItemPopupHunterItem', 'ItemPopupWarlordItem', 'ItemPopupSynthesisedItem', 'ItemPopupFracturedItem', 'ItemPopupSearingExarchItem',
  'ItemPopupEaterofWorldsItem', 'ItemPopupSplit', 'ItemPopupUnmodifiable', 'ItemPopupDoubleCorrupted', 'ItemPopupCannotUseItem',
  'ItemDisplayMapQuantityIncrease', 'ItemDisplayMapMapDropBonus', 'ItemDisplayMapScarabDropBonus', 'ItemDisplayMapCurrencyDropBonus',
  'ItemDisplayMapDivinationCardDropBonus', 'ItemDisplayStoredExperience', 'ItemDisplayHeistContractLevel', 'ItemDisplayHeistBlueprintWings',
  'ItemDisplayHeistContractJob', 'ItemDisplayCorpseLevel', 'ItemDescriptionItemisedCapturedMonster', 'MetamorphosisItemisedMapBoss',
  'PrimordialWatchstoneDescriptionText', 'ItemDescriptionIncursionAccessibleRooms', 'ItemDescriptionIncursionInaccessibleRooms',
  'ZanaInfluencedItem', 'EldritchCurrencyTier1', 'EldritchCurrencyTier2', 'EldritchCurrencyTier3', 'EldritchCurrencyTier4',
  'EldritchCurrencyTier5', 'EldritchCurrencyTier6', 'HeistBlueprintRewardMines', 'HeistBlueprintRewardDungeon', 'VisceraItemArm',
  'VisceraItemLeg', 'VisceraItemHead', 'VisceraItemTorso', 'MapKeyWorldArea', 'ChatBoxTo', 'ChatBoxFrom',
  'ModDescriptionLineLevel', 'ModDescriptionLineTierLevel', 'ModDescriptionLineRankLevel',
];

test('ui: item clipboard labels stay English', () => {
  const english = new Set(strings.filter((s) => CLIPBOARD.includes(s.context)).map((s) => s.en));
  assert.equal(english.size, CLIPBOARD.length, 'every CLIPBOARD context exists');
  // patch_dat matches by English text, so every row with the same text must stay empty
  const translated = strings.filter((s) => english.has(s.en) && s.tr).map((s) => `${s.context}: ${s.tr}`);
  assert.deepEqual(translated, []);
});

test('ui: translations keep placeholders, tags and line breaks', () => {
  for (const s of done) assert.deepEqual(skeleton(s.tr), skeleton(s.en), s.context);
});
