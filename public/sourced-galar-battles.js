import {publishedTrainerBattles} from './published-trainer-battles.js';

const brothersFirst='After becoming Champion, meet Hop at the Slumbering Weald altar to put back the Rusted Sword and Rusted Shield.';
const brothersLab='After stopping the Dynamax Pokémon at Turffield, Hulbury and Motostoke Stadiums, answer Sonia’s call and return to her lab. Hop partners with you against both brothers.';
const brothersFinal='After defending the stadiums against the rampaging Dynamax Pokémon, take the Energy Plant lift in Hammerlocke Stadium. The brother you battle is the one you fought in the Slumbering Weald.';

// Edition, stage, teams and moves from the published character battle tables.
const storyBattles=[
 ["sordward","sword",1,"slumbering-weald","Slumbering Weald","Sordward","Pokémon Trainer","First Battle",brothersFirst,8800,[
  ["Sirfetch'd",60,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Swords Dance"],
  ["Golisopod",60,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch"],
  ["Doublade",60,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Swords Dance"],
  ["Bisharp",60,"Defiant",null,"Iron Head|Night Slash|Swords Dance|Stone Edge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sordward#First_battleSw",null,null,null],
 ["sordward","sword shield",2,"wedgehurst","Wedgehurst, Pokémon Research Lab","Sordward","Pokémon Trainer","Multi Battle with Hop",brothersLab,24800,[
  ["Golisopod",62,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch","Sordward"],
  ["Doublade",62,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Shadow Claw","Sordward"],
  ["Bisharp",62,"Defiant",null,"Iron Head|Night Slash|Stone Edge|Swords Dance","Sordward"],
  ["Bronzong",62,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis","Shielbert"],
  ["Falinks",60,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn","Shielbert"],
  ["Klinklang",60,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge","Shielbert"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sordward#Second_battle_(Multi_Battle_with_Hop)",null,null,null],
 ["sordward","sword",3,"energy-plant","Hammerlocke Stadium, Energy Plant","Sordward","Pokémon Trainer","Final Battle",brothersFinal,8800,[
  ["Sirfetch'd",64,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Swords Dance"],
  ["Golisopod",64,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch"],
  ["Doublade",64,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Swords Dance"],
  ["Bisharp",64,"Defiant",null,"Iron Head|Night Slash|Swords Dance|Stone Edge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sordward#Third_battleSw",null,null,null],
 ["shielbert","shield",1,"slumbering-weald","Slumbering Weald","Shielbert","Pokémon Trainer","First Battle",brothersFirst,12000,[
  ["Sirfetch'd",60,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Iron Defense"],
  ["Bronzong",60,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis"],
  ["Falinks",60,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn"],
  ["Klinklang",60,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Shielbert#First_battleSh",null,null,null],
 ["shielbert","sword shield",2,"wedgehurst","Wedgehurst, Pokémon Research Lab","Shielbert","Pokémon Trainer","Multi Battle with Hop",brothersLab,24800,[
  ["Golisopod",62,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch","Sordward"],
  ["Doublade",62,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Shadow Claw","Sordward"],
  ["Bisharp",62,"Defiant",null,"Iron Head|Night Slash|Stone Edge|Swords Dance","Sordward"],
  ["Bronzong",62,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis","Shielbert"],
  ["Falinks",60,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn","Shielbert"],
  ["Klinklang",60,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge","Shielbert"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Shielbert#Second_battle_(Multi_Battle_with_Hop)",null,null,null],
 ["shielbert","shield",3,"energy-plant","Hammerlocke Stadium, Energy Plant","Shielbert","Pokémon Trainer","Final Battle",brothersFinal,12800,[
  ["Sirfetch'd",64,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Iron Defense"],
  ["Bronzong",64,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis"],
  ["Falinks",64,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn"],
  ["Klinklang",64,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Shielbert#Third_battleSh",null,null,null],
 ["leon","sword shield",1,"wyndon-stadium","Wyndon Stadium","Leon","Champion","Championship Battle","Leon Gigantamaxes Charizard.",15600,[
  ["Aegislash",62,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Flash Cannon"],
  ["Dragapult",62,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Dragon Breath"],
  ["Haxorus",63,"Mold Breaker",null,"Poison Jab|Iron Tail|Outrage|Earthquake"],
  ["Seismitoad",64,"Water Absorb",null,"Toxic|Drain Punch|Liquidation|Earthquake"],
  ["Cinderace",64,"Blaze",null,"Pyro Ball|Feint|Acrobatics|Quick Attack"],
  ["Charizard",65,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Championship_Match",null,null,"Grookey"],
 ["leon","sword shield",1,"wyndon-stadium","Wyndon Stadium","Leon","Champion","Championship Battle","Leon Gigantamaxes Charizard.",15600,[
  ["Aegislash",62,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Flash Cannon"],
  ["Dragapult",62,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Dragon Breath"],
  ["Haxorus",63,"Mold Breaker",null,"Poison Jab|Iron Tail|Outrage|Earthquake"],
  ["Mr. Rime",64,"Tangled Feet",null,"Teeter Dance|Psychic|Freeze-Dry|Thunderbolt"],
  ["Inteleon",64,"Torrent",null,"Snipe Shot|Dark Pulse|Mud Shot|Tearful Look"],
  ["Charizard",65,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Championship_Match",null,null,"Scorbunny"],
 ["leon","sword shield",1,"wyndon-stadium","Wyndon Stadium","Leon","Champion","Championship Battle","Leon Gigantamaxes Charizard.",15600,[
  ["Aegislash",62,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Flash Cannon"],
  ["Dragapult",62,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Dragon Breath"],
  ["Haxorus",63,"Mold Breaker",null,"Poison Jab|Iron Tail|Outrage|Earthquake"],
  ["Rhyperior",64,"Solid Rock",null,"Earthquake|Stone Edge|Megahorn|Heat Crash"],
  ["Rillaboom",64,"Overgrow",null,"Drum Beating|Knock Off|High Horsepower|Endeavor"],
  ["Charizard",65,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Championship_Match",null,null,"Sobble"],
 ["leon","sword shield",2,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Champion Cup Rematch","After receiving Leon’s rare League Card at the Battle Tower.",16800,[
  ["Aegislash",70,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",68,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Seismitoad",69,"Water Absorb",null,"Toxic|Drain Punch|Liquidation|Earthquake"],
  ["Cinderace",70,"Blaze",null,"Pyro Ball|Feint|Acrobatics|Quick Attack"],
  ["Charizard",70,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Champion_tournaments",null,null,"Grookey"],
 ["leon","sword shield",3,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Champion Cup Rematch","After completing the Galarian Star Tournament.",19200,[
  ["Aegislash",80,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",78,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Seismitoad",79,"Water Absorb",null,"Toxic|Drain Punch|Liquidation|Earthquake"],
  ["Cinderace",80,"Blaze",null,"Pyro Ball|Feint|Acrobatics|Quick Attack"],
  ["Charizard",80,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Champion_tournaments",null,null,"Grookey"],
 ["leon","sword shield",2,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Champion Cup Rematch","After receiving Leon’s rare League Card at the Battle Tower.",16800,[
  ["Aegislash",70,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",68,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Mr. Rime",69,"Tangled Feet",null,"Teeter Dance|Psychic|Freeze-Dry|Thunderbolt"],
  ["Inteleon",70,"Torrent",null,"Snipe Shot|Dark Pulse|Mud Shot|Tearful Look"],
  ["Charizard",70,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Champion_tournaments",null,null,"Scorbunny"],
 ["leon","sword shield",3,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Champion Cup Rematch","After completing the Galarian Star Tournament.",19200,[
  ["Aegislash",80,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",78,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Mr. Rime",79,"Tangled Feet",null,"Teeter Dance|Psychic|Freeze-Dry|Thunderbolt"],
  ["Inteleon",80,"Torrent",null,"Snipe Shot|Dark Pulse|Mud Shot|Tearful Look"],
  ["Charizard",80,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Champion_tournaments",null,null,"Scorbunny"],
 ["leon","sword shield",2,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Champion Cup Rematch","After receiving Leon’s rare League Card at the Battle Tower.",16800,[
  ["Aegislash",70,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",68,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Rhyperior",69,"Solid Rock",null,"Earthquake|Stone Edge|Megahorn|Heat Crash"],
  ["Rillaboom",70,"Overgrow",null,"Drum Beating|Knock Off|High Horsepower|Endeavor"],
  ["Charizard",70,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Champion_tournaments",null,null,"Sobble"],
 ["leon","sword shield",3,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Champion Cup Rematch","After completing the Galarian Star Tournament.",19200,[
  ["Aegislash",80,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",78,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Rhyperior",79,"Solid Rock",null,"Earthquake|Stone Edge|Megahorn|Heat Crash"],
  ["Rillaboom",80,"Overgrow",null,"Drum Beating|Knock Off|High Horsepower|Endeavor"],
  ["Charizard",80,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Leon#Champion_tournaments",null,null,"Sobble"],
 ['morimoto','sword shield',1,'circhester','Circhester, Hotel Ionia (West), 2F, Room 2','Morimoto','GAME FREAK’s','Daily Double Battle',
  'Once per day after becoming Champion. Morimoto Dynamaxes Snorlax at the first opportunity. The first win awards the Oval Charm.',13000,[
   ['Cursola',65,'Perish Body',null,'Disable|Strength Sap|Shadow Ball|Mirror Coat'],
   ['Grapploct',65,'Limber',null,'Octolock|Detect|Dig|Body Slam'],
   ['Stonjourner',65,'Power Spot',null,'Stealth Rock|Stone Edge|Heavy Slam|Rest'],
   ['Dragapult',65,'Clear Body',null,'Dragon Darts|Thunder Wave|Shadow Ball|Protect'],
   ['Coalossal',65,'Flash Fire',null,'Tar Shot|Body Press|Flare Blitz|Stone Edge'],
   ['Snorlax',65,'Immunity',null,'High Horsepower|Superpower|Giga Impact|Gunk Shot'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Shigeki_Morimoto#Pokémon_Sword_and_Shield','https://www.serebii.net/pokearth/galar/circhester.shtml'],
 ['dwight','sword shield',1,'motostoke','Motostoke, Battle Café','Dwight','Café Master','Daily Battle',
  'Before earning the Water Badge. One win per day at this café.',800,[
   ['Combee',10,'Honey Gather',null,'Sweet Scent|Gust|Struggle Bug|Bug Bite'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Battle_Café#Prior_to_earning_the_Water_Badge','https://www.serebii.net/pokearth/galar/motostoke.shtml'],
 ['dwight','sword shield',2,'motostoke','Motostoke, Battle Café','Dwight','Café Master','Daily Double Battle (Water Badge)',
  'After earning the Water Badge. One win per day at this café.',1920,[
   ['Swirlix',24,'Sweet Veil',null,'Cotton Spore|Fairy Wind|Round|Play Nice'],
   ['Milcery',24,'Sweet Veil',null,'Attract|Sweet Kiss|Sweet Scent|Draining Kiss'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Battle_Café#After_earning_the_Water_Badge','https://www.serebii.net/pokearth/galar/motostoke.shtml'],
 ['bernard','sword shield',1,'hammerlocke','Hammerlocke, Battle Café','Bernard','Café Master','Daily Double Battle',
  'One win per day at this café.',4440,[
   ['Slurpuff',37,'Sweet Veil',null,'Play Rough|Round|Helping Hand|Energy Ball'],
   ['Alcremie',37,'Sweet Veil',null,'Dazzling Gleam|Round|Attract|Magical Leaf'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Battle_Café#Hammerlocke','https://www.serebii.net/pokearth/galar/hammerlocke.shtml'],
 ['richard','sword shield',1,'wyndon','Wyndon, Battle Café','Richard','Café Master','Daily Double Battle',
  'One win per day at this café.',7520,[
   ['Slurpuff',47,'Sweet Veil',null,'Dazzling Gleam|Flamethrower|Helping Hand|Thunderbolt'],
   ['Alcremie',47,'Sweet Veil',null,'Dazzling Gleam|Recover|Psychic|Magical Leaf'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Battle_Café#Wyndon','https://www.serebii.net/pokearth/galar/wyndon.shtml'],
];

export const sourcedGalarBattles=publishedTrainerBattles(storyBattles).map(battle=>battle.role==='Café Master'?
 {...battle,trainerKey:'cafe-master-'+battle.trainerKey,alternateTrainers:[battle.trainerKey]}:battle);
