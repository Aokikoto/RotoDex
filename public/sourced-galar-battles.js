import {publishedTrainerBattles} from './published-trainer-battles.js';

// Edition, stage, teams and moves from the published character battle tables.
const storyBattles=[
 ["sordward","sword",1,"slumbering-weald","Slumbering Weald","Sordward","Pokémon Trainer","First Battle","After becoming Champion.",8800,[
  ["Sirfetch'd",60,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Swords Dance"],
  ["Golisopod",60,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch"],
  ["Doublade",60,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Swords Dance"],
  ["Bisharp",60,"Defiant",null,"Iron Head|Night Slash|Swords Dance|Stone Edge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sordward#First_battleSw",null,null,null],
 ["sordward","sword shield",2,"wedgehurst","Wedgehurst, Pokémon Research Lab","Sordward","Pokémon Trainer","Multi Battle with Hop","Hop partners with the player against both brothers.",24800,[
  ["Golisopod",62,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch","Sordward"],
  ["Doublade",62,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Shadow Claw","Sordward"],
  ["Bisharp",62,"Defiant",null,"Iron Head|Night Slash|Stone Edge|Swords Dance","Sordward"],
  ["Bronzong",62,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis","Shielbert"],
  ["Falinks",60,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn","Shielbert"],
  ["Klinklang",60,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge","Shielbert"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sordward#Second_battle_(Multi_Battle_with_Hop)",null,null,null],
 ["sordward","sword",3,"energy-plant","Hammerlocke Stadium, Energy Plant","Sordward","Pokémon Trainer","Final Battle","After defending Galar’s stadiums against rampaging Dynamax Pokémon.",8800,[
  ["Sirfetch'd",64,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Swords Dance"],
  ["Golisopod",64,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch"],
  ["Doublade",64,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Swords Dance"],
  ["Bisharp",64,"Defiant",null,"Iron Head|Night Slash|Swords Dance|Stone Edge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Sordward#Third_battleSw",null,null,null],
 ["shielbert","shield",1,"slumbering-weald","Slumbering Weald","Shielbert","Pokémon Trainer","First Battle","After becoming Champion.",12000,[
  ["Sirfetch'd",60,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Iron Defense"],
  ["Bronzong",60,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis"],
  ["Falinks",60,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn"],
  ["Klinklang",60,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Shielbert#First_battleSh",null,null,null],
 ["shielbert","sword shield",2,"wedgehurst","Wedgehurst, Pokémon Research Lab","Shielbert","Pokémon Trainer","Multi Battle with Hop","Hop partners with the player against both brothers.",24800,[
  ["Golisopod",62,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch","Sordward"],
  ["Doublade",62,"No Guard",null,"Sacred Sword|Iron Head|Night Slash|Shadow Claw","Sordward"],
  ["Bisharp",62,"Defiant",null,"Iron Head|Night Slash|Stone Edge|Swords Dance","Sordward"],
  ["Bronzong",62,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis","Shielbert"],
  ["Falinks",60,"Battle Armor",null,"No Retreat|First Impression|Close Combat|Megahorn","Shielbert"],
  ["Klinklang",60,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge","Shielbert"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Shielbert#Second_battle_(Multi_Battle_with_Hop)",null,null,null],
 ["shielbert","shield",3,"energy-plant","Hammerlocke Stadium, Energy Plant","Shielbert","Pokémon Trainer","Final Battle","After defending Galar’s stadiums against rampaging Dynamax Pokémon.",12800,[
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
];

export const sourcedGalarBattles=publishedTrainerBattles(storyBattles);
