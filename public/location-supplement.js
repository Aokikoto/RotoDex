import {gymVenuePlaces} from './battle-venue-index.js';

// Source-listed places unavailable as individual PokéAPI location records.
const bulbapedia = 'https://bulbapedia.bulbagarden.net/wiki/';
const wildZones = Array.from({length: 20}, (_, index) => {
  const number = index + 1;
  return ['legends-za-wild-zone-' + number, 'Wild Zone ' + number, 'kalos', 9, 'Wild_zone'];
});

const places = [
  ...gymVenuePlaces,
  ['silph-co', 'Silph Co.', 'kanto', [1, 3], 'Silph_Co.'],
  ['rocket-hideout', 'Team Rocket Hideout', 'kanto', [1,3,7], 'Team_Rocket_Hideout'],
  ['rocket-warehouse', 'Rocket Warehouse', 'sevii-islands', 3, 'Rocket_Warehouse'],
  ['galactic-warehouse', 'Galactic Warehouse', 'sinnoh', 4, 'Galactic_HQ'],
  ['seven-stars-restaurant', 'Seven Stars Restaurant', 'sinnoh', [4,8], 'Seven_Stars_Restaurant'],
  ['looker-bureau', 'Looker Bureau', 'kalos', [6,9], 'Looker_Bureau'],
  ['ultra-deep-sea', 'Ultra Deep Sea', 'ultra-space', 7, 'Ultra_Deep_Sea'],
  ['ultra-forest', 'Ultra Forest', 'ultra-space', 7, 'Ultra_Forest'],
  ['ballonlea-stadium', 'Ballonlea Stadium', 'galar', 8, 'Ballonlea_Stadium'],
  ['wyndon-stadium', 'Wyndon Stadium', 'galar', 8, 'Wyndon_Stadium'],
  ['rose-tower', 'Rose Tower', 'galar', 8, 'Rose_Tower'],
  ['beachside-camp', 'Beachside Camp', 'hisui', 8, 'Cobalt_Coastlands'],
  ['stone-portal', 'Stone Portal', 'hisui', 8, 'Stone_Portal'],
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
  ['autumnal-avenue', 'Autumnal Avenue', 'kalos', 9, 'Autumnal_Avenue'],
  ['aymlis-park', 'Aymlis Park', 'kalos', 9, 'Aymlis_Park'],
  ['centrico-plaza', 'Centrico Plaza', 'kalos', 9, 'Centrico_Plaza'],
  ['galerie-de-la-lune', 'Galerie de la Lune', 'kalos', 9, 'Galerie_de_la_Lune'],
  ['gare-de-lumiose', 'Gare de Lumiose', 'kalos', 9, 'Gare_de_Lumiose'],
  ['north-boulevard', 'North Boulevard', 'kalos', [6,9], 'North_Boulevard'],
  ['hotel-richissime', 'Hotel Richissime', 'kalos', [6,9], 'Hotel_Richissime'],
  ['hotel-z', 'Hotel Z', 'kalos', 9, 'Hotel_Z'],
  ['justice-dojo', 'Justice Dojo', 'kalos', 9, 'Justice_Dojo'],
  ['bleu-district', 'Bleu District', 'kalos', 9, 'Lumiose_City'],
  ['jaune-district', 'Jaune District', 'kalos', 9, 'Lumiose_City'],
  ['magenta-district', 'Magenta District', 'kalos', 9, 'Lumiose_City'],
  ['rouge-district', 'Rouge District', 'kalos', 9, 'Lumiose_City'],
  ['vert-district', 'Vert District', 'kalos', 9, 'Lumiose_City'],
  ['quasartico-inc', 'Quasartico Inc.', 'kalos', 9, 'Quasartico_Inc.'],
  ['racine-construction', 'Racine Construction', 'kalos', 9, 'Racine_Construction'],
  ['rust-syndicate-office', 'Rust Syndicate Office', 'kalos', 9, 'Rust_Syndicate_Office'],
  ['vernal-avenue', 'Vernal Avenue', 'kalos', 9, 'Vernal_Avenue'],
  ['vert-street', 'Vert Street', 'kalos', 9, 'Vert_Street'],
  ['the-sewers-main-access', 'Lumiose Sewers', 'kalos', 9, 'Lumiose_Sewers'],
  ...wildZones,
];

export const supplementalPlaces = Object.fromEntries(
  places.map(([key, en, region, generation, article]) => [
    key, {names: {en}, region, generations: [].concat(generation), source: bulbapedia + article},
  ])
);
