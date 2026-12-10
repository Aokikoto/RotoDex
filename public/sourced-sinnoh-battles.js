import {publishedTrainerBattles} from './published-trainer-battles.js';

const remakes='brilliant-diamond shining-pearl';
const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const pokeEarth='https://www.serebii.net/pokearth/sinnoh/';
const route=(number,trainerKey,name,role,stages,firstOrder=1)=>stages.map(([kind,reward,party,condition],index)=>[
 trainerKey,remakes,firstOrder+index,`sinnoh-route-${number}`,`Sinnoh Route ${number}`,name,role,kind,
 condition??(firstOrder+index>1?'Rematch using the Vs. Seeker.':null),reward,party,
 wiki+`Sinnoh_Route_${number}#Trainers`,pokeEarth+`route${number}.shtml`,null,
]);

const helen=route(207,'battle-girl-helen','Helen','Battle Girl',[
 ['First Battle',576,[['Meditite',18,'Pure Power',null,'Pound|Low Kick|Confusion|Force Palm'],['Machop',18,'No Guard',null,'Low Kick|Leer|Low Sweep|Knock Off']]],
 ['First Rematch',792,[['Meditite',31,'Pure Power',null,'Low Kick|Force Palm|Psybeam|High Jump Kick'],['Machop',33,'No Guard',null,'Low Sweep|Knock Off|Strength|Dual Chop']]],
 ['Second Rematch',800,[['Medicham',38],['Machoke',40]]],
 ['Third Rematch Onward',1200,[['Medicham',58,'Pure Power',null,'Fire Punch|Thunder Punch|Ice Punch|Recover'],['Machamp',60,'No Guard',null,'Knock Off|Strength|Dual Chop|Cross Chop']]],
]);
const william=[
 ...route(208,'artist-william','William','Artist',[
  ['First Battle',1088,[['Mime Jr.',17,'Filter',null,'Copycat|Encore|Confusion|Role Play'],['Bonsly',17,'Rock Head',null,'Fake Tears|Copycat|Flail|Mimic']]],
 ]),
 ...route(208,'artist-william','Kevin','Artist',[
  ['First Rematch',1624,[['Mr. Mime',29],['Sudowoodo',29]]],
  ['Second Rematch',2028,[['Mr. Mime',37],['Sudowoodo',39]]],
  ['Third Rematch Onward',3068,[['Mr. Mime',57],['Sudowoodo',59]]],
 ],2),
];
const jeremy=route(212,'gentleman-jeremy','Jeremy','Gentleman',[
 ['First Battle',4028,[['Chatot',19,null,null,'Hyper Voice|Chatter|Confide|Growl']],'Potential Double Battle with Socialite Reina.'],
 ['First Rematch',6448,[['Chatot',31,null,null,'Hyper Voice|Chatter|Confide|Fury Attack']]],
 ['Second Rematch',8160,[['Chatot',40,null,null,'Hyper Voice|Chatter|Confide|Mimic']]],
 ['Third Rematch Onward',12240,[['Chatot',60]]],
]);

const indoorBattles=[
 ['battle-girl-tyler',remakes,1,'iron-island','Iron Island, B2F 2','Tyler','Battle Girl','Battle',
  'Possible Double Battle with Battle Girl Kendal. Riley can partner with the player.',816,[
   ['Medicham',34,'Pure Power',null,'Thunder Punch|Ice Punch|Psybeam|Acupressure'],
  ],wiki+'Iron_Island#Trainers',pokeEarth+'ironisland.shtml',null],
 ['madam-rebecca',remakes,1,'seven-stars-restaurant','Seven Stars Restaurant, Hotel Grand Lake','Rebecca & Leonardo',null,'Restaurant Double Battle',
  'The restaurant is open from 9 a.m. to 11 p.m. The pair can appear in its daily lineup.',8692,[
   ['Lopunny',22,'Cute Charm',null,'Mirror Coat|Magic Coat|Baby-Doll Eyes|Quick Attack','Madame Rebecca'],
   ['Glameow',20,'Limber',null,'Fake Out|Growl|Aerial Ace|Fury Swipes','Madame Rebecca'],
   ['Starly',21,'Keen Eye',null,'Growl|Quick Attack|Wing Attack|Endeavor','Gentleman Leonardo'],
   ['Hoothoot',21,'Insomnia',null,'Reflect|Psycho Shift|Air Slash|Extrasensory','Gentleman Leonardo'],
  ],wiki+'Seven_Stars_Restaurant#Trainers',pokeEarth+'hotelgrandlake.shtml',null],
];
const lakeGrunt=publishedTrainerBattles([
 ['team-galactic-grunt',remakes,1,'lake-verity','Lake Verity','Team Galactic Grunt',null,'Battle',
  'Possible Double Battle with the adjacent Grunt.',1536,[
   ['Stunky',32,'Aftermath',null,'Poison Gas|Bite|Venoshock|Toxic'],
   ['Glameow',32,'Limber',null,'Growl|Aerial Ace|Fury Swipes|Retaliate'],
  ],wiki+'Lake_Verity#Trainers',pokeEarth+'lakeverity.shtml',null],
]).map(battle=>({...battle,supplementsArchive:true}));

export const sourcedSinnohBattles=[...publishedTrainerBattles([...helen,...william,...jeremy,...indoorBattles]).map(battle=>
 battle.location==='seven-stars-restaurant'?{...battle,alternateTrainers:['madam-rebecca','gentleman-leonardo']}:battle),...lakeGrunt];
