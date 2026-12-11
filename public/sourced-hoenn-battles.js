import {publishedTrainerBattles} from './published-trainer-battles.js';
export {sourcedHoennGruntBattles} from './sourced-hoenn-grunts.js';
export {sourcedHoennLeagueBattles} from './sourced-hoenn-league-battles.js';

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const archives='https://archives.bulbagarden.net/media/upload/thumb/';
const oras='omega-ruby alpha-sapphire';
const delta='https://www.serebii.net/omegarubyalphasapphire/deltaepisode.shtml';
const fortree='https://www.serebii.net/pokearth/hoenn/fortreecity.shtml';
const aarune=archives+'c/c9/VSAarune.png/150px-VSAarune.png';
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
