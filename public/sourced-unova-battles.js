import {publishedTrainerBattles} from './published-trainer-battles.js';

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const pokeEarth='https://www.serebii.net/pokearth/unova/';
const archives='https://archives.bulbagarden.net/media/upload/';
const charlesOriginalTeam=[
 ['Zebstrika',27,'Motor Drive',null,'Shock Wave|Flame Charge|Pursuit|Spark'],
 ['Krokorok',27,'Intimidate',null,'Assurance|Mud-Slap|Embargo|Swagger'],
 ['Basculin',27,'Adaptability',null,'Aqua Jet|Chip Away|Take Down|Crunch'],
];
const charlesSequelTeam=[
 ['Tirtouga',26,'Solid Rock',null,'Wide Guard|Aqua Jet|Ancient Power|Crunch'],
 ['Sigilyph',26,'Magic Guard',null,'Air Cutter|Psybeam|Whirlwind|Light Screen'],
 ['Archen',26,'Defeatist',null,'Pluck|Agility|Ancient Power|Quick Guard'],
];
const charlesBattles=[
 ...[['black','Rotation Battle'],['white','Triple Battle']].map(([game,kind])=>[
  'charles',game,1,'driftveil-city','Driftveil City, west of the market','Charles','Motorcyclist',kind,
  'Speak to Charles to try the battle format introduced in this edition.',864,charlesOriginalTeam,
  wiki+'Charles#Pokémon_Black_and_White',pokeEarth+'driftveilcity.shtml',archives+'7/73/Spr_BW_Biker.png',
 ]),
 ...[['black-2','Rotation Battle','Triple Battle'],['white-2','Triple Battle','Rotation Battle']].flatMap(([game,first,second])=>[
  ['charles',game,1,'unova-route-5','Unova Route 5','Charles','Motorcyclist',first,
   'After defeating Elesa. Defeat Charles to continue to Driftveil City.',832,charlesSequelTeam,
   wiki+'Charles#Pokémon_Black_2_and_White_2',pokeEarth+'route5.shtml',archives+'e/e3/Spr_B2W2_Biker.png'],
  ['charles',game,2,'driftveil-city','Driftveil City, west of the market','Charles','Motorcyclist',second,
   'Optional rematch after the Route 5 battle.',832,charlesSequelTeam,
   wiki+'Charles#Pokémon_Black_2_and_White_2',wiki+'Driftveil_City#Trainers',archives+'e/e3/Spr_B2W2_Biker.png'],
 ]),
];
const subwayBattles=publishedTrainerBattles([
 ['ingo','black-2 white-2',1,'nimbasa-city','Nimbasa City, outside Gear Station','Ingo & Emmet','Subway Boss','Story Multi Battle',
  'Nate or Rosa joins the player against the two Subway Bosses.',5200,[
   ['Gurdurr',26,'Sheer Force',null,'Wake-Up Slap|Rock Throw|Low Kick|Chip Away','Ingo'],
   ['Boldore',26,'Sturdy',null,'Iron Defense|Power Gem|Smack Down|Mud-Slap','Emmet'],
  ],wiki+'Nimbasa_City#Pokémon_Black_2_and_White_2_3',pokeEarth+'nimbasacity.shtml',archives+'8/87/Spr_B2W2_Ingo.png'],
]).map(battle=>({...battle,alternateTrainers:['ingo','emmet']}));
const grunt='Team Plasma Grunt';
const zinzolinPage=wiki+'Zinzolin';
const zinzolinPortrait=archives+'3/3c/Spr_B2W2_Zinzolin.png';
const zinzolinBattles=[
 ['zinzolin','black-2 white-2',1,'lacunosa-town','Lacunosa Town','Zinzolin','Team Plasma','First Multi Battle',
  'Hugh joins the player against Zinzolin and a Team Plasma Grunt.',9480,[
   ['Cryogonal',42,'Levitate',null,'Ice Beam|Light Screen|Slash|Reflect','Zinzolin'],
   ['Sneasel',44,'Inner Focus',null,'Snatch|Slash|Punishment|Screech','Zinzolin'],
   ['Golbat',39,'Inner Focus',null,'Air Cutter|Acrobatics|Mean Look|Poison Fang',grunt],
   ['Garbodor',39,'Weak Armor',null,'Sludge Bomb|Clear Smog|Body Slam|Toxic',grunt],
  ],zinzolinPage+'#First_battle',wiki+'Lacunosa_Town#Trainers',zinzolinPortrait],
 ['zinzolin','black-2 white-2',2,'opelucid-city','Opelucid City','Zinzolin','Team Plasma','Second Battle',
  'After Team Plasma freezes Opelucid City.',8640,[
   ['Cryogonal',46,'Levitate',null,'Slash|Ice Beam|Confuse Ray|Reflect'],
   ['Cryogonal',46,'Levitate',null,'Slash|Ice Beam|Confuse Ray|Light Screen'],
   ['Weavile',48,'Pressure',null,'Slash|Metal Claw|Night Slash|Ice Shard'],
  ],zinzolinPage+'#Second_battle',wiki+'Opelucid_City#Trainers',zinzolinPortrait],
 ['zinzolin','black-2 white-2',3,'plasma-frigate','Plasma Frigate, Route 21, Kyurem’s room','Zinzolin','Team Plasma','Third Battle (Multi Battle)',
  'Hugh joins the player against Zinzolin and a Team Plasma Grunt.',10800,[
   ['Cryogonal',48,'Levitate',null,'Reflect|Confuse Ray|Ice Beam|Slash','Zinzolin'],
   ['Cryogonal',48,'Levitate',null,'Light Screen|Confuse Ray|Ice Beam|Slash','Zinzolin'],
   ['Weavile',50,'Pressure',null,'Ice Shard|Night Slash|Slash|Metal Claw','Zinzolin'],
   ['Liepard',45,'Limber',null,'Taunt|Assurance|Night Slash|Slash',grunt],
   ['Watchog',45,'Illuminate',null,'Slam|Hyper Fang|Baton Pass|Mean Look',grunt],
   ['Scolipede',45,'Poison Point',null,'Steamroller|Agility|Baton Pass|Toxic',grunt],
  ],zinzolinPage+'#Third_battle',wiki+'Plasma_Frigate#Kyurem%27s_room',zinzolinPortrait],
 ['zinzolin','black-2 white-2',4,'plasma-frigate','Plasma Frigate, Giant Chasm, B2F','Zinzolin','Team Plasma','Fourth Battle',
  'During the Team Plasma confrontation at the Giant Chasm.',9180,[
   ['Cryogonal',49,'Levitate',null,'Reflect|Confuse Ray|Ice Beam|Slash'],
   ['Cryogonal',49,'Levitate',null,'Light Screen|Confuse Ray|Ice Beam|Slash'],
   ['Weavile',51,'Pressure',null,'Night Slash|Slash|Ice Shard|Metal Claw'],
  ],zinzolinPage+'#Fourth_battle',wiki+'Plasma_Frigate#Giant_Chasm',zinzolinPortrait],
];
const dianaPage=wiki+'Accumula_Town#Trainers';
const dianaBattles=[
 ['diana','black-2 white-2',1,'accumula-town','Accumula Town','Diana','Lass','Post-trade Battle (Excadrill)',
  'Uses the Excadrill you traded her. It is Lv. 65 if it was below Lv. 65, or five levels higher up to Lv. 100.',null,[
   ['Excadrill',null,'Sand Rush',null,null],
  ],dianaPage,pokeEarth+'accumulatown.shtml',null],
 ['diana','black-2 white-2',2,'accumula-town','Accumula Town','Diana','Lass','Post-trade Battle (Hippowdon)',
  'Uses the Hippowdon you traded her. It is Lv. 65 if it was below Lv. 65, or five levels higher up to Lv. 100.',1008,[
   ['Hippowdon',null,'Sand Stream',null,'Fissure|Double-Edge|Earthquake|Crunch'],
   ['Stoutland',63,'Sand Rush',null,'Retaliate|Crunch|Fire Fang|Surf'],
   ['Sandslash',63,'Sand Veil',null,'Earthquake|Stone Edge|Double Team|Focus Blast'],
  ],dianaPage,pokeEarth+'accumulatown.shtml',null],
];
const dudleyBattles=[
 ['black black-2','the Shock Drive and Burn Drive'],['white white-2','the Douse Drive and Chill Drive'],
].map(([editions,drives])=>[
 'scientist-dudley',editions,1,'p2-laboratory','P2 Laboratory, inside','Dudley','Scientist','Genesect Event Battle',
 `Enter with a fateful encounter Genesect in your party. Defeat Dudley to receive ${drives}.`,1632,[
  ['Klink',34,'Plus',null,'Gear Grind|Bind|Charge Beam|Autotomize'],
  ['Klang',34,'Plus',null,'Gear Grind|Bind|Charge Beam|Autotomize'],
 ],wiki+'P2_Laboratory#Event',pokeEarth+'p2laboratory.shtml',null,
]);
const restaurantTeams={
 Cilan:[
  ['Maractus',65,'Water Absorb','Muscle Band','Petal Dance|Cotton Guard|Sucker Punch|Poison Jab'],
  ['Ferrothorn',65,'Iron Barbs','Leftovers','Power Whip|Leech Seed|Gyro Ball|Curse'],
  ['Simisage',67,'Gluttony','Life Orb','Rock Slide|Crunch|Energy Ball|Work Up'],
 ],
 Chili:[
  ['Heatmor',65,'Flash Fire','Leftovers','Fire Blast|Sucker Punch|Focus Blast|Stockpile'],
  ['Darmanitan',65,'Sheer Force','Muscle Band','Flare Blitz|Hammer Arm|Bulk Up|Rock Slide'],
  ['Simisear',67,'Gluttony','Life Orb','Crunch|Flamethrower|Work Up|Grass Knot'],
 ],
 Cress:[
  ['Basculin',65,'Reckless','Muscle Band','Swagger|Ice Beam|Aqua Tail|Double-Edge'],
  ['Slowking',65,'Own Tempo','Leftovers','Calm Mind|Scald|Flamethrower|Psychic'],
  ['Simipour',67,'Gluttony','Life Orb','Scald|Ice Beam|Crunch|Work Up'],
 ],
};
const restaurantBattles=[['Cilan','Chili','Cress'],['Cilan','Cress','Chili'],['Chili','Cress','Cilan']]
 .flatMap(([first,second,partner],index)=>publishedTrainerBattles([[
  first.toLowerCase(),'black-2 white-2',index+1,'striaton-city','Striaton City, Striaton Restaurant',`${first} & ${second}`,null,
  `Multi Battle with ${partner}`,`Once per day. Choose ${partner} to join your side.`,16080,
  [first,second].flatMap(trainer=>restaurantTeams[trainer].map(member=>[...member,trainer])),
  wiki+'Striaton_City#Restaurant',pokeEarth+'striatoncity.shtml',null,
 ]]).map(battle=>({...battle,supplementsArchive:true,alternateTrainers:[first.toLowerCase(),second.toLowerCase()]})));
const starterParties=[
 ['Snivy',['Dewott',25,'Torrent',null,'Water Pulse|Razor Shell|Fury Cutter|Focus Energy'],
  ['Pansear',23,'Gluttony',null,'Flame Burst|Bite|Fury Swipes|Yawn']],
 ['Tepig',['Servine',25,'Overgrow',null,'Leaf Tornado|Mega Drain|Leech Seed|Growth'],
  ['Panpour',23,'Gluttony',null,'Scald|Bite|Fury Swipes|Water Sport']],
 ['Oshawott',['Pignite',25,'Blaze',null,'Arm Thrust|Flame Charge|Rollout|Smog'],
  ['Pansage',23,'Gluttony',null,'Seed Bomb|Bite|Fury Swipes|Leech Seed']],
];
const subwayAllies=[['Nate','Rosa','5/5d/B2W2_Nate_Back.png'],['Rosa','Nate','b/b6/B2W2_Rosa_Back.png']]
 .flatMap(([ally,player,portrait])=>starterParties.map(([starter,...party])=>[
  ally.toLowerCase(),'black-2 white-2',1,'nimbasa-city','Nimbasa City, outside Gear Station',ally,'Pokémon Trainer','Multi Battle Partner',
  `Plays on your side against Ingo and Emmet if you play as ${player}.`,null,party,
  wiki+'Nimbasa_City#Pokémon_Black_2_and_White_2_3',pokeEarth+'nimbasacity.shtml',archives+portrait,starter,
 ]));

export const sourcedUnovaBattles=[...publishedTrainerBattles([...charlesBattles,...zinzolinBattles,...dudleyBattles,...subwayAllies]),...subwayBattles,...restaurantBattles,
 ...publishedTrainerBattles(dianaBattles).map(battle=>({...battle,alternateTrainers:['diana','lass-diana']}))];
