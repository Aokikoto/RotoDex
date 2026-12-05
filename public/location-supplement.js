// Source-listed places unavailable as individual PokéAPI location records.
const bulbapedia = 'https://bulbapedia.bulbagarden.net/wiki/';
const wildZones = Array.from({length: 20}, (_, index) => {
  const number = index + 1;
  return ['legends-za-wild-zone-' + number, 'Wild Zone ' + number, 'kalos', 9, 'Wild_zone'];
});

const places = [
  ['orre', 'Orre', 'orre', 3, 'Orre'],
  ['phenac-stadium', 'Phenac Stadium', 'orre', 3, 'Phenac_Stadium'],
  ['pyrite-colosseum', 'Pyrite Colosseum', 'orre', 3, 'Pyrite_Colosseum'],
  ['the-under-subway', 'The Under Subway', 'orre', 3, 'The_Under_Subway'],
  ['under-colosseum', 'Under Colosseum', 'orre', 3, 'Under_Colosseum'],
  ['deep-colosseum', 'Deep Colosseum', 'orre', 3, 'Deep_Colosseum'],
  ['orre-colosseum', 'Orre Colosseum', 'orre', 3, 'Orre_Colosseum'],
  ['tower-colosseum', 'Tower Colosseum', 'orre', 3, 'Tower_Colosseum'],
  ['relic-cave', 'Relic Cave', 'orre', 3, 'Relic_Cave'],
  ['relic-stone', 'Relic Stone', 'orre', 3, 'Relic_Stone'],
  ['kaminkos-house', 'Kaminko’s House', 'orre', 3, 'Kaminko%27s_House'],
  ['ss-libra', 'S.S. Libra', 'orre', 3, 'S.S._Libra'],
  ['rock-poke-spot', 'Rock Poké Spot', 'orre', 3, 'Pok%C3%A9_Spot'],
  ['oasis-poke-spot', 'Oasis Poké Spot', 'orre', 3, 'Pok%C3%A9_Spot'],
  ['cave-poke-spot', 'Cave Poké Spot', 'orre', 3, 'Pok%C3%A9_Spot'],
  ['obsidian-fieldlands', 'Obsidian Fieldlands', 'hisui', 8, 'Obsidian_Fieldlands'],
  ['crimson-mirelands', 'Crimson Mirelands', 'hisui', 8, 'Crimson_Mirelands'],
  ['cobalt-coastlands', 'Cobalt Coastlands', 'hisui', 8, 'Cobalt_Coastlands'],
  ['coronet-highlands', 'Coronet Highlands', 'hisui', 8, 'Coronet_Highlands'],
  ['alabaster-icelands', 'Alabaster Icelands', 'hisui', 8, 'Alabaster_Icelands'],
  ['crevasse-passage', 'Crevasse Passage', 'hisui', 8, 'Crevasse_Passage'],
  ['ancient-retreat', 'Ancient Retreat', 'hisui', 8, 'Ancient_Retreat'],
  ['galar', 'Galar', 'galar', 8, 'Galar'],
  ['paldea', 'Paldea', 'paldea', 9, 'Paldea'],
  ['zero-gate', 'Zero Gate', 'paldea', 9, 'Zero_Gate'],
  ['area-zero-underdepths', 'Area Zero Underdepths', 'paldea', 9, 'Area_Zero_Underdepths'],
  ['blueberry-academy', 'Blueberry Academy', 'unova', 9, 'Blueberry_Academy'],
  ['blueberry-cafeteria', 'Blueberry Academy Cafeteria', 'unova', 9, 'Blueberry_Academy_Cafeteria'],
  ['terarium', 'Terarium', 'unova', 9, 'Terarium'],
  ['hyperspace-lumiose', 'Hyperspace Lumiose', 'kalos', 9, 'Hyperspace_Lumiose'],
  ...wildZones,
];

export const supplementalPlaces = Object.fromEntries(
  places.map(([key, en, region, generation, article]) => [
    key, {names: {en}, region, generations: [generation], source: bulbapedia + article},
  ])
);
