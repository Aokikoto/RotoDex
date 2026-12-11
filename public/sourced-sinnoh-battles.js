import {publishedTrainerBattles} from './published-trainer-battles.js';

const remakes='brilliant-diamond shining-pearl';
const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const pokeEarth='https://www.serebii.net/pokearth/sinnoh/';
const japaneseRoute=number=>'https://wiki.pokemonwiki.com/wiki/'+number+'ばんどうろ_(シンオウ地方)';
const route=(number,trainerKey,name,role,stages,firstOrder=1,editions=remakes)=>stages.map(([kind,reward,party,condition],index)=>[
 trainerKey,editions,firstOrder+index,`sinnoh-route-${number}`,`Sinnoh Route ${number}`,name,role,kind,
 condition??(firstOrder+index>1?'Rematch using the Vs. Seeker.':null),reward,party,
 wiki+`Sinnoh_Route_${number}#Trainers`,japaneseRoute(number),null,
]);

const helen=route(207,'battle-girl-helen','Helen','Battle Girl',[
 ['First Battle',576,[['Meditite',18,'Pure Power',null,'Pound|Low Kick|Confusion|Force Palm'],['Machop',18,'No Guard',null,'Low Kick|Leer|Low Sweep|Knock Off']]],
 ['First Rematch',792,[['Meditite',31,'Pure Power',null,'Low Kick|Force Palm|Psybeam|High Jump Kick'],['Machop',33,'No Guard',null,'Low Sweep|Knock Off|Strength|Dual Chop']]],
 ['Second Rematch',800,[['Medicham',38,'Pure Power',null,'Fire Punch|Thunder Punch|Ice Punch|Low Kick'],['Machoke',40,'No Guard',null,'Low Sweep|Knock Off|Strength|Dual Chop']]],
 ['Third Rematch Onward',1200,[['Medicham',58,'Pure Power',null,'Fire Punch|Thunder Punch|Ice Punch|Recover'],['Machamp',60,'No Guard',null,'Knock Off|Strength|Dual Chop|Cross Chop']]],
]);
const william=[
 ...route(208,'artist-william','William','Artist',[
  ['First Battle',1088,[['Mime Jr.',17,'Filter',null,'Copycat|Encore|Confusion|Role Play'],['Bonsly',17,'Rock Head',null,'Fake Tears|Copycat|Flail|Mimic']]],
 ]),
 ...route(208,'artist-william','Kevin','Artist',[
  ['First Rematch',1624,[['Mr. Mime',29,'Filter',null,'Encore|Copycat|Pound|Psybeam'],['Sudowoodo',29,'Rock Head',null,'Flail|Wood Hammer|Tearful Look|Sucker Punch']]],
  ['Second Rematch',2028,[['Mr. Mime',37,'Filter',null,'Encore|Psybeam|Mimic|Light Screen'],['Sudowoodo',39,'Rock Head',null,'Flail|Wood Hammer|Tearful Look|Low Kick']]],
  ['Third Rematch Onward',3068,[['Mr. Mime',57,'Filter',null,'Mimic|Light Screen|Dazzling Gleam|Psychic'],['Sudowoodo',59,'Rock Head',null,'Wood Hammer|Tearful Look|Double-Edge|Head Smash']]],
 ],2),
];
const jeremy=route(212,'gentleman-jeremy','Jeremy','Gentleman',[
 ['First Battle',4028,[['Chatot',19,'Tangled Feet',null,'Hyper Voice|Chatter|Confide|Growl']],'Socialite Reina can join Jeremy in a Double Battle. Jeremy can use a Full Restore.'],
 ['First Rematch',6448,[['Chatot',31,'Tangled Feet',null,'Hyper Voice|Chatter|Confide|Fury Attack']],'Rematch using the Vs. Seeker. Jeremy can use a Full Restore.'],
 ['Second Rematch',8160,[['Chatot',40,'Tangled Feet',null,'Hyper Voice|Chatter|Confide|Mimic']],'Rematch using the Vs. Seeker. Jeremy can use a Full Restore.'],
 ['Third Rematch Onward',12240,[['Chatot',60,'Tangled Feet',null,'Hyper Voice|Chatter|Confide|Roost']],'Rematch using the Vs. Seeker. Jeremy can use a Full Restore.'],
]);
const jennifer=route(209,'pokemon-breeder-jennifer','Jennifer','Pokémon Breeder',[
 ['First Battle',1088,[
  ['Mime Jr.',16,'Filter',null,'Pound|Copycat|Encore|Confusion'],
  ['Budew',15,'Poison Point',null,'Absorb|Growth|Stun Spore|Worry Seed'],
  ['Cleffa',17,'Cute Charm',null,'Pound|Sing|Sweet Kiss|Disarming Voice'],
 ]],
 ['First Rematch',1624,[
  ['Mime Jr.',28,'Filter',null,'Pound|Copycat|Encore|Psybeam'],
  ['Clefairy',29,'Cute Charm',null,'Pound|Disarming Voice|Charm|Moonlight'],
  ['Roselia',27,'Poison Point',null,'Poison Sting|Mega Drain|Leech Seed|Magical Leaf'],
 ]],
 ['Second Rematch',1976,[
  ['Mr. Mime',37,'Filter',null,'Pound|Encore|Psybeam|Reflect'],
  ['Clefairy',38,'Cute Charm',null,'Charm|Pound|Moonlight|Meteor Mash'],
  ['Roselia',36,'Poison Point',null,'Poison Sting|Leech Seed|Magical Leaf|Giga Drain'],
 ]],
 ['Third Rematch Onward',2756,[
  ['Mr. Mime',52,'Filter',null,'Reflect|Sucker Punch|Dazzling Gleam|Psychic'],
  ['Clefable',53,'Cute Charm',null,'Charm|Moonlight|Meteor Mash|Moonblast'],
  ['Roselia',51,'Poison Point',null,'Leech Seed|Giga Drain|Toxic|Petal Blizzard'],
 ]],
]);
const mayaFirstBattle='Ace Trainer Dennis can join Maya in a Double Battle.';
const maya=[
 ...route(215,'ace-trainer-maya','Maya','Ace Trainer',[
  ['First Battle',1380,[['Glameow',23,'Limber',null,'Hypnosis|Faint Attack|Growl|Fury Swipes'],['Kadabra',23,'Synchronize',null,'Confusion|Disable|Miracle Eye']],mayaFirstBattle],
  ['First Rematch',2400,[['Glameow',40,'Limber',null,'Hypnosis|Faint Attack|Captivate|Slash'],['Kadabra',40,'Synchronize',null,'Psybeam|Disable|Miracle Eye|Shadow Ball']]],
  ['Second Rematch Onward',3600,[['Purugly',60,'Thick Fat',null,'Hypnosis|Faint Attack|Dream Eater|Slash'],['Alakazam',60,'Synchronize',null,'Psychic|Disable|Miracle Eye|Shadow Ball']]],
 ],1,'diamond pearl'),
 ...route(215,'ace-trainer-maya','Maya','Ace Trainer',[
  ['First Battle',1500,[['Roselia',24,'Natural Cure',null,'Leech Seed|Giga Drain|Toxic Spikes'],['Ralts',24,'Synchronize',null,'Double Team|Magical Leaf|Calm Mind|Psychic'],['Lickitung',25,'Own Tempo',null,'Supersonic|Defense Curl|Stomp|Rollout']],mayaFirstBattle],
  ['First Rematch',2700,[['Roselia',44,'Natural Cure',null,'Leech Seed|Giga Drain|Toxic Spikes|Toxic'],['Kirlia',44,'Synchronize',null,'Double Team|Magical Leaf|Calm Mind|Psychic'],['Lickitung',45,'Own Tempo',null,'Supersonic|Defense Curl|Stomp|Rollout']]],
  ['Second Rematch Onward',3660,[['Roserade',59,'Natural Cure',null,'Leech Seed|Giga Drain|Toxic Spikes|Toxic'],['Gardevoir',61,'Synchronize',null,'Double Team|Magical Leaf|Calm Mind|Psychic'],['Lickilicky',61,'Own Tempo',null,'Supersonic|Stomp|Screech|Power Whip']]],
 ],1,'platinum'),
 ...route(215,'ace-trainer-maya','Maya','Ace Trainer',[
  ['First Battle',1656,[['Glameow',23,'Own Tempo',null,'Fake Out|Growl|Aerial Ace|Fury Swipes'],['Kadabra',23,'Synchronize',null,'Kinesis|Psybeam|Reflect|Ally Switch']],mayaFirstBattle],
  ['First Rematch',2560,[['Glameow',40,'Own Tempo',null,'Growl|Aerial Ace|Retaliate|Slash'],['Kadabra',40,'Synchronize',null,'Reflect|Ally Switch|Recover|Psyshock']]],
  ['Second Rematch Onward',3840,[['Purugly',60,'Own Tempo',null,'Growl|Aerial Ace|Retaliate|Body Slam'],['Alakazam',60,'Synchronize',null,'Reflect|Ally Switch|Recover|Psychic']]],
 ]),
];

const indoorBattles=[
 ['youngster-oliver',remakes,1,'lost-tower','Lost Tower, 2F','Oliver','Youngster','Battle',null,512,[
  ['Stunky',16,'Stench',null,'Poison Gas|Acid Spray|Fury Swipes|Focus Energy'],
  ['Kricketune',16,'Swarm',null,'Fury Cutter|Growl|Pound|Absorb'],
  ['Shellos',16,'Storm Drain',null,'Mud-Slap|Harden|Recover|Water Pulse'],
 ],pokeEarth+'losttower.shtml',wiki+'Lost_Tower#Trainers',null],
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

const lookupAliases={
 'madam-rebecca':['madam-rebecca','gentleman-leonardo'],
 'ace-trainer-maya':['ace-trainer-maya','maya'],
 'pokemon-breeder-jennifer':['pokemon-breeder-jennifer','jennifer'],
 'youngster-oliver':['youngster-oliver','oliver'],
};
export const sourcedSinnohBattles=[
 ...publishedTrainerBattles([...helen,...william,...jeremy,...jennifer,...maya,...indoorBattles]).map(battle=>
  lookupAliases[battle.trainerKey]?{...battle,alternateTrainers:lookupAliases[battle.trainerKey]}:battle),
 ...lakeGrunt,
];
