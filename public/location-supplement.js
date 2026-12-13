// Source-listed places unavailable as individual PokéAPI location records.
const bulbapedia = 'https://bulbapedia.bulbagarden.net/wiki/';
const wildZones = Array.from({length: 20}, (_, index) => {
  const number = index + 1;
  return ['legends-za-wild-zone-' + number, 'Wild Zone ' + number, 'kalos', 9, 'Wild_zone'];
});

const places = [
  ['silph-co', 'Silph Co.', 'kanto', [1, 3], 'Silph_Co.'],
  ['rocket-hideout', 'Team Rocket Hideout', 'kanto', [1,3,7], 'Team_Rocket_Hideout'],
  ['rocket-warehouse', 'Rocket Warehouse', 'sevii-islands', 3, 'Rocket_Warehouse'],
  ['galactic-warehouse', 'Galactic Warehouse', 'sinnoh', 4, 'Galactic_HQ'],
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
    key, {names: {en}, region, generations: [].concat(generation), source: bulbapedia + article},
  ])
);
