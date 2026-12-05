// Version-specific Outskirt Stand encounters.
const bulbapedia = 'https://bulbapedia.bulbagarden.net/wiki/Outskirt_Stand';
const pokeearth = 'https://www.serebii.net/pokearth/orre/outskirtstand.shtml';
const willie = [
  ['colosseum', 1, 240, '', [['Zigzagoon', 24], ['Zigzagoon', 24]]],
  ['colosseum', 2, 300, 'After visiting Pyrite Town', [['Zigzagoon', 29], ['Linoone', 30]]],
  ['colosseum', 3, 530, 'After snagging all Shadow Pokémon', [['Dodrio', 53], ['Girafarig', 54], ['Linoone', 53]]],
  ['xd', 1, 260, '', [['Zigzagoon', 24], ['Zigzagoon', 24], ['Linoone', 26], ['Linoone', 26]]],
  ['xd', 2, 500, 'After defeating Greevil', Array.from({length:4}, () => ['Linoone', 50])],
].map(([game, order, reward, condition, team]) => ({
  games:[game], location:'outskirt-stand', area:order===1?'First Battle':'Rematch',
  name:'Willie', role:'Rider', order, reward, encounterLocation:'Outskirt Stand',
  condition:['Double Battle', condition].filter(Boolean).join(' • '),
  team:team.map(([name, level]) => ({name, level})),
  source:bulbapedia+'#Trainers',
  extraSources:game==='xd'?[pokeearth]:[],
}));

const lombre = (lastMove) => ({
  name:'Lombre', level:26, ability:'Swift Swim',
  moves:['Rain Dance','Water Gun','Mega Drain',lastMove].map(name=>({name})),
});
const mirorB = {
  games:['xd'], location:'outskirt-stand', area:'First Battle',
  name:'Miror B.', role:'Wanderer', order:1, reward:580, encounterLocation:'Outskirt Stand',
  condition:'Double Battle • Nosepass is a Shadow Pokémon',
  team:[
    lombre('Astonish'),
    {name:'Lombre',level:26,ability:'Swift Swim',moves:['Growl','Water Gun','Mega Drain','Astonish'].map(name=>({name}))},
    lombre('Fire Punch'),
    {name:'Nosepass',level:25,possibleAbilities:['Sturdy','Magnet Pull'],moves:['Shadow Mist','Shadow Wave'].map(name=>({name}))},
  ],
  source:bulbapedia+'#Pokémon_XD:_Gale_of_Darkness',
  extraSources:[pokeearth],
};
export const orreTrainerBattles = [...willie,mirorB];
