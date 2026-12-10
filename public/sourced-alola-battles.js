import {publishedTrainerBattles} from './published-trainer-battles.js';

const faba='https://bulbapedia.bulbagarden.net/wiki/Faba';
const aether='https://bulbapedia.bulbagarden.net/wiki/Aether_Paradise#Trainers';
const portrait='https://archives.bulbagarden.net/media/upload/thumb/0/06/VSFaba.png/150px-VSFaba.png';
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

export const sourcedAlolaBattles=publishedTrainerBattles([...fabaBattles,...storyBattles]);
