// Run with checkouts of international Red/Blue and Yellow, Japanese Red/Green and Japanese Blue.
// node scripts/reconcile-kanto-trainers.mjs /path/to/pokered /path/to/pokeyellow /path/to/pokegreen /path/to/japanese-pokeblue
import {execFileSync} from 'node:child_process';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import redBlue from '../src/trainer-archive/red_blue.js';
import yellow from '../src/trainer-archive/yellow.js';

const roomNames = {
 AgathasRoom: ['indigo-plateau', 'Indigo Plateau — Agatha’s Room'],
 BrunosRoom: ['indigo-plateau', 'Indigo Plateau — Bruno’s Room'],
 ChampionsRoom: ['indigo-plateau', 'Indigo Plateau — Champion’s Room'],
 LancesRoom: ['indigo-plateau', 'Indigo Plateau — Lance’s Room'],
 LoreleisRoom: ['indigo-plateau', 'Indigo Plateau — Lorelei’s Room'],
 FightingDojo: ['saffron-city', 'Saffron City — Fighting Dojo'],
 GameCorner: ['celadon-city', 'Celadon City — Game Corner'],
 OaksLab: ['pallet-town', 'Pallet Town — Professor Oak’s Laboratory'],
 CeruleanCity: ['cerulean-city', 'Cerulean City — Nugget Bridge approach'],
 SSAnneBow: ['ss-anne', 'S.S. Anne — Deck'],
 ViridianForest: ['viridian-forest', 'Viridian Forest'],
};
const buildings = {
 MtMoon: ['mt-moon', 'Mt. Moon'], PokemonMansion: ['pokemon-mansion', 'Pokémon Mansion'],
 PokemonTower: ['pokemon-tower', 'Pokémon Tower'], RockTunnel: ['rock-tunnel', 'Rock Tunnel'],
 RocketHideout: ['celadon-city', 'Team Rocket Hideout'], SilphCo: ['silph-co', 'Silph Co.'],
 SSAnne: ['ss-anne', 'S.S. Anne'], VictoryRoad: ['kanto-victory-road-1', 'Victory Road'],
};
function location(map) {
 if (roomNames[map]) return roomNames[map];
 const route = /^Route(\d+)$/.exec(map);
 if (route) {
  const type = ['19', '20', '21'].includes(route[1]) ? 'Sea Route' : 'Route';
  return ['kanto-' + type.toLowerCase().replace(' ', '-') + '-' + route[1], 'Kanto ' + type + ' ' + route[1]];
 }
 const gym = /^(\w+)Gym$/.exec(map);
 if (gym) return [gym[1] === 'Cinnabar' ? 'cinnabar-island' : gym[1].toLowerCase() + '-city', gym[1] + ' Gym'];
 const floor = /^(\w+?)(B?\d+F)(Rooms)?$/.exec(map);
 if (!floor || !buildings[floor[1]]) throw new Error('Unrecognized map ' + map);
 const [key, building] = buildings[floor[1]];
 return [key, building + ' — ' + floor[2] + (floor[3] ? ' Cabins' : '')];
}

// Both releases reuse these party numbers for independent encounters.
const duplicateMaps = new Set(['PokemonMansion1F:SCIENTIST:4', 'RockTunnelB1F:HIKER:11',
 'Route25:JR_TRAINER_M:2', 'VermilionGym:GENTLEMAN:3']);
const rivalMaps = [
 ['OaksLab','RIVAL1', 'First Battle'], ['Route22','RIVAL1', 'Optional Early Battle'],
 ['CeruleanCity','RIVAL1', 'Nugget Bridge Battle'], ['SSAnne2F','RIVAL2', 'S.S. Anne Battle'],
 ['PokemonTower2F','RIVAL2', 'Pokémon Tower Battle'], ['SilphCo7F','RIVAL2', 'Silph Co. Battle'],
 ['Route22','RIVAL2', 'Victory Road Approach'], ['ChampionsRoom','RIVAL3', 'Champion Battle'],
];
const rocketPairMaps = ['MtMoonB2F', 'RocketHideoutB4F', 'PokemonTower7F', 'SilphCo11F'];
const pokemon = name => name.toUpperCase().replace('♂', 'M').replace('♀', 'F').replace(/[._ ’']/g, '');
const partyKey = party => JSON.stringify(party);
const asmNumber = value => value.startsWith('$') ? Number.parseInt(value.slice(1), 16) : Number(value);

function readParties(root) {
 const constants = readFileSync(join(root, 'constants/trainer_constants.asm'), 'utf8');
 const classes = [...constants.matchAll(/^\s*trainer_const\s+(\w+)/gm)].map(([, label]) => label).slice(1);
 const raw = readFileSync(join(root, 'data/trainers/parties.asm'), 'utf8');
 const pointers = [...raw.matchAll(/^\s*dw\s+(\w+Data)\s*$/gm)].map(([, label]) => label);
 if (classes.length !== pointers.length) throw new Error('Unexpected trainer pointer table');
 const blocks = new Map([...raw.matchAll(/^(\w+Data):\n((?:[ \t;][^\n]*\n|\n)*)/gm)]
  .map(([, label, block]) => [label, block]));
 return new Map(classes.map((label, i) => {
  const parties = [...blocks.get(pointers[i]).matchAll(/^[ \t]+db\s+([^;\n]+)/gm)].map(([, line]) => {
   const [level, ...species] = line.trim().split(/,\s*/);
   if (species.pop() !== '0') throw new Error('Unterminated trainer party ' + label);
   return asmNumber(level) === 255
    ? species.filter((_, j) => j % 2).map((name, j) => [pokemon(name), asmNumber(species[j * 2])])
    : species.map(name => [pokemon(name), asmNumber(level)]);
  });
  return [label, parties];
 }));
}

function archiveId(trainer, slot, duplicate) {
 const classes = {LT_SURGE: 'LT.SURGE', PSYCHIC_TR: 'PSYCHIC'};
 return (classes[trainer] ?? trainer.replaceAll('_', ' ')) + ' ' + slot + (duplicate ? ' Duplicate' : '');
}

function reconcile(root, rows, isYellow, areas) {
 const directory = join(root, 'data/maps/objects');
 const parties = readParties(root);
 const archive = new Map(rows.map(row => [row[7].toUpperCase(), row]));
 const matched = new Map();
 const script = map => readFileSync(join(root, 'scripts', map + '.asm'), 'utf8');
 function record(row, map, trainer, slot, kind = '', alias = '', variant = '') {
  const expected = parties.get(trainer)?.[slot - 1];
  const actual = row?.[6].map(([name, level]) => [pokemon(name), level]);
  if (!expected || partyKey(expected) !== partyKey(actual)) throw new Error(JSON.stringify({map, trainer, slot, expected, actual}));
  const id = row[7];
  if (matched.has(id)) throw new Error('Duplicate archive ID ' + id);
  const [key, label] = location(map);
  if (!areas.has(map)) areas.set(map, [areas.size, key, label]);
  matched.set(id, [id, areas.get(map)[0], kind, alias, variant]);
 }
 for (const filename of readdirSync(directory).sort()) {
  if (!filename.endsWith('.asm')) continue;
  const map = filename.slice(0, -4);
  const source = readFileSync(join(directory, filename), 'utf8');
  for (const [, trainer, number] of source.matchAll(/^\s*object_event\b[^;\n]+, OPP_(\w+), (\d+)\b/gm)) {
   if (trainer === 'RIVAL1') continue;
   const slot = Number(number);
   const duplicate = duplicateMaps.has([map, trainer, slot].join(':'));
   record(archive.get(archiveId(trainer, slot, duplicate).toUpperCase()), map, trainer, slot);
  }
 }
 const rivalSlots = {RIVAL1: 1, RIVAL2: 1, RIVAL3: 1};
 for (const [map, trainer, kind] of rivalMaps) {
  if (!script(map).includes('ld a, OPP_' + trainer)) throw new Error('Missing rival script ' + map);
  const count = isYellow && (trainer === 'RIVAL1' || map === 'SSAnne2F') ? 1 : 3;
  for (let i = 0; i < count; i++) {
   const slot = rivalSlots[trainer]++;
   const expected = parties.get(trainer)[slot - 1];
   const row = rows.find(row => row[3] === trainer &&
    partyKey(row[6].map(([name, level]) => [pokemon(name), level])) === partyKey(expected));
   const variant = isYellow ? row?.[7].match(/Jolteon|Flareon|Vaporeon/)?.[0] ?? ''
    : ({Squirtle:'Charmander', Bulbasaur:'Squirtle', Charmander:'Bulbasaur'})[row?.[7].split(' ')[1]];
   record(row, map, trainer, slot, kind, '', variant);
  }
 }
 if (isYellow) for (const [i, map] of rocketPairMaps.entries()) {
  const match = /ld a, OPP_ROCKET\s+ld \[wCurOpponent\], a\s+ld a, (\$\w+)\s+ld \[wTrainerNo\], a/.exec(script(map));
  if (!match) throw new Error('Missing Jessie and James script ' + map);
  const slot = asmNumber(match[1]);
  record(archive.get('JESSIE & JAMES ' + (i + 1)), map, 'ROCKET', slot, 'Jessie and James Battle', 'Jessie & James');
 }
 const unresolved = rows.filter(row => row[4] !== 'Unused' && !matched.has(row[7]));
 if (unresolved.length) throw new Error('Archive records without a map or script match: ' + unresolved.map(row => row[7]).join(', '));
 return [...matched.values()].map(row => {
  while (row.at(-1) === '') row.pop();
  return row;
 });
}

const [redRoot, yellowRoot, redGreenRoot, japaneseBlueRoot] = process.argv.slice(2);
const areas = new Map();
const revision = root => execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
const projects = [['red_blue', 'pokered', redRoot, redBlue], ['yellow', 'pokeyellow', yellowRoot, yellow]];
const inventories = Object.fromEntries(projects.map(([dataset, name, root, rows]) => {
 const battles = reconcile(root, rows, dataset === 'yellow', areas);
 console.log(`${dataset}: ${battles.length} verified party/venue records`);
 return [dataset, [`https://github.com/pret/${name}/blob/${revision(root)}/`, battles]];
}));
const japaneseSources = {};
for (const [project, root, games] of [['pokegreen', redGreenRoot, ['red-japan','green-japan']],
 ['pokeblue', japaneseBlueRoot, ['blue-japan']]]) {
 const battles = reconcile(root, redBlue, false, areas);
 if (JSON.stringify(battles) !== JSON.stringify(inventories.red_blue[1])) throw new Error('Different party or venue in ' + project);
 // The encounter inventory can be shared only after each source matches independently.
 for (const game of games) japaneseSources[game] = `https://github.com/Narishma-gb/${project}/blob/${revision(root)}/`;
 console.log(`${games.join(', ')}: ${battles.length} verified party/venue records per edition`);
}
const areaRows = [...areas].map(([map, [, key, label]]) => [map, key, label]);
writeFileSync(new URL('../src/kanto-trainer-inventory.js', import.meta.url),
 '// Generated by scripts/reconcile-kanto-trainers.mjs.\n' +
 'export const kantoTrainerAreas = ' + JSON.stringify(areaRows) + ';\n' +
 'export const japaneseKantoSources = ' + JSON.stringify(japaneseSources) + ';\n' +
 'export const kantoTrainerInventory = ' + JSON.stringify(inventories) + ';\n');
