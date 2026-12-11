import {publishedTrainerBattles} from './published-trainer-battles.js';

const letsGo='lets-go-pikachu lets-go-eevee';
const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const duo=wiki+'Jessie_and_James';
const rocket='https://www.serebii.net/letsgopikachueevee/teamrocket.shtml';
const duoPortrait='https://www.serebii.net/letsgopikachueevee/teamrocket/teamrocket2.jpg';
const vermilion=wiki+'Vermilion_City#Trainers';
const mina=wiki+'Mina';
const blue=wiki+'Blue_(game)';
const bluePortrait='https://archives.bulbagarden.net/media/upload/thumb/5/5f/VSBlue_PE.png/90px-VSBlue_PE.png';
const localizedAlex=publishedTrainerBattles([
 ['pokefan-alex','gold silver crystal',2,'kanto-route-13','Kanto Route 13','Alex','Pokéfan','Japanese and Korean Versions Battle',
  'Japanese and Korean versions.',4640,[
   ['Nidoking',29,null,'Berry','Horn Attack|Double Kick|Poison Sting|Thrash'],
   ['Slowking',29,null,'Berry','Growl|Water Gun|Confusion|Disable'],
   ['Magikarp',58,null,null,'Splash|Tackle|Flail'],
  ],wiki+'Kanto_Route_13#Trainers','https://wiki.pokemonwiki.com/wiki/13ばんどうろ_(カントー地方)',null],
])[0];

export const sourcedKantoBattles=[
 {...localizedAlex,supplementsArchive:true,storyOrder:2},
 ...publishedTrainerBattles([
 ['jessie-james',letsGo,1,'mt-moon','Mt. Moon, B2F','Jessie & James',null,'First Double Battle',null,1152,[
  ['Ekans',12,null,null,'Wrap|Acid','Jessie'],['Koffing',12,null,null,'Poison Gas|Tackle','James'],
 ],duo+'#First_battle_2',rocket,duoPortrait],
 ['jessie-james',letsGo,2,'rocket-hideout','Team Rocket Hideout, B4F','Jessie & James',null,'Second Double Battle',null,3072,[
  ['Arbok',32,null,null,'Poison Jab|Glare|Crunch','Jessie'],['Weezing',32,null,null,'Toxic|Sludge','James'],
 ],duo+'#Second_battle_2',rocket,duoPortrait],
 ['jessie-james',letsGo,3,'pokemon-tower','Pokémon Tower, 7F','Jessie & James',null,'Third Double Battle',null,3264,[
  ['Arbok',34,null,null,'Poison Jab|Glare|Crunch','Jessie'],['Weezing',34,null,null,'Dark Pulse|Sludge Bomb','James'],
 ],duo+'#Third_battle_2',rocket,duoPortrait],
 ['jessie-james',letsGo,4,'silph-co','Silph Co., 11F','Jessie & James',null,'Fourth Double Battle',null,3456,[
  ['Arbok',36,null,null,'Poison Jab|Glare|Crunch|Rock Slide','Jessie'],
  ['Weezing',36,null,null,'Sludge Bomb|Dark Pulse|Flamethrower|Thunderbolt','James'],
 ],duo+'#Fourth_battle_2',rocket,duoPortrait],
 ['jessie-james',letsGo,5,'kanto-route-17','Route 17','Jessie & James',null,'Postgame Rematch',
  'Enter the Hall of Fame to unlock this double battle. Jessie and James give you the Blast-Off Set after the fight.',4992,[
   ['Arbok',52,null,null,'Poison Jab|Glare|Crunch|Rock Slide','Jessie'],
   ['Weezing',52,null,null,'Sludge Bomb|Dark Pulse|Flamethrower|Thunderbolt','James'],
  ],duo+'#Fifth_battle',rocket,duoPortrait],
 ['mina',letsGo,1,'vermilion-city','Vermilion City, Harbor','Mina','Pokémon Trainer','First Battle',
  'Available once per day after the S.S. Anne departs. Mina awards a Bottle Cap.',2640,[
   ['Jigglypuff',21,null,null,'Sing|Double Slap|Disable'],
   ['Mr. Mime',22,null,null,'Psywave|Light Screen|Reflect'],
  ],mina+'#Pre%E2%80%93Hall_of_Fame',vermilion,null],
 ['mina',letsGo,2,'vermilion-city','Vermilion City, Harbor','Mina','Pokémon Trainer','Postgame Rematch',
  'After entering the Hall of Fame, Mina can be rematched once per day for a Bottle Cap.',6600,[
   ['Mr. Mime',54,null,null,'Psychic|Light Screen|Reflect|Dazzling Gleam'],
   ['Wigglytuff',54,null,null,'Flamethrower|Thunderbolt|Shadow Ball|Dazzling Gleam'],
   ['Ninetales (Alolan)',55,null,null,'Blizzard|Dazzling Gleam|Dark Pulse'],
  ],mina+'#Post%E2%80%93Hall_of_Fame',vermilion,null],
 ['blue',letsGo,1,'silph-co','Silph Co., 1F','Blue','Pokémon Trainer','First Battle',null,11200,[
  ['Exeggutor',38,null,null,'Power Whip|Psychic|Light Screen'],
  ['Charizard',40,null,null,'Heat Wave|Air Slash|Slash'],
 ],blue+'#First_battle',wiki+'Silph_Co.#Trainers',bluePortrait],
 ['blue',letsGo,2,'viridian-city','Viridian Gym','Blue','Gym Leader','Postgame Rematch',
  'After entering the Hall of Fame. Blue can be rematched once per day.',19040,[
   ['Tauros',66,null,null,'Double-Edge|Rock Slide|Earthquake|Iron Tail'],
   ['Alakazam',66,null,null,'Dazzling Gleam|Psychic|Reflect|Foul Play'],
   ['Gyarados',66,null,null,'Waterfall|Crunch|Earthquake|Outrage'],
   ['Exeggutor',66,null,null,'Power Whip|Light Screen|Stomp|Psychic'],
   ['Aerodactyl',66,null,null,'Rock Slide|Earthquake|Iron Tail|Crunch'],
   ['Charizard',68,null,null,'Fire Blast|Dragon Pulse|Hyper Beam|Air Slash'],
  ],blue+'#Rematch_3','https://www.serebii.net/letsgopikachueevee/gymrematch.shtml',bluePortrait],
 ['pokemaniac-mark',letsGo,1,'kanto-route-10','Kanto Route 10','Mark','Poké Maniac','Battle',
  'The battle also awards three Poké Balls.',2016,[
   ['Rhyhorn',42,null,null,null],['Lickitung',42,null,null,null],
  ],wiki+'Kanto_Route_10#Trainers',null,null],
 ['swimmer-jack',letsGo,1,'kanto-route-21','Kanto Route 21','Jack','Swimmer','Battle',
  'The battle also awards three Poké Balls.',840,[
   ['Tentacool',42,null,null,null],['Golduck',42,null,null,null],['Tentacruel',42,null,null,null],
  ],wiki+'Kanto_Route_21#Trainers',null,null],
 ['biker-ruben',letsGo,1,'kanto-route-16','Kanto Route 16, Pokémon Road','Ruben','Camper','Battle',
  'The battle also awards two Great Balls.',700,[
   ['Psyduck',35,null,null,'Fury Swipes|Disable|Psybeam|Screech'],
   ['Psyduck',35,null,null,'Fury Swipes|Disable|Psybeam|Screech'],
  ],wiki+'Kanto_Route_16#Trainers','https://www.eurogamer.net/pokemon-lets-go-walkthrough-guide-5010?page=36',null],
 ]),
 // The B1F guard supplements the other encounters listed under Team Rocket Grunt.
 {
  name:'Team Rocket Grunt',games:letsGo.split(' '),order:1,location:'rocket-hideout',area:'Team Rocket Hideout, B1F',
  encounterLocation:'Team Rocket Hideout, B1F',battleKind:'Battle',condition:'Requires the Lift Key.',reward:812,
  source:wiki+'Rocket_Hideout#Trainers',
  team:['Zubat','Gastly'].map(name=>({name,level:29,moves:[]})),
 },
];
