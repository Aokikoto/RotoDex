import {publishedTrainerBattles} from './published-trainer-battles.js';

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const archives='https://archives.bulbagarden.net/media/upload/';
const sproutTower=wiki+'Sprout_Tower#Trainers';

export const sourcedJohtoBattles=publishedTrainerBattles([
 ['black-belt-kiyo','gold silver crystal',1,'mt-mortar','Mt. Mortar, B1F','Kiyo','Blackbelt','Battle',
  'Reach the back of Mt. Mortar using Surf and Waterfall. After the battle, Kiyo gives you a Tyrogue if there is space in your party.',816,[
   ['Hitmonlee',34,null,null,'Jump Kick|High Jump Kick|Focus Energy|Mind Reader'],
   ['Hitmonchan',34,null,null,'Mach Punch|Thunder Punch|Ice Punch|Fire Punch'],
  ],wiki+'Kiyo#Pokémon_Gold,_Silver,_and_Crystal','https://www.serebii.net/pokearth/johto/2nd/mt.mortar.shtml',archives+'4/43/Spr_GS_Blackbelt.png'],
 ['black-belt-kiyo','heartgold soulsilver',1,'mt-mortar','Mt. Mortar, B1F','Kiyo','Black Belt','Battle',
  'Reach the back of Mt. Mortar using Surf and Waterfall. After the battle, Kiyo gives you a Tyrogue if there is space in your party.',816,[
   ['Hitmonlee',34,'Reckless',null,'Focus Energy|Mind Reader|High Jump Kick|Feint'],
   ['Hitmonchan',34,'Iron Fist',null,'Vacuum Wave|Thunder Punch|Ice Punch|Fire Punch'],
  ],wiki+'Kiyo#Pokémon_HeartGold_and_SoulSilver','https://www.serebii.net/pokearth/johto/mt.mortar.shtml',archives+'3/37/Spr_HGSS_Black_Belt.png'],
 ['eusine','crystal',1,'cianwood-city','Cianwood City','Eusine','Mysticalman','Battle',
  'After seeing Suicune flee from northern Cianwood City.',2500,[
   ['Drowzee',23,null,null,'Hypnosis|Disable|Confusion|Dream Eater'],
   ['Haunter',23,null,null,'Hypnosis|Lick|Mean Look|Curse'],
   ['Electrode',25,null,null,'SonicBoom|Rollout|Screech|Thunder'],
  ],wiki+'Eusine#Pokémon_Crystal','https://www.serebii.net/pokearth/johto/2nd/cianwoodcity.shtml',archives+'a/ae/Spr_C_Eusine.png'],
 ['eusine','heartgold soulsilver',1,'cianwood-city','Cianwood City','Eusine','Mystery Man','Battle',
  'After seeing Suicune flee from northern Cianwood City.',3240,[
   ['Drowzee',25,'Insomnia',null,'Hypnosis|Disable|Confusion|Dream Eater'],
   ['Haunter',25,'Levitate',null,'Hypnosis|Lick|Mean Look|Curse'],
   ['Electrode',27,'Static',null,'SonicBoom|Rollout|Screech|Thunder'],
  ],wiki+'Eusine#Pokémon_HeartGold_and_SoulSilver','https://www.serebii.net/pokearth/johto/cianwoodcity.shtml',archives+'4/4a/Spr_HGSS_Eusine.png'],
 ['li','gold silver crystal',1,'sprout-tower','Sprout Tower, 3F','Li','Sage','Battle',
  'Li awards HM05 (Flash) after the battle.',320,[
   ['Bellsprout',7,null,null,'Vine Whip|Growth'],
   ['Bellsprout',7,null,null,'Vine Whip|Growth'],
   ['Hoothoot',10,null,null,'Tackle|Growl|Foresight'],
  ],wiki+'Li',sproutTower,archives+'b/bd/Spr_GS_Sage.png'],
 ['li','heartgold soulsilver',1,'sprout-tower','Sprout Tower, 3F','Li','Elder','Battle',
  'Li awards TM70 (Flash) after the battle.',1200,[
   ['Bellsprout',7,'Chlorophyll',null,'Vine Whip|Growth'],
   ['Bellsprout',7,'Chlorophyll',null,'Vine Whip|Growth'],
   ['Hoothoot',10,'Insomnia',null,'Growl|Foresight|Hypnosis|Peck'],
  ],'https://www.serebii.net/pokearth/johto/sprouttower.shtml',sproutTower,archives+'f/f3/Spr_HGSS_Li.png'],
]);
