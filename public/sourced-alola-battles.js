import {publishedTrainerBattles} from './published-trainer-battles.js';

const faba='https://bulbapedia.bulbagarden.net/wiki/Faba';
const aether='https://bulbapedia.bulbagarden.net/wiki/Aether_Paradise#Trainers';
const portrait='https://archives.bulbagarden.net/media/upload/thumb/0/06/VSFaba.png/150px-VSFaba.png';
export const maskedRoyalPortrait='https://archives.bulbagarden.net/media/upload/thumb/b/b6/VSThe_Royal.png/150px-VSThe_Royal.png';
const employee='Aether Foundation Employee';
const sunMoonRematch=[
 ['Slowbro',61,'Own Tempo',null,'Yawn|Psychic|Amnesia|Ice Beam'],
 ['Bruxish',61,'Strong Jaw',null,'Aqua Jet|Psychic Fangs|Crunch|Screech'],
 ['Raichu (Alolan)',61,'Surge Surfer',null,'Psychic|Thunderbolt|Quick Attack|Nuzzle'],
 ['Alakazam',61,'Synchronize',null,'Psychic|Psyshock|Disable|Dazzling Gleam'],
 ['Hypno',61,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Dream Eater'],
];

const fabaBattles=[
 ['faba','sun moon',1,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','First Battle',null,4680,[
  ['Hypno',39,'Insomnia',null,'Psychic|Hypnosis|Disable|Nightmare'],
 ],faba+'#First_battle',aether,portrait],
 ['faba','sun moon',2,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','Story Multi Battle',
  'Hau partners with the player against Faba and an Aether Foundation Employee after the Secret Lab B visit.',6624,[
   ['Slowbro',39,'Oblivious',null,'Yawn|Psychic|Amnesia|Headbutt','Faba'],
   ['Bruxish',39,'Strong Jaw',null,'Aqua Jet|Crunch|Psychic Fangs','Faba'],
   ['Hypno',40,'Insomnia',null,'Psychic|Hypnosis|Disable|Nightmare','Faba'],
   ['Ledian',38,'Swarm',null,'Light Screen|Reflect|Air Slash|Bug Buzz',employee],
  ],faba+'#Second_battle',aether,portrait],
 ['faba','sun moon',3,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Foundation','Postgame Rematch',
  'Speak to Faba after becoming Champion. He gives the player a Dubious Disc after the battle.',14640,sunMoonRematch,
  faba+'#Rematches',aether,portrait],
 ['faba','sun moon',4,'alola-pokemon-league','Pokémon League, Mount Lanakila','Faba','Aether Foundation','Title Defense',
  'Faba can challenge the player at the Pokémon League after becoming Champion.',14640,sunMoonRematch,
  faba+'#Rematches','https://www.serebii.net/sunmoon/elitefour.shtml',portrait],
 ['faba','ultra-sun ultra-moon',1,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','First Battle',null,5160,[
  ['Hypno',43,'Insomnia',null,'Psychic|Hypnosis|Disable|Nightmare'],
 ],faba+'#First_battle_2',aether,portrait],
 ['faba','ultra-sun ultra-moon',2,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','Story Multi Battle',
  'Hau partners with the player against Faba and an Aether Foundation Employee after the Secret Lab B visit.',7416,[
   ['Claydol',44,'Levitate',null,'Earth Power|Extrasensory|Ancient Power|Grass Knot','Faba'],
   ['Bruxish',44,'Strong Jaw',null,'Aqua Jet|Crunch|Psychic Fangs|Waterfall','Faba'],
   ['Hypno',45,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Nightmare','Faba'],
   ['Ledian',42,'Swarm',null,'Light Screen|Reflect|Air Slash|Bug Buzz',employee],
   ['Pupitar',42,'Shed Skin',null,'Snarl',employee],
  ],faba+'#Second_battle_2',aether,portrait],
 ['faba','ultra-sun ultra-moon',3,'aether-paradise','Aether Paradise, Exterior','Faba','Aether Branch Chief','Episode Rainbow Rocket Multi Battle',
  'Lillie partners with the player against Faba and an Aether Foundation Employee outside Team Rocket’s Castle.',10488,[
   ['Claydol',63,'Levitate',null,'Earth Power|Extrasensory|Ancient Power|Grass Knot','Faba'],
   ['Bruxish',63,'Strong Jaw',null,'Aqua Jet|Crunch|Psychic Fangs|Waterfall','Faba'],
   ['Hypno',63,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Dream Eater','Faba'],
   ['Granbull',61,'Intimidate',null,'Snarl',employee],
   ['Scrafty',61,'Intimidate',null,'Snarl',employee],
   ['Shiinotic',61,'Effect Spore',null,'Spore|Dazzling Gleam',employee],
  ],faba+'#Third_battle',aether,portrait],
 ['faba','ultra-sun ultra-moon',4,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Foundation','Postgame Rematch',
  'Speak to Faba after completing Episode Rainbow Rocket. He gives the player a Dubious Disc after the battle.',15120,[
   ['Claydol',63,'Levitate',null,'Earth Power|Extrasensory|Ancient Power|Grass Knot'],
   ['Bruxish',63,'Strong Jaw',null,'Aqua Jet|Psychic Fangs|Crunch|Screech'],
   ['Raichu (Alolan)',63,'Surge Surfer',null,'Psychic|Thunderbolt|Quick Attack|Nuzzle'],
   ['Alakazam',63,'Synchronize',null,'Psychic|Psyshock|Disable|Dazzling Gleam'],
   ['Hypno',63,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Dream Eater'],
  ],faba+'#Fourth_battle',aether,portrait],
];

// Published character teams establish edition, progression, party and moves.
const storyBattles=[
 ["lusamine","sun moon",1,"aether-paradise","Aether Paradise, mansion","Lusamine","Aether President","First Battle",null,9840,[
  ["Clefable",41,"Magic Guard",null,"Cosmic Power|Metronome|Moonblast"],
  ["Lilligant",41,"Own Tempo",null,"Petal Dance|Teeter Dance|Stun Spore"],
  ["Mismagius",41,"Levitate",null,"Mystical Fire|Shadow Ball|Power Gem"],
  ["Milotic",41,"Marvel Scale",null,"Hydro Pump|Flail|Safeguard"],
  ["Bewear",41,"Fluffy",null,"Baby-Doll Eyes|Take Down|Hammer Arm"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lusamine#First_battle",null,"https://archives.bulbagarden.net/media/upload/thumb/f/f3/VSLusamine.png/150px-VSLusamine.png"],
 ["lusamine","sun moon",2,"ultra-deep-sea","Ultra Deep Sea","Lusamine","Aether President","Rematch","After merging with Nihilego. Clefable starts with Sp. Def +1, Lilligant with Sp. Atk +1, Mismagius with Speed +1, Milotic with Attack +1 and Bewear with Defense +1.",null,[
  ["Clefable",50,"Magic Guard",null,"Moonblast|Cosmic Power|Metronome|Moonlight"],
  ["Lilligant",50,"Own Tempo",null,"Leech Seed|Petal Dance|Teeter Dance|Stun Spore"],
  ["Mismagius",50,"Levitate",null,"Shadow Ball|Power Gem|Mystical Fire|Pain Split"],
  ["Milotic",50,"Marvel Scale",null,"Hydro Pump|Recover|Safeguard|Flail"],
  ["Bewear",50,"Fluffy",null,"Baby-Doll Eyes|Hammer Arm|Take Down|Pain Split"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lusamine#Second_battle",null,"https://archives.bulbagarden.net/media/upload/thumb/d/d6/VSLusamine_2.png/150px-VSLusamine_2.png"],
 ["lusamine","ultra-sun ultra-moon",1,"aether-paradise","Aether Paradise, mansion","Lusamine","Aether President","First Battle",null,11280,[
  ["Clefable",47,"Magic Guard",null,"Moonblast|Charm|Psychic|Hyper Voice"],
  ["Lilligant",47,"Own Tempo",null,"Petal Dance|Teeter Dance|Stun Spore"],
  ["Lopunny",47,"Cute Charm",null,"Dizzy Punch|Thunder Punch|Ice Punch|Fire Punch"],
  ["Milotic",47,"Marvel Scale",null,"Hydro Pump|Icy Wind|Flail|Dragon Pulse"],
  ["Bewear",47,"Fluffy",null,"Zen Headbutt|Drain Punch|Take Down|Dual Chop"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lusamine#Pokémon_Ultra_Sun_and_Ultra_Moon_2",null,"https://archives.bulbagarden.net/media/upload/thumb/f/f3/VSLusamine.png/150px-VSLusamine.png"],
 ["lusamine","ultra-sun ultra-moon",2,"alola-pokemon-league","Pokémon League, Mount Lanakila","Lusamine","Aether President","Title Defense","Lusamine can challenge the player on the first day of each month after becoming Champion.",16320,[
  ["Clefable",68,"Magic Guard",null,"Moonblast|Charm|Psychic|Hyper Voice"],
  ["Lilligant",68,"Own Tempo",null,"Petal Dance|Teeter Dance|Stun Spore"],
  ["Lopunny",68,"Cute Charm",null,"Dizzy Punch|Thunder Punch|Ice Punch|Fire Punch"],
  ["Milotic",68,"Marvel Scale",null,"Hydro Pump|Icy Wind|Flail|Dragon Pulse"],
  ["Bewear",68,"Fluffy",null,"Zen Headbutt|Drain Punch|Take Down|Dual Chop"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lusamine#Pokémon_Ultra_Sun_and_Ultra_Moon_2",null,"https://archives.bulbagarden.net/media/upload/thumb/f/f3/VSLusamine.png/150px-VSLusamine.png"],
 ["dexio","sun",1,"heahea-city","Heahea City","Dexio","Pokémon Trainer","First Battle",null,2240,[
  ["Slowpoke",15,"Own Tempo",null,"Confusion|Water Gun"],
  ["Espeon",16,"Synchronize",null,"Confusion|Quick Attack"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Dexio#First_possible_battle",null,"https://archives.bulbagarden.net/media/upload/thumb/4/4e/VSDexio.png/150px-VSDexio.png"],
 ["dexio","sun moon",2,"ancient-poni-path","Ancient Poni Path","Dexio","Pokémon Trainer","Mega Evolution Battle","After becoming Champion. Dexio Mega Evolves Alakazam.",8540,[
  ["Espeon",61,"Synchronize",null,"Psychic|Shadow Ball|Dazzling Gleam|Power Swap"],
  ["Raichu (Alolan)",61,"Surge Surfer",null,"Psychic|Thunderbolt|Light Screen|Reflect"],
  ["Slowking",61,"Own Tempo",null,"Psychic|Power Gem|Ice Beam|Flamethrower"],
  ["Metagross",61,"Clear Body",null,"Meteor Mash|Zen Headbutt|Bullet Punch|Brick Break"],
  ["Alakazam",61,"Synchronize","Alakazite","Psychic|Psyshock|Focus Blast|Energy Ball"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Dexio#Second_possible_battle",null,"https://archives.bulbagarden.net/media/upload/thumb/4/4e/VSDexio.png/150px-VSDexio.png"],
 ["dexio","ultra-sun",1,"heahea-city","Heahea City","Dexio","Pokémon Trainer","First Battle",null,2100,[
  ["Mime Jr.",15,"Filter",null,"Confusion|Pound"],
  ["Espeon",15,"Synchronize",null,"Psybeam|Quick Attack"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Dexio#First_possible_battle_2",null,"https://archives.bulbagarden.net/media/upload/thumb/4/4e/VSDexio.png/150px-VSDexio.png"],
 ["dexio","ultra-sun ultra-moon",2,"poni-plains","Poni Plains","Dexio","Pokémon Trainer","Mega Evolution Battle","After becoming Champion. Dexio Mega Evolves Alakazam.",8400,[
  ["Espeon",60,"Synchronize",null,"Psychic|Shadow Ball|Dazzling Gleam|Power Swap"],
  ["Raichu (Alolan)",60,"Surge Surfer",null,"Psychic|Thunderbolt|Light Screen|Reflect"],
  ["Slowking",60,"Own Tempo",null,"Psychic|Power Gem|Ice Beam|Flamethrower"],
  ["Metagross",60,"Clear Body",null,"Meteor Mash|Zen Headbutt|Bullet Punch|Brick Break"],
  ["Alakazam",60,"Synchronize","Alakazite","Psychic|Psyshock|Focus Blast|Energy Ball"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Dexio#Second_possible_battle_2",null,"https://archives.bulbagarden.net/media/upload/thumb/4/4e/VSDexio.png/150px-VSDexio.png"],
 ["dexio","ultra-sun ultra-moon",3,"alola-route-16","Route 16, Aether Foundation laboratory","Dexio","Pokémon Trainer","Zygarde Battle","After capturing Zygarde in Resolution Cave.",8820,[
  ["Espeon",63,"Synchronize",null,"Psychic|Shadow Ball|Dazzling Gleam|Power Swap"],
  ["Raichu (Alolan)",63,"Surge Surfer",null,"Psychic|Thunderbolt|Light Screen|Reflect"],
  ["Slowking",63,"Own Tempo",null,"Psychic|Power Gem|Ice Beam|Flamethrower"],
  ["Metagross",63,"Clear Body",null,"Meteor Mash|Zen Headbutt|Bullet Punch|Brick Break"],
  ["Alakazam",63,"Synchronize",null,"Psychic|Psyshock|Focus Blast|Energy Ball"],
  ["Zygarde (10%)",63,"Aura Break",null,"Crunch|Earthquake|Camouflage|Dragon Pulse"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Dexio#Third_possible_battle",null,"https://archives.bulbagarden.net/media/upload/thumb/4/4e/VSDexio.png/150px-VSDexio.png"],
 ["sina","moon",1,"heahea-city","Heahea City","Sina","Pokémon Trainer","First Battle",null,2240,[
  ["Delibird",15,"Vital Spirit",null,"Present"],
  ["Glaceon",16,"Snow Cloak",null,"Icy Wind|Quick Attack"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sina#Pokémon_Moon",null,"https://archives.bulbagarden.net/media/upload/thumb/5/54/VSSina.png/150px-VSSina.png"],
 ["sina","ultra-moon",1,"heahea-city","Heahea City","Sina","Pokémon Trainer","First Battle",null,2100,[
  ["Smoochum",15,"Oblivious",null,"Powder Snow|Pound"],
  ["Glaceon",15,"Snow Cloak",null,"Icy Wind|Quick Attack"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sina#Pokémon_Ultra_Moon",null,"https://archives.bulbagarden.net/media/upload/thumb/5/54/VSSina.png/150px-VSSina.png"],
 ["lana","sun moon",1,"brooklet-hill","Brooklet Hill","Lana","Captain","Captain Battle","After defeating Kahuna Olivia, defeat Harper and Sarah at Lana’s home in Konikoni City.",3240,[
  ["Chinchou",26,"Volt Absorb",null,"Bubble Beam|Thunder Wave|Electro Ball"],
  ["Shellder",26,"Skill Link",null,"Water Gun|Supersonic|Icicle Spear"],
  ["Araquanid",27,"Water Bubble","Waterium Z","Bug Bite|Bite|Bubble Beam"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lana#Pokémon_Sun_and_Moon",null,"https://archives.bulbagarden.net/media/upload/thumb/7/7e/VSLana.png/150px-VSLana.png"],
 ["lana","ultra-moon",1,"lush-jungle","Lush Jungle","Lana","Captain","Mina’s Trial","Defeat Lana for the Blue Petal.",6120,[
  ["Lanturn",51,"Volt Absorb",null,"Discharge|Hydro Pump|Thunder Wave"],
  ["Cloyster",51,"Skill Link",null,"Spike Cannon|Icicle Crash|Spikes"],
  ["Araquanid",51,"Water Bubble","Waterium Z","Liquidation|Leech Life|Crunch"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lana#Mina's_trialUM",null,"https://archives.bulbagarden.net/media/upload/thumb/c/c6/VSLana_USUM.png/150px-VSLana_USUM.png"],
 ["lana","ultra-sun ultra-moon",2,"brooklet-hill","Brooklet Hill","Lana","Captain","Postgame Battle","After becoming Champion, defeat Harper and Sarah at Lana’s home in Konikoni City.",7200,[
  ["Lanturn",60,"Volt Absorb",null,"Discharge|Hydro Pump|Thunder Wave|Icy Wind"],
  ["Cloyster",60,"Skill Link",null,"Spike Cannon|Icicle Crash|Smart Strike|Spikes"],
  ["Araquanid",60,"Water Bubble","Waterium Z","Liquidation|Leech Life|Crunch|Frost Breath"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Lana#Post-game_battle",null,"https://archives.bulbagarden.net/media/upload/thumb/c/c6/VSLana_USUM.png/150px-VSLana_USUM.png"],
];

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const kiawePortrait='https://archives.bulbagarden.net/media/upload/thumb/3/34/VSKiawe.png/150px-VSKiawe.png';
const sophoclesPortrait='https://archives.bulbagarden.net/media/upload/thumb/a/aa/VSSophocles.png/150px-VSSophocles.png';
const molaynePortrait='https://archives.bulbagarden.net/media/upload/thumb/c/c0/VSMolayne.png/150px-VSMolayne.png';
const ultraMolaynePortrait='https://archives.bulbagarden.net/media/upload/thumb/8/86/VSMolayne_USUM.png/150px-VSMolayne_USUM.png';
const ghetsisPortrait='https://archives.bulbagarden.net/media/upload/thumb/0/09/VSGhetsis_USUM.png/150px-VSGhetsis_USUM.png';
const sophoclesTitleDefense=(level,ability)=>[
 ['Togedemaru',level,'Iron Barbs',null,'Electric Terrain|Zing Zap|Spiky Shield|Fell Stinger'],
 ['Magnezone',level,ability,null,'Flash Cannon|Discharge|Tri Attack|Reflect'],
 ['Electivire',level,'Motor Drive',null,'Thunder Punch|Giga Impact|Fire Punch|Quick Attack'],
 ['Vikavolt',level,'Levitate',null,'Bug Buzz|Thunderbolt|Air Slash|Guillotine'],
 ['Golem (Alolan)',level,'Sturdy',null,'Stone Edge|Steamroller|Thunder Punch|Heavy Slam'],
];
const venueBattles=[
 ['kiawe','sun',1,'royal-avenue','Royal Avenue, outside Thrifty Megamart','Kiawe','Captain','Optional Battle',
  'After defeating Olivia, visit Kiawe in his room in Paniola Town at night, then meet him on Royal Avenue.',3240,[
   ['Growlithe',26,'Intimidate',null,'Bite|Fire Fang'],
   ['Fletchinder',26,'Flame Body',null,'Ember|Quick Attack|Peck'],
   ['Marowak (Alolan)',27,'Cursed Body',null,'Flame Wheel|Hex|Bonemerang|Will-O-Wisp'],
  ],wiki+'Kiawe#Pokémon_Sun',wiki+'Thrifty_Megamart#Trainers',kiawePortrait],
 ['kiawe','ultra-sun ultra-moon',1,'wela-volcano-park','Wela Volcano Park','Kiawe','Captain','Mina’s Trial',
  'Defeat Kiawe, then Hiker David, to receive the Red Petal.',6120,[
   ['Arcanine',51,'Intimidate',null,'Crunch|Flare Blitz|Extreme Speed'],
   ['Talonflame',51,'Flame Body',null,'Quick Attack|Flame Charge|Brave Bird'],
   ['Marowak (Alolan)',51,'Cursed Body','Firium Z','Flame Wheel|Shadow Bone|Bonemerang'],
  ],wiki+"Kiawe#Mina's_trial",wiki+'Wela_Volcano_Park#Trainers',kiawePortrait],
 ['kiawe','ultra-sun',2,'royal-avenue','Royal Avenue, outside Thrifty Megamart','Kiawe','Captain','Postgame Battle',
  'After becoming Champion, visit Kiawe in his room in Paniola Town at night, then meet him on Royal Avenue.',7200,[
   ['Arcanine',60,'Intimidate',null,'Crunch|Flare Blitz|Extreme Speed'],
   ['Talonflame',60,'Flame Body',null,'Quick Attack|Flare Blitz|Brave Bird'],
   ['Marowak (Alolan)',60,'Cursed Body','Firium Z','Flare Blitz|Shadow Bone|Bone Rush'],
  ],wiki+'Kiawe#Post-game_battleUS',wiki+'Thrifty_Megamart#Trainers',kiawePortrait],
 ['sophocles','sun moon',1,'alola-pokemon-league','Pokémon League, Mount Lanakila','Sophocles','Captain','Title Defense',
  'Sophocles can challenge the player after they become Champion.',7320,sophoclesTitleDefense(61,'Sturdy'),
  wiki+'Sophocles#Pokémon_Sun_and_Moon_2','https://www.serebii.net/sunmoon/elitefour.shtml',sophoclesPortrait],
 ['sophocles','ultra-sun',1,'hokulani-observatory','Hokulani Observatory','Sophocles','Captain','Mina’s Trial',
  'Defeat Sophocles to receive the Yellow Petal.',6120,[
   ['Togedemaru',51,'Iron Barbs',null,'Spiky Shield|Zing Zap|Fell Stinger'],
   ['Magnezone',51,'Analytic',null,'Flash Cannon|Discharge|Tri Attack'],
   ['Golem (Alolan)',51,'Sturdy','Electrium Z','Stone Edge|Thunder Punch|Steamroller'],
  ],wiki+"Sophocles#Mina's_trialUS",wiki+'Hokulani_Observatory#Trainers',sophoclesPortrait],
 ['sophocles','ultra-sun ultra-moon',2,'alola-pokemon-league','Pokémon League, Mount Lanakila','Sophocles','Captain','Title Defense',
  'Sophocles can challenge the player after they become Champion.',8040,sophoclesTitleDefense(67,'Analytic'),
  wiki+'Sophocles#Title_Defense_battle','https://www.serebii.net/ultrasunultramoon/elitefour.shtml',sophoclesPortrait],
 ['molayne','sun moon',1,'mount-hokulani','Mount Hokulani, outside Hokulani Observatory','Molayne','Pokémon Trainer','First Battle',
  'Battle Molayne before starting Sophocles’s trial.',3000,[
   ['Skarmory',29,'Sturdy',null,'Air Cutter|Metal Claw'],
   ['Metang',29,'Clear Body',null,'Zen Headbutt|Bullet Punch|Pursuit'],
   ['Dugtrio (Alolan)',30,'Tangling Hair',null,'Metal Claw|Mud Bomb|Sucker Punch'],
  ],wiki+'Molayne#First_battle',wiki+'Mount_Hokulani#Trainers',molaynePortrait],
 ['molayne','sun moon',2,'alola-pokemon-league','Pokémon League, Mount Lanakila','Molayne','Pokémon Trainer','Title Defense',
  'Molayne can challenge the player after they become Champion.',6100,[
   ['Skarmory',61,'Sturdy',null,'Spikes|Steel Wing|Aerial Ace|Night Slash'],
   ['Sandslash (Alolan)',61,'Snow Cloak',null,'Shadow Claw|Icicle Crash|Earthquake|Gyro Ball'],
   ['Magnezone',61,'Sturdy',null,'Flash Cannon|Thunderbolt|Tri Attack|Screech'],
   ['Metagross',61,'Clear Body',null,'Meteor Mash|Hammer Arm|Bullet Punch|Zen Headbutt'],
   ['Dugtrio (Alolan)',61,'Tangling Hair',null,'Earthquake|Iron Head|Sucker Punch|Fissure'],
  ],wiki+'Molayne#Title_Defense_battle','https://www.serebii.net/sunmoon/elitefour.shtml',molaynePortrait],
 ['molayne','ultra-sun ultra-moon',1,'alola-pokemon-league','Pokémon League, Mount Lanakila','Molayne','Elite Four','First Battle',
  'First Pokémon League challenge.',11400,[
   ['Klefki',56,'Prankster',null,'Spikes|Thunder Wave|Flash Cannon|Reflect'],
   ['Bisharp',56,'Defiant',null,'Night Slash|Iron Head|X-Scissor|Metal Sound'],
   ['Magnezone',56,'Sturdy',null,'Flash Cannon|Thunderbolt|Tri Attack|Screech'],
   ['Metagross',56,'Clear Body',null,'Hammer Arm|Meteor Mash|Bullet Punch|Zen Headbutt'],
   ['Dugtrio (Alolan)',57,'Tangling Hair','Steelium Z','Earthquake|Iron Head|Sucker Punch|Fissure'],
  ],wiki+'Molayne#Initial_battle','https://www.serebii.net/ultrasunultramoon/elitefour.shtml',ultraMolaynePortrait],
 ['molayne','ultra-sun ultra-moon',2,'alola-pokemon-league','Pokémon League, Mount Lanakila','Molayne','Elite Four','Rematch',
  'Available after becoming Champion.',13200,[
   ['Klefki',66,'Prankster',null,'Spikes|Thunder Wave|Flash Cannon|Reflect'],
   ['Bisharp',66,'Defiant',null,'Night Slash|Iron Head|X-Scissor|Poison Jab'],
   ['Magnezone',66,'Sturdy',null,'Flash Cannon|Thunderbolt|Tri Attack|Signal Beam'],
   ['Metagross',66,'Clear Body',null,'Hammer Arm|Meteor Mash|Bullet Punch|Zen Headbutt'],
   ['Dugtrio (Alolan)',66,'Tangling Hair','Steelium Z','Earthquake|Iron Head|Sucker Punch|Stone Edge'],
  ],wiki+'Molayne#Rematch','https://www.serebii.net/ultrasunultramoon/elitefour.shtml',ultraMolaynePortrait],
 ['kagetora','sun moon ultra-sun ultra-moon',1,'thrifty-megamart','Thrifty Megamart, Royal Avenue (leftmost cashier)',
  'Kagetora','Eevee User','Eevee User Challenge','After becoming Champion, defeat the eight other Eevee users. Kagetora awards Eevium Z.',5016,[
   ['Eevee',57,'Adaptability',null,'Baton Pass|Double-Edge|Last Resort|Trump Card'],
  ],wiki+'Eevee_users#Eevee_User_Kagetora',wiki+'Thrifty_Megamart#Trainers',
  'https://archives.bulbagarden.net/media/upload/thumb/f/f5/VSVeteran_M_SM.png/150px-VSVeteran_M_SM.png'],
 ['morimoto','sun moon',1,'heahea-city','Heahea City, Game Freak office (2F)','Morimoto','GAME FREAK','Postgame Battle',
  'Available once per day after becoming Champion. Win the first battle to receive the Oval Charm.',5952,[
   ['Kangaskhan',62,'Scrappy',null,'Fake Out|Dizzy Punch|Sucker Punch|Earthquake'],
   ['Jolteon',62,'Volt Absorb',null,'Quick Attack|Thunder|Baby-Doll Eyes|Thunder Wave'],
   ['Flareon',62,'Flash Fire',null,'Quick Attack|Flare Blitz|Baby-Doll Eyes|Will-O-Wisp'],
   ['Vaporeon',62,'Water Absorb',null,'Quick Attack|Hydro Pump|Baby-Doll Eyes|Toxic'],
   ['Machamp',62,'No Guard',null,'Dynamic Punch|Stone Edge|Poison Jab|Dual Chop'],
   ['Dragonite',62,'Multiscale',null,'Hurricane|Draco Meteor|Thunder|Blizzard'],
  ],wiki+'Heahea_City#Game_Freak',null,null],
];
const ghetsisBattles=[
 ['ultra-sun','Sun','Zekrom','Teravolt','Bolt Strike'],
 ['ultra-moon','Moon','Reshiram','Turboblaze','Blue Flare'],
].map(([game,article,legendary,ability,move])=>[
 'ghetsis',game,1,'team-rockets-castle','Team Rocket’s Castle, bedroom','Ghetsis','Team Plasma Boss','Episode RR',
 'After defeating Cyrus and Lysandre, Ghetsis blocks the warp panel to the Trophy Room.',19040,[
  ['Cofagrigus',66,'Mummy',null,'Will-O-Wisp|Shadow Ball|Power Split|Dark Pulse'],
  ['Bouffalant',66,'Reckless',null,'Head Charge|Poison Jab|Earthquake|Megahorn'],
  ['Bisharp',66,'Defiant',null,'Iron Head|Night Slash|Stone Edge|X-Scissor'],
  ['Hydreigon',66,'Levitate',null,'Dragon Pulse|Hyper Voice|Dark Pulse|Surf'],
  [legendary,68,ability,null,move+'|Hyper Voice|Dragon Claw|Zen Headbutt'],
 ],wiki+'Ghetsis#Pokémon_Ultra_'+article,wiki+'Team_Rocket%27s_Castle#Trainers',ghetsisPortrait,
]);
const kartenvoyBattles=['First Battle','Second Battle'].map((kind,index)=>[
 'ultra-forest-kartenvoy','ultra-sun',index+1,'ultra-forest','Ultra Forest','Ultra Forest Kartenvoy',null,kind,
 'On the forest path after entering a white warp hole that leads to Ultra Forest.',2304,[
  ['Kartana',48,'Beast Boost',null,'Night Slash|Swords Dance|Leaf Blade|X-Scissor'],
 ],wiki+'Ultra_Forest#Trainers','https://www.serebii.net/pokearth/alola/ultraforest.shtml#trainers',null,
]);
const battleRoyalDome='https://bulbapedia.bulbagarden.net/wiki/Battle_Royal_Dome';
const kukuiPage='https://bulbapedia.bulbagarden.net/wiki/Professor_Kukui';
const alolaTitleDefense='https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_League_(Alola)/Title_Defense';
const royalIntroBattles=publishedTrainerBattles([
 ['sun moon',19,'Pokémon_Sun_and_Moon'],['ultra-sun ultra-moon',20,'Pokémon_Ultra_Sun_and_Ultra_Moon'],
].map(([games,level,section])=>[
 'kukui',games,1,'battle-royal-dome','Battle Royal Dome','The Royal','Pro Wrestler','Introductory Battle Royal',
 'Approach the reception counter on the first story visit. The player sends out their lead Pokémon without healing and faces The Royal, Hau, and Gladion.',
 null,[['Rockruff',level,'Vital Spirit',null,'Rock Throw|Bite|Protect']],
 battleRoyalDome+'#'+section,'https://www.pokewiki.de/Dome_Royale#Trainer',maskedRoyalPortrait,
])).map(battle=>({...battle,alternateLocations:['Royal Avenue']}));
const schoolSource=wiki+'Trainers%27_School_(Alola)#Trainers';
const schoolMoves='https://www.serebii.net/pokearth/alola/route1.shtml#trainers';
const schoolCondition='Defeat the four other Trainers at the school, then speak to Emily upstairs.';
const emilyBattles=publishedTrainerBattles([
 ['teacher-emily','sun moon',1,'alola-route-1','Trainers’ School, 2F','Emily','Teacher','Trainers’ School Battle',schoolCondition,432,[
  ['Magnemite',8,null,null,'Tackle|Thunder Shock'],['Meowth (Alolan)',9,null,null,'Scratch|Bite'],
 ],schoolSource,schoolMoves,null],
 ...[
  ['Rowlet','Litten','Blaze','Scratch|Ember'],['Litten','Popplio','Torrent','Pound|Water Gun'],['Popplio','Rowlet','Overgrow','Tackle|Leafage'],
 ].map(([starter,species,ability,moves])=>[
  'teacher-emily','ultra-sun ultra-moon',1,'alola-route-1','Trainers’ School, 2F','Emily','Teacher','Trainers’ School Battle',schoolCondition,480,
  [[species,10,ability,null,moves]],schoolSource,schoolMoves,null,starter,
 ]),
]).map((battle,index)=>({
 ...battle,alternateLocations:['Alola Route 1','Trainers’ School'],
 battleAliases:[
  'reference:'+['00c1becfbfc0a2af','12fda812cd0a6b29','e469988c7623996c','caf88f5c9d34e7e8'][index],
  ...battle.games.map(game=>'modern:'+game+':'+[15,485,486,487][index]),
 ],
}));
const mallowPage=wiki+'Mallow';
const minaPage=wiki+'Mina';
const alolaPokearth='https://www.serebii.net/pokearth/alola/';
const mallowSideQuest=milestone=>milestone+' Visit the second floor of the Konikoni City restaurant during the day, then follow Mallow to Lush Jungle. Winning unlocks the Reverent battle style.';
const minaPostgameTeam=withFairium=>[
 ['Klefki',61,'Prankster',null,'Dazzling Gleam|Flash Cannon|Reflect|Light Screen'],
 ['Granbull',61,'Intimidate',null,'Crunch|Play Rough|Earthquake|Stone Edge'],
 ['Shiinotic',61,'Effect Spore',null,'Spore|Moonblast|Dream Eater|Giga Drain'],
 ['Wigglytuff',61,'Competitive',null,'Dazzling Gleam|Hyper Voice|Flamethrower|Ice Beam'],
 ['Ribombee',61,'Shield Dust',withFairium?'Fairium Z':null,'Pollen Puff|Dazzling Gleam|Psychic|Energy Ball'],
];
const captainProfiles=[
 ['mallow','moon',1,'lush-jungle','Lush Jungle','Mallow','Captain','Captain Battle',
  mallowSideQuest('Defeat Kahuna Olivia.'),3240,[
   ['Phantump',26,'Natural Cure',null,'Leech Seed|Feint Attack|Confuse Ray|Astonish'],
   ['Shiinotic',26,'Effect Spore',null,'Ingrain|Mega Drain|Sleep Powder|Astonish'],
   ['Steenee',27,'Leaf Guard',null,'Teeter Dance|Magical Leaf|Double Slap|Rapid Spin'],
  ],mallowPage+'#Pokémon_Moon',alolaPokearth+'lushjungle.shtml#trainerssmsouth'],
 ['mallow','ultra-sun',1,'lush-jungle','Lush Jungle','Mallow','Captain','Mina’s Trial',
  'Follow Mallow deeper into Lush Jungle during Mina’s trial. She challenges you after the Aromatherapy scene and gives you the Green Petal.',6120,[
   ['Trevenant',51,'Natural Cure',null,'Horn Leech|Shadow Claw|Leech Seed'],
   ['Shiinotic',51,'Effect Spore',null,'Moonblast|Giga Drain|Spore'],
   ['Tsareena',51,'Leaf Guard','Grassium Z','Trop Kick|Low Sweep|U-turn'],
  ],mallowPage+"#Mina's_trial",alolaPokearth+'lushjungle.shtml#trainersusumsouth'],
 ['mallow','ultra-moon',2,'lush-jungle','Lush Jungle','Mallow','Captain','Postgame Battle',
  mallowSideQuest('Become Champion.'),7200,[
   ['Trevenant',60,'Natural Cure',null,'Horn Leech|Shadow Claw|Leech Seed'],
   ['Shiinotic',60,'Effect Spore',null,'Moonblast|Giga Drain|Spore|Ingrain'],
   ['Tsareena',60,'Leaf Guard','Grassium Z','Power Whip|High Jump Kick|Zen Headbutt|U-turn'],
  ],mallowPage+'#Post-game_battle',alolaPokearth+'lushjungle.shtml#trainersusumsouth'],
 ['mina','sun moon',1,'alola-route-8','Alola Route 8, motel','Mina','Captain','Ultra Beast Mission Battle',
  'During the third Ultra Beast mission, speak to Looker and Anabel at the Route 8 motel. Mina tests your team before the UB-03 hunt.',
  7320,minaPostgameTeam(false),minaPage+'#Route_8_battle',alolaPokearth+'route8.shtml#trainerssm'],
 ['mina','sun moon',2,'poni-gauntlet','Poni Gauntlet','Mina','Captain','Gauntlet Challenge',
  'Defeat every other Trainer in Poni Gauntlet, then challenge Mina for a Bottle Cap. This battle can be fought before or after the Route 8 battle.',
  7320,minaPostgameTeam(true),minaPage+'#Poni_Gauntlet_battle',alolaPokearth+'ponigauntlet.shtml#trainerssm'],
 ['mina','ultra-sun ultra-moon',1,'seafolk-village','Seafolk Village, Mina’s house','Mina','Captain','Mina’s Trial',
  'Defeat Ultra Necrozma at Megalo Tower, then challenge Mina at home to begin her trial. Winning earns the Pink Petal.',6120,[
   ['Mawile',51,'Intimidate',null,'Iron Head|Play Rough|Sucker Punch'],
   ['Granbull',51,'Intimidate',null,'Stone Edge|Play Rough|Earthquake'],
   ['Ribombee',51,'Shield Dust','Fairium Z','Pollen Puff|Dazzling Gleam|Psychic'],
  ],minaPage+'#Pokémon_Ultra_Sun_and_Ultra_Moon',alolaPokearth+'seafolkvillage.shtml#trainersusum'],
];
const captainLegacyIds=[
 [146,'6fc58fcd4ce4be11'],[505,'f052cdb478eca8f2'],[146,'cc75318fa0a8d4cd'],
 [435,'fb714ce007134412'],[467,'cdb4776d56b6f474'],[507,'aee94631965ad03f'],
];
const captainBattles=publishedTrainerBattles(captainProfiles).map((battle,index)=>{
 const [id,reference]=captainLegacyIds[index];
 return {...battle,battleAliases:['reference:'+reference,...battle.games.map(game=>'modern:'+game+':'+id)]};
});
const kukuiCore=[
 ['Lycanroc (Midday)','Keen Eye','Stone Edge|Accelerock|Crunch|Stealth Rock'],
 ['Ninetales (Alolan)','Snow Cloak','Dazzling Gleam|Blizzard|Ice Shard|Safeguard'],
 ['Braviary','Keen Eye','Crush Claw|Brave Bird|Tailwind|Whirlwind'],
 ['Magnezone','Sturdy','Thunderbolt|Flash Cannon|Thunder Wave|Mirror Coat'],
 ['Snorlax','Thick Fat','Body Slam|Crunch|Heavy Slam|High Horsepower'],
];
const kukuiStarters=[
 ['Rowlet','Incineroar','Blaze','Firium Z','Flare Blitz|Darkest Lariat|Outrage|Cross Chop'],
 ['Litten','Primarina','Torrent','Waterium Z','Sparkling Aria|Moonblast|Aqua Jet|Hyper Voice'],
 ['Popplio','Decidueye','Overgrow','Grassium Z','Leaf Blade|Spirit Shackle|Brave Bird|Sucker Punch'],
];
const kukuiBattles=[
 {
  games:'sun moon',order:2,stage:'Champion Battle',levels:[57,56,58],reward:13920,anchor:'Champion_battle',
  portrait:'7/70/VSKukui.png',condition:'Defeat the Elite Four for the first time and approach the Champion’s seat.',
  archiveIds:[129,413,414],references:['5a9938966389a517','5b77e3f5c210bcb5','1f992c474eb9d2a0'],
 },
 {
  games:'sun moon',order:3,stage:'Title Defense',levels:[65,65,65],reward:15600,anchor:'Title_Defense_battle',
  portrait:'7/76/VSKukui_2.png',condition:'After the first title defense against Hau, Kukui can appear as a challenger. Faba takes his place on the first day of the month.',
  archiveIds:[477,478,479],references:['4cd1244d4637ddb7','b74ad546c640507e','016ed9bae8628317'],
 },
 {
  games:'ultra-sun ultra-moon',order:2,stage:'Title Defense',levels:[69,68,68],reward:16320,anchor:'Title_Defense_battle_2',
  portrait:'2/2f/VSKukui_2_USUM.png',condition:'After the first title defense against Hau, Kukui can appear as a challenger. Lusamine takes his place on the first day of the month.',
  archiveIds:[477,478,479],references:['0e182e677223a408','4ccb3b32ad14be45','f4455329dcee286a'],
 },
].flatMap(({games,order,stage,levels,reward,anchor,portrait,condition,archiveIds,references})=>{
 const [leadLevel,partyLevel,starterLevel]=levels;
 const core=kukuiCore.map(([name,ability,moves],i)=>[name,i===0?leadLevel:partyLevel,ability,null,moves]);
 const editionPath=games.startsWith('ultra')?'ultrasunultramoon':'sunmoon';
 const source='https://www.serebii.net/'+editionPath+'/elitefour.shtml';
 const sprite='https://archives.bulbagarden.net/media/upload/thumb/'+portrait+'/150px-'+portrait.split('/').at(-1);
 return publishedTrainerBattles(kukuiStarters.map(([starter,name,ability,item,moves])=>[
  'kukui',games,order,'alola-pokemon-league','Pokémon League, Mount Lanakila','Kukui','Pokémon Professor',stage,
  condition,reward,[...core,[name,starterLevel,ability,item,moves]],kukuiPage+'#'+anchor,
  [source,alolaTitleDefense],sprite,starter,
 ])).map((battle,i)=>({...battle,battleAliases:[...battle.games.map(game=>'modern:'+game+':'+archiveIds[i]),'reference:'+references[i]]}));
});

const ryukiPage='https://bulbapedia.bulbagarden.net/wiki/Ryuki';
const ryukiGym='https://bulbapedia.bulbagarden.net/wiki/Kantonian_Gym#Trainers';
const ryukiGymGuide='https://www.serebii.net/pokearth/alola/maliecity.shtml#trainersusumgym';
const ryukiGymAccess='Clear the Kantonian Gym once, then speak to Ryuki when he appears on a later visit. The first win against him earns a Dragon Scale.';
const ryukiLeagueAccess='After becoming Champion, clear the Elite Four again. Ryuki can appear as a title challenger.';
const ryukiFullTeam=level=>[
 ['Garchomp',level,'Sand Veil',null,'Dragon Claw|Crunch|Earthquake|Poison Jab'],
 ['Drampa',level,'Berserk',null,'Dragon Pulse|Hyper Voice|Blizzard|Thunder'],
 ['Turtonator',level,'Shell Armor',null,'Overheat|Dragon Pulse|Fire Blast|Focus Blast'],
 ['Dragonite',level,'Inner Focus',null,'Hurricane|Dragon Rush|Fire Punch|Thunder Punch'],
 ['Kommo-o',level,'Bulletproof',null,'Clanging Scales|Focus Blast|Flash Cannon|Flamethrower'],
];
const ryukiProfiles=[
 ['ultra-sun ultra-moon',1,'kantonian-gym','Kantonian Gym, Malie City','Special Battle (Before becoming Champion)',
  ryukiGymAccess,3480,[
   ['Turtonator',29,'Shell Armor',null,'Flamethrower|Dragon Tail|Iron Defense'],
   ['Drampa',29,'Berserk',null,'Glare|Echoed Voice|Dragon Breath'],
   ['Gabite',29,'Sand Veil',null,'Dual Chop|Take Down|Sand Tomb'],
  ],ryukiPage+'#Kantonian_Gym',[ryukiGym,ryukiGymGuide],630,null],
 ['ultra-sun ultra-moon',2,'kantonian-gym','Kantonian Gym, Malie City','Special Battle (After becoming Champion)',
  ryukiGymAccess,6960,ryukiFullTeam(58),ryukiPage+'#Kantonian_Gym',[ryukiGym,ryukiGymGuide],583,null],
 ['sun moon',3,'alola-pokemon-league','Pokémon League, Mount Lanakila','Title Defense',
  ryukiLeagueAccess,7320,ryukiFullTeam(61),ryukiPage+'#Title_Defense_battle',['https://www.serebii.net/sunmoon/elitefour.shtml'],409,'43230a546c5030a0'],
 ['ultra-sun ultra-moon',3,'alola-pokemon-league','Pokémon League, Mount Lanakila','Title Defense',
  ryukiLeagueAccess,8040,ryukiFullTeam(67),ryukiPage+'#Title_Defense_battle',['https://www.serebii.net/ultrasunultramoon/elitefour.shtml'],409,'6fc8019a92e24228'],
];
const ryukiBattles=ryukiProfiles.flatMap(([games,order,location,area,kind,condition,reward,party,source,extraSources,id,reference])=>
 publishedTrainerBattles([['ryuki',games,order,location,area,'Ryuki','Pokémon Trainer',kind,condition,reward,party,source,extraSources]])
  .map(battle=>({...battle,battleAliases:[...battle.games.map(game=>'modern:'+game+':'+id),...(reference?['reference:'+reference]:[])]})));

const alolaVenueAliases={
 'ultra-deep-sea':['Ultra Space'],'royal-avenue':['thrifty-megamart'],'thrifty-megamart':['royal-avenue'],
 'kantonian-gym':['malie-city'],
};
export const sourcedAlolaBattles=[
 ...publishedTrainerBattles([...fabaBattles,...storyBattles,...ghetsisBattles,...kartenvoyBattles]),
 ...royalIntroBattles,...emilyBattles,...captainBattles,...kukuiBattles,...ryukiBattles,...publishedTrainerBattles(venueBattles),
].map(battle=>Object.hasOwn(alolaVenueAliases,battle.location)?{...battle,alternateLocations:alolaVenueAliases[battle.location]}:battle);
