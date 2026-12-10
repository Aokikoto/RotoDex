import {publishedTrainerBattles} from './published-trainer-battles.js';

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const archives='https://archives.bulbagarden.net/media/upload/thumb/';
const oras='omega-ruby alpha-sapphire';
const delta='https://www.serebii.net/omegarubyalphasapphire/deltaepisode.shtml';
const fortree='https://www.serebii.net/pokearth/hoenn/fortreecity.shtml';
const aarune=archives+'c/c9/VSAarune.png/150px-VSAarune.png';
const wallace=archives+'3/3d/VSWallace.png/150px-VSWallace.png';
const zinnia=archives+'b/be/VSZinnia.png/150px-VSZinnia.png';

export const sourcedHoennBattles=publishedTrainerBattles([
 ['aarune',oras,1,'fortree-city','Fortree City, Secret Base Guild','Aarune','Secret Base Expert','Daily Battle',
  'Available once per day before entering the Hall of Fame.',1380,[
   ['Flygon',23,'Levitate','Normal Gem','Secret Power|Fly|Earth Power|Dragon Claw'],
  ],wiki+'Aarune#Pre–Hall_of_Fame',fortree,aarune],
 ['aarune',oras,2,'fortree-city','Fortree City, Secret Base Guild','Aarune','Secret Base Expert','Postgame Rematch',
  'Available once per day after entering the Hall of Fame.',3180,[
   ['Flygon',53,'Levitate','Normal Gem','Secret Power|Fly|Earthquake|Dragon Rush'],
  ],wiki+'Aarune#Post–Hall_of_Fame',fortree,aarune],
 ['wallace',oras,1,'sootopolis-city','Sootopolis Gym','Wallace','Gym Leader','Gym Battle',null,5520,[
  ['Luvdisc',44,'Swift Swim',null,'Draining Kiss|Attract|Sweet Kiss|Water Pulse'],
  ['Whiscash',44,'Oblivious',null,'Earthquake|Zen Headbutt|Waterfall|Mud Sport'],
  ['Sealeo',44,'Thick Fat',null,'Encore|Waterfall|Aurora Beam|Body Slam'],
  ['Seaking',44,'Swift Swim',null,'Waterfall|Rain Dance|Aqua Ring|Horn Drill'],
  ['Milotic',46,'Marvel Scale',null,'Hydro Pump|Recover|Ice Beam|Disarming Voice'],
 ],wiki+'Wallace#Gym_battle','https://www.serebii.net/omegarubyalphasapphire/gyms.shtml',wallace],
 ['wallace',oras,2,'hoenn-route-131','Route 131, Sky Pillar entrance','Wallace','Sootopolitan','Delta Episode Battle',
  'Defeat Wallace to gain access to Sky Pillar.',6840,[
   ['Wailord',55,'Oblivious',null,'Water Spout|Heavy Slam|Earthquake|Blizzard'],
   ['Tentacruel',55,'Clear Body',null,'Sludge Wave|Brine|Rain Dance|Dazzling Gleam'],
   ['Ludicolo',55,'Swift Swim',null,'Fake Out|Scald|Energy Ball|Ice Beam'],
   ['Whiscash',55,'Oblivious',null,'Earthquake|Muddy Water|Rock Tomb|Rain Dance'],
   ['Gyarados',55,'Intimidate',null,'Waterfall|Crunch|Ice Fang|Stone Edge'],
   ['Milotic',57,'Marvel Scale',null,'Dragon Pulse|Blizzard|Recover|Hydro Pump'],
  ],wiki+'Wallace#Delta_Episode',delta,wallace],
 ['zinnia',oras,1,'granite-cave','Granite Cave','Zinnia','Pokémon Trainer','First Battle',
  'During the Delta Episode, Zinnia battles the player by the mural.',5700,[
   ['Tyrantrum',55,'Strong Jaw',null,'Dragon Claw|Crunch|Earthquake|Stone Edge'],
   ['Altaria',55,'Natural Cure',null,'Dragon Pulse|Moonblast|Flamethrower|Hyper Voice'],
   ['Salamence',57,'Intimidate',null,'Dragon Claw|Crunch|Fire Fang|Thunder Fang'],
  ],wiki+'Zinnia#First_battle',delta,zinnia],
 ['zinnia',oras,2,'sky-pillar','Sky Pillar, Dragonhark Altar','Zinnia','Lorekeeper','Second Battle',
  'After catching Rayquaza during the Delta Episode. Zinnia Mega Evolves Salamence.',6200,[
   ['Goodra',60,'Sap Sipper',null,'Dragon Pulse|Muddy Water|Thunderbolt|Ice Beam'],
   ['Tyrantrum',60,'Strong Jaw',null,'Dragon Claw|Crunch|Earthquake|Stone Edge'],
   ['Altaria',60,'Natural Cure',null,'Dragon Pulse|Moonblast|Flamethrower|Hyper Voice'],
   ['Noivern',60,'Infiltrator',null,'Dragon Pulse|Air Slash|Shadow Ball|Super Fang'],
   ['Salamence',62,'Intimidate','Salamencite','Dragon Claw|Crunch|Fire Fang|Thunder Fang'],
  ],wiki+'Zinnia#Second_battle',delta,zinnia],
]);

const hideout='Team Magma Hideout';
const grunt='Team Magma Grunt';
const aqua='Team Aqua Grunt';
export const sourcedHoennGruntBattles=publishedTrainerBattles([
 ['team-magma-grunt','omega-ruby',25,'team-magma-hideout',hideout,grunt,null,'Delta Episode Battle',null,null,
  [['Numel',51]],wiki+'Team_Magma_Hideout#Delta_Episode'],
 ['team-magma-grunt','omega-ruby',4,'slateport-city','Slateport City',grunt,null,'Battle',null,null,
  [['Numel',34],['Golbat',34]],wiki+'Slateport_City#Trainers'],
 ['team-aqua-grunt','alpha-sapphire',4,'slateport-city','Slateport City',aqua,null,'Battle',null,null,
  [['Carvanha',34],['Golbat',34]],wiki+'Slateport_City#Trainers'],
]).map(battle=>({...battle,sourcedRival:false}));
