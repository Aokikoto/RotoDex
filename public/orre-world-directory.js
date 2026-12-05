// PokéAPI location identities from https://pokeapi.co/api/v2/region/orre/
const locations = [
  [1095, 'outskirt-stand', 'Outskirt Stand'],
  [1096, 'phenac-city', 'Phenac City'],
  [1097, 'snagem-hideout', 'Snagem Hideout'],
  [1098, 'shadow-pokemon-lab', 'Shadow Pokémon Lab'],
  [1099, 'pyrite-town', 'Pyrite Town'],
  [1100, 'pyrite-bldg', 'Pyrite Building'],
  [1101, 'pyrite-cave', 'Pyrite Cave'],
  [1102, 'realgam-tower', 'Realgam Tower'],
  [1103, 'agate-village', 'Agate Village'],
  [1104, 'the-under', 'The Under'],
  [1105, 'mt-battle', 'Mt. Battle'],
  [1106, 'pokemon-hq-lab', 'Pokémon HQ Lab'],
  [1107, 'gateon-port', 'Gateon Port'],
  [1108, 'cipher-lab', 'Cipher Lab'],
  [1109, 'pokespot', 'Poké Spot'],
  [1110, 'onbs', 'ONBS'],
  [1111, 'cipher-key-lair', 'Cipher Key Lair'],
  [1112, 'citadark-isle', 'Citadark Isle'],
];
export const orreWorldDirectory = Object.fromEntries(
  locations.map(([id, key, en]) => [key, {id, region:'orre', names:{en}, generations:[3]}])
);
