import {publishedTrainerBattles} from './published-trainer-battles.js';

// English Gym tables establish venue, roster, and reward. Japanese and German battle
// tables document localized identity and move lists. Pokéarth cross-checks remake moves.
const gymSources={
 "violet-city":["Violet_Gym","%E3%82%AD%E3%82%AD%E3%83%A7%E3%82%A6%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Viola_City","violetcity.shtml"],
 "azalea-town":["Azalea_Gym","%E3%83%92%E3%83%AF%E3%83%80%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Azalea_City","azaleatown.shtml"],
 "goldenrod-city":["Goldenrod_Gym","%E3%82%B3%E3%82%AC%E3%83%8D%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Dukatia_City","goldenrodcity.shtml"],
 "ecruteak-city":["Ecruteak_Gym","%E3%82%A8%E3%83%B3%E3%82%B8%E3%83%A5%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Teak_City","ecruteakcity.shtml"],
 "cianwood-city":["Cianwood_Gym","%E3%82%BF%E3%83%B3%E3%83%90%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Anemonia_City","cianwoodcity.shtml"],
 "olivine-city":["Olivine_Gym","%E3%82%A2%E3%82%B5%E3%82%AE%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Oliviana_City","olivinecity.shtml"],
 "mahogany-town":["Mahogany_Gym","%E3%83%81%E3%83%A7%E3%82%A6%E3%82%B8%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Mahagonia_City","mahoganytown.shtml"],
 "blackthorn-city":["Blackthorn_Gym","%E3%83%95%E3%82%B9%E3%83%99%E3%82%B8%E3%83%A0","Pok%C3%A9mon-Arena_von_Ebenholz_City","blackthorncity.shtml"],
};

const parties=[
 ["gold silver crystal",[
  ["bird-keeper-abe","Abe","Bird Keeper","violet-city","Violet Gym",null,216,[["Spearow",9,null,null,"Peck|Growl|Leer"]]],
  ["bird-keeper-rod","Rod","Bird Keeper","violet-city","Violet Gym",null,168,[["Pidgey",7,null,null,"Tackle|Sand Attack"],["Pidgey",7,null,null,"Tackle|Sand Attack"]]],
  ["falkner","Falkner","Gym Leader","violet-city","Violet Gym",null,900,[["Pidgey",7,null,null,"Tackle|Mud-Slap"],["Pidgeotto",9,null,null,"Tackle|Mud-Slap|Gust"]]],
  ["twins-amy-may","Amy & May","Twins","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",200,[["Ledyba",10,null,null,"Tackle|Supersonic"],["Spinarak",10,null,null,"Poison Sting|String Shot|Scary Face"]]],
  ["bug-catcher-al","Al","Bug Catcher","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",192,[["Caterpie",12,null,null,"Tackle|String Shot"],["Weedle",12,null,null,"Poison Sting|String Shot"]]],
  ["bug-catcher-benny","Benny","Bug Catcher","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",192,[["Weedle",7,null,null,"Poison Sting|String Shot"],["Kakuna",9,null,null,"Harden"],["Beedrill",12,null,null,"Fury Attack"]]],
  ["bug-catcher-josh","Josh","Bug Catcher","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",208,[["Paras",13,null,null,"Scratch|Stun Spore|Poison Powder"]]],
  ["bugsy","Bugsy","Gym Leader","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",1600,[["Metapod",14,null,null,"Tackle|String Shot|Harden"],["Kakuna",14,null,null,"Poison Sting|String Shot|Harden"],["Scyther",16,null,null,"Fury Cutter|Quick Attack|Leer"]]],
  ["beauty-victoria","Victoria","Beauty","goldenrod-city","Goldenrod Gym",null,1496,[["Sentret",9,null,null,"Tackle|Defense Curl"],["Sentret",13,null,null,"Tackle|Defense Curl|Quick Attack"],["Sentret",17,null,null,"Tackle|Defense Curl|Quick Attack|Fury Swipes"]]],
  ["beauty-samantha","Samantha","Beauty","goldenrod-city","Goldenrod Gym",null,1408,[["Meowth",16,null,null,"Scratch|Growl|Bite|Pay Day"],["Meowth",16,null,null,"Scratch|Growl|Bite|Slash"]]],
  ["lass-carrie","Carrie","Lass","goldenrod-city","Goldenrod Gym",null,432,[["Snubbull",18,null,null,"Scary Face|Charm|Bite|Lick"]]],
  ["lass-bridget","Bridget","Lass","goldenrod-city","Goldenrod Gym",null,360,[["Jigglypuff",15,null,null,"Sing|Defense Curl|Pound|Disable"],["Jigglypuff",15,null,null,"Sing|Defense Curl|Pound|Disable"],["Jigglypuff",15,null,null,"Sing|Defense Curl|Pound|Disable"]]],
  ["whitney","Whitney","Gym Leader","goldenrod-city","Goldenrod Gym",null,2000,[["Clefairy",18,null,null,"Encore|DoubleSlap|Mimic|Metronome"],["Miltank",20,null,null,"Stomp|Attract|Milk Drink|Rollout"]]],
  ["sage-ping","Ping","Sage","ecruteak-city","Ecruteak Gym",null,512,[["Gastly",16,null,null,"Lick|Spite|Mean Look|Curse"],["Gastly",16,null,null,"Lick|Spite|Mean Look|Curse"],["Gastly",16,null,null,"Lick|Spite|Mean Look|Curse"],["Gastly",16,null,null,"Lick|Spite|Mean Look|Curse"],["Gastly",16,null,null,"Lick|Spite|Mean Look|Curse"]]],
  ["medium-grace","Grace","Medium","ecruteak-city","Ecruteak Gym",null,800,[["Haunter",20,null,null,"Spite|Curse|Lick|Mean Look"],["Haunter",20,null,null,"Spite|Curse|Lick|Mean Look"]]],
  ["sage-jeffrey","Jeffrey","Sage","ecruteak-city","Ecruteak Gym",null,704,[["Haunter",22,null,null,"Spite|Mean Look|Curse|Night Shade"]]],
  ["medium-martha","Martha","Medium","ecruteak-city","Ecruteak Gym",null,800,[["Gastly",18,null,null,"Lick|Spite|Mean Look|Curse"],["Haunter",20,null,null,"Lick|Spite|Mean Look|Curse"],["Gastly",20,null,null,"Lick|Spite|Mean Look|Curse"]]],
  ["morty","Morty","Gym Leader","ecruteak-city","Ecruteak Gym",null,2300,[["Gastly",21,null,null,"Lick|Spite|Mean Look|Curse"],["Haunter",21,null,null,"Hypnosis|Curse|Mimic|Night Shade"],["Gengar",25,null,null,"Shadow Ball|Mean Look|Hypnosis|Dream Eater"],["Haunter",23,null,null,"Spite|Mean Look|Mimic|Night Shade"]]],
  ["black-belt-yoshi","Yoshi","Black Belt","cianwood-city","Cianwood Gym",null,648,[["Hitmonlee",27,null,null,"Double Kick|Meditate|Jump Kick|Focus Energy"]]],
  ["black-belt-lao","Lao","Black Belt","cianwood-city","Cianwood Gym",null,648,[["Hitmonchan",27,null,null,"Comet Punch|ThunderPunch|Ice Punch|Fire Punch"]]],
  ["black-belt-nob","Nob","Black Belt","cianwood-city","Cianwood Gym",null,600,[["Machop",25,null,null,"Leer|Focus Energy|Karate Chop|Seismic Toss"],["Machoke",25,null,null,"Leer|Karate Chop|Seismic Toss|Rock Slide"]]],
  ["black-belt-lung","Lung","Black Belt","cianwood-city","Cianwood Gym","Use Strength to clear the boulder puzzle.",600,[["Mankey",23,null,null,"Leer|Karate Chop|Fury Swipes"],["Mankey",23,null,null,"Leer|Karate Chop|Fury Swipes"],["Primeape",25,null,null,"Rage|Karate Chop|Fury Swipes"]]],
  ["chuck","Chuck","Gym Leader","cianwood-city","Cianwood Gym","Use Strength to clear the boulder puzzle.",3000,[["Primeape",27,null,null,"Leer|Rage|Karate Chop|Fury Swipes"],["Poliwrath",30,null,null,"Hypnosis|Mind Reader|Surf|DynamicPunch"]]],
  ["jasmine","Jasmine","Gym Leader","olivine-city","Olivine Gym","After delivering the SecretPotion to Jasmine at Olivine Lighthouse.",3500,[["Magnemite",30,null,null,"Thunderbolt|Supersonic|SonicBoom|Thunder Wave"],["Magnemite",30,null,null,"Thunderbolt|Supersonic|SonicBoom|Thunder Wave"],["Steelix",35,null,null,"Iron Tail|Rock Throw|Sunny Day|Screech"]]],
  ["skier-roxanne","Roxanne","Skier","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",2016,[["Jynx",28,null,null,"Lovely Kiss|Powder Snow|DoubleSlap|Ice Punch"]]],
  ["boarder-ronald","Ronald","Boarder","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",1728,[["Seel",24,null,null,"Headbutt|Growl|Aurora Beam|Rest"],["Dewgong",25,null,null,"Headbutt|Growl|Aurora Beam|Rest"],["Seel",24,null,null,"Headbutt|Growl|Aurora Beam|Rest"]]],
  ["skier-clarissa","Clarissa","Skier","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",2016,[["Dewgong",28,null,null,"Headbutt|Growl|Aurora Beam|Rest"]]],
  ["boarder-brad","Brad","Boarder","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",1872,[["Swinub",26,null,null,"Tackle|Powder Snow|Endure"],["Swinub",26,null,null,"Tackle|Powder Snow|Endure"]]],
  ["boarder-douglas","Douglas","Boarder","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",1728,[["Shellder",24,null,null,"Tackle|Withdraw|Supersonic|Aurora Beam"],["Cloyster",25,null,null,"Withdraw|Supersonic|Aurora Beam|Protect"],["Shellder",24,null,null,"Tackle|Withdraw|Supersonic|Aurora Beam"]]],
  ["pryce","Pryce","Gym Leader","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",3100,[["Seel",27,null,null,"Headbutt|Icy Wind|Aurora Beam|Rest"],["Dewgong",29,null,null,"Headbutt|Icy Wind|Aurora Beam|Rest"],["Piloswine",31,null,null,"Icy Wind|Fury Attack|Mist|Blizzard"]]],
  ["cooltrainer-paul","Paul","Cooltrainer","blackthorn-city","Blackthorn Gym, 1F","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",1632,[["Dratini",34,null,null,"Thunder Wave|Twister|Dragon Rage|Slam"],["Dratini",34,null,null,"Thunder Wave|Twister|Dragon Rage|Slam"],["Dratini",34,null,null,"Thunder Wave|Twister|Dragon Rage|Slam"]]],
  ["cooltrainer-fran","Fran","Cooltrainer","blackthorn-city","Blackthorn Gym, 2F","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",1776,[["Seadra",37,null,null,"SmokeScreen|Leer|Water Gun|Twister"]]],
  ["cooltrainer-cody","Cody","Cooltrainer","blackthorn-city","Blackthorn Gym, 2F","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",1728,[["Horsea",34,null,null,"SmokeScreen|Leer|Water Gun|Twister"],["Seadra",36,null,null,"SmokeScreen|Leer|Water Gun|Twister"]]],
  ["cooltrainer-mike","Mike","Cooltrainer","blackthorn-city","Blackthorn Gym, 1F","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",1776,[["Dragonair",37,null,null,"Thunder Wave|Twister|Dragon Rage|Slam"]]],
  ["cooltrainer-lola","Lola","Cooltrainer","blackthorn-city","Blackthorn Gym, 1F","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower. Use Strength on 2F to create a path across the lava.",1728,[["Dratini",34,null,null,"Thunder Wave|Twister|Dragon Rage|Slam"],["Dragonair",36,null,null,"Thunder Wave|Twister|Dragon Rage|Slam"]]],
  ["clair","Clair","Gym Leader","blackthorn-city","Blackthorn Gym, 1F","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower. Use Strength on 2F to create a path across the lava.",4000,[["Dragonair",37,null,null,"Surf|Slam|Thunder Wave|DragonBreath"],["Dragonair",37,null,null,"Thunderbolt|Slam|Thunder Wave|DragonBreath"],["Dragonair",37,null,null,"Ice Beam|Slam|Thunder Wave|DragonBreath"],["Kingdra",40,null,null,"Surf|DragonBreath|SmokeScreen|Hyper Beam"]]],
 ]],
 ["heartgold soulsilver",[
  ["bird-keeper-abe","Abe","Bird Keeper","violet-city","Violet Gym, upper level","After clearing Sprout Tower. Optional battle. The glass walkway bypasses this trainer.",288,[["Spearow",9,"Keen Eye",null,"Peck|Growl|Leer|Fury Attack"]]],
  ["bird-keeper-rod","Rod","Bird Keeper","violet-city","Violet Gym, upper level","After clearing Sprout Tower. Optional battle. The glass walkway bypasses this trainer.",224,[["Pidgey",7,"Keen Eye",null,"Tackle|Sand Attack"],["Pidgey",7,"Keen Eye",null,"Tackle|Sand Attack"]]],
  ["falkner","Falkner","Gym Leader","violet-city","Violet Gym, upper level","After clearing Sprout Tower.",1560,[["Pidgey",9,"Keen Eye",null,"Tackle|Sand-Attack"],["Pidgeotto",13,"Keen Eye",null,"Tackle|Roost|Gust"]]],
  ["bug-catcher-al","Al","Bug Catcher","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",192,[["Caterpie",12,"Shield Dust",null,"Tackle|String Shot"],["Weedle",12,"Shield Dust",null,"Poison Sting|String Shot"]]],
  ["bug-catcher-benny","Benny","Bug Catcher","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",192,[["Weedle",7,"Shield Dust",null,"Poison Sting|String Shot"],["Kakuna",9,"Shed Skin",null,"Harden"],["Beedrill",12,"Swarm",null,"Fury Attack"]]],
  ["bug-catcher-josh","Josh","Bug Catcher","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",208,[["Paras",13,"Effect Spore",null,"Scratch|Stun Spore|Poison Powder|Leech Life"]]],
  ["twins-amy-may","Amy & Mimi","Twins","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",320,[["Spinarak",10,"Insomnia",null,"Poison Sting|String Shot|Scary Face|Constrict"],["Ledyba",10,"Early Bird",null,"Tackle|Supersonic|Comet Punch"]]],
  ["bugsy","Bugsy","Gym Leader","azalea-town","Azalea Gym","After defeating Team Rocket at Slowpoke Well.",1800,[["Scyther",17,"Technician","Sitrus Berry","Quick Attack|Leer|U-turn|Focus Energy"],["Metapod",15,"Shed Skin",null,"Tackle"],["Kakuna",15,"Shed Skin",null,"Poison Sting"]]],
  ["beauty-victoria","Victoria","Beauty","goldenrod-city","Goldenrod Gym",null,896,[["Sentret",9,"Keen Eye",null,"Scratch|Foresight|Defense Curl|Quick Attack"],["Sentret",13,"Keen Eye",null,"Foresight|Defense Curl|Quick Attack|Fury Swipes"],["Sentret",16,"Keen Eye",null,"Defense Curl|Quick Attack|Fury Swipes|Helping Hand"]]],
  ["beauty-samantha","Samantha","Beauty","goldenrod-city","Goldenrod Gym",null,896,[["Meowth",16,"Technician",null,"Scratch|Growl|Bite|Pay Day"],["Meowth",16,"Technician",null,"Scratch|Growl|Bite|Slash"]]],
  ["lass-carrie","Carrie","Lass","goldenrod-city","Goldenrod Gym",null,272,[["Snubbull",17,"Intimidate",null,"Scary Face|Charm|Bite|Lick"]]],
  ["lass-bridget","Cathy","Lass","goldenrod-city","Goldenrod Gym",null,240,[["Jigglypuff",15,"Cute Charm",null,"Sing|Defense Curl|Pound|Disable"],["Jigglypuff",15,"Cute Charm",null,"Sing|Defense Curl|Pound|Disable"],["Jigglypuff",15,"Cute Charm",null,"Sing|Defense Curl|Pound|Disable"]]],
  ["whitney","Whitney","Gym Leader","goldenrod-city","Goldenrod Gym","After passing the Radio Card quiz at Goldenrod Radio Tower.",2280,[["Clefairy",17,"Cute Charm",null,"DoubleSlap|Mimic|Encore|Metronome"],["Miltank",19,"Scrappy","Lum Berry","Rollout|Attract|Stomp|Milk Drink"]]],
  ["medium-georgina","Georgina","Medium","ecruteak-city","Ecruteak Gym","After awakening Raikou, Entei, and Suicune at Burned Tower.",768,[["Gastly",16,"Levitate",null,"Spite|Mean Look|Curse|Night Shade"],["Gastly",16,"Levitate",null,"Spite|Mean Look|Curse|Night Shade"],["Gastly",16,"Levitate",null,"Spite|Mean Look|Curse|Night Shade"],["Gastly",16,"Levitate",null,"Spite|Mean Look|Curse|Night Shade"],["Gastly",16,"Levitate",null,"Spite|Mean Look|Curse|Night Shade"]]],
  ["medium-grace","Grace","Medium","ecruteak-city","Ecruteak Gym","After awakening Raikou, Entei, and Suicune at Burned Tower.",960,[["Haunter",20,"Levitate",null,"Mean Look|Curse|Night Shade|Confuse Ray"],["Haunter",20,"Levitate",null,"Mean Look|Curse|Night Shade|Confuse Ray"]]],
  ["medium-edith","Edith","Medium","ecruteak-city","Ecruteak Gym","After awakening Raikou, Entei, and Suicune at Burned Tower.",1056,[["Haunter",22,"Levitate",null,"Curse|Night Shade|Confuse Ray|Sucker Punch"]]],
  ["medium-martha","Martha","Medium","ecruteak-city","Ecruteak Gym","After awakening Raikou, Entei, and Suicune at Burned Tower.",960,[["Gastly",18,"Levitate",null,"Spite|Mean Look|Curse|Night Shade"],["Haunter",20,"Levitate",null,"Mean Look|Curse|Night Shade|Confuse Ray"],["Gastly",20,"Levitate",null,"Mean Look|Curse|Night Shade|Confuse Ray"]]],
  ["morty","Morty","Gym Leader","ecruteak-city","Ecruteak Gym","After awakening Raikou, Entei, and Suicune at Burned Tower.",2760,[["Gastly",21,"Levitate",null,"Lick|Spite|Mean Look|Curse"],["Haunter",21,"Levitate",null,"Hypnosis|Dream Eater|Curse|Nightmare"],["Gengar",25,"Levitate","Sitrus Berry","Hypnosis|Shadow Ball|Mean Look|Sucker Punch"],["Haunter",23,"Levitate",null,"Curse|Mean Look|Sucker Punch|Night Shade"]]],
  ["black-belt-yoshi","Yoshi","Black Belt","cianwood-city","Cianwood Gym",null,648,[["Hitmonlee",27,"Reckless",null,"Double Kick|Meditate|Jump Kick|Focus Energy"]]],
  ["black-belt-lao","Lao","Black Belt","cianwood-city","Cianwood Gym",null,648,[["Hitmonchan",27,"Iron Fist",null,"Mach Punch|ThunderPunch|Ice Punch|Fire Punch"]]],
  ["black-belt-nob","Nob","Black Belt","cianwood-city","Cianwood Gym",null,600,[["Machop",25,"No Guard",null,"Vital Throw|Focus Energy|Karate Chop|Seismic Toss"],["Machoke",25,"No Guard",null,"Leer|Karate Chop|Seismic Toss|Rock Slide"]]],
  ["black-belt-lung","Lung","Black Belt","cianwood-city","Cianwood Gym",null,600,[["Mankey",23,"Vital Spirit",null,"Fury Swipes|Karate Chop|Seismic Toss|Screech"],["Mankey",23,"Anger Point",null,"Fury Swipes|Karate Chop|Seismic Toss|Screech"],["Primeape",25,"Anger Point",null,"Karate Chop|Seismic Toss|Screech|Assurance"]]],
  ["chuck","Chuck","Gym Leader","cianwood-city","Cianwood Gym","Turn the winch at the top of the Gym to stop the waterfall.",3720,[["Primeape",29,"Vital Spirit",null,"Rock Slide|Double Team|Focus Punch|Leer"],["Poliwrath",31,"Water Absorb","Sitrus Berry","Surf|Hypnosis|Body Slam|Focus Punch"]]],
  ["jasmine","Jasmine","Gym Leader","olivine-city","Olivine Gym","After delivering the SecretPotion to Jasmine at Olivine Lighthouse.",4200,[["Magnemite",30,"Magnet Pull",null,"Thunderbolt|SonicBoom|Supersonic|Thunder Wave"],["Magnemite",30,"Magnet Pull",null,"Thunderbolt|SonicBoom|Supersonic|Thunder Wave"],["Steelix",35,"Sturdy","Sitrus Berry","Iron Tail|Rock Throw|Sandstorm|Screech"]]],
  ["skier-roxanne","Diana","Skier","mahogany-town","Mahogany Gym, second room","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",928,[["Jynx",29,"Oblivious",null,"Ice Punch|Mean Look|Fake Tears|Wake-Up Slap"]]],
  ["boarder-brad","Patton","Boarder","mahogany-town","Mahogany Gym, second room","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",864,[["Swinub",27,"Oblivious",null,"Mud-Slap|Endure|Mud Bomb|Icy Wind"],["Swinub",27,"Oblivious",null,"Mud-Slap|Endure|Mud Bomb|Icy Wind"]]],
  ["boarder-ronald","Deandre","Boarder","mahogany-town","Mahogany Gym, third room","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",800,[["Seel",25,"Thick Fat",null,"Encore|Ice Shard|Rest|Aqua Ring"],["Dewgong",26,"Thick Fat",null,"Encore|Ice Shard|Rest|Aqua Ring"],["Seel",25,"Thick Fat",null,"Encore|Ice Shard|Rest|Aqua Ring"]]],
  ["skier-clarissa","Jill","Skier","mahogany-town","Mahogany Gym, third room","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",928,[["Dewgong",29,"Thick Fat",null,"Ice Shard|Rest|Aqua Ring|Aurora Beam"]]],
  ["boarder-douglas","Gerardo","Boarder","mahogany-town","Mahogany Gym, third room","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",800,[["Shellder",25,"Shell Armor",null,"Ice Shard|Supersonic|Icicle Spear|Leer"],["Cloyster",26,"Shell Armor",null,"Ice Shard|Aurora Beam|Supersonic|Toxic Spikes"],["Seel",25,"Thick Fat",null,"Ice Shard|Aqua Ring|Encore|Icy Wind"]]],
  ["pryce","Pryce","Gym Leader","mahogany-town","Mahogany Gym","After resolving the Red Gyarados encounter at Lake of Rage and defeating Team Rocket at its headquarters.",4080,[["Seel",30,"Thick Fat",null,"Icy Wind|Rest|Snore|Hail"],["Dewgong",32,"Thick Fat",null,"Aurora Beam|Rest|Sleep Talk|Ice Shard"],["Piloswine",34,"Snow Cloak","Sitrus Berry","Blizzard|Ice Fang|Mud Bomb|Hail"]]],
  ["cooltrainer-paul","Paulo","Ace Trainer","blackthorn-city","Blackthorn Gym, first platform","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",2100,[["Dratini",35,"Shed Skin",null,"Slam|Agility|Aqua Tail|Dragon Rush"],["Dratini",35,"Shed Skin",null,"Slam|Agility|Aqua Tail|Dragon Rush"],["Seadra",35,"Sniper",null,"BubbleBeam|Agility|Twister|Brine"]]],
  ["cooltrainer-lola","Lola","Ace Trainer","blackthorn-city","Blackthorn Gym, first platform","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",2220,[["Dratini",35,"Shed Skin",null,"Slam|Agility|Aqua Tail|Dragon Rush"],["Dragonair",37,"Shed Skin",null,"Dragon Rage|Slam|Agility|Aqua Tail"]]],
  ["cooltrainer-cody","Cody","Ace Trainer","blackthorn-city","Blackthorn Gym, second platform","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",2220,[["Horsea",35,"Swift Swim",null,"Agility|Twister|Brine|Hydro Pump"],["Seadra",37,"Sniper",null,"BubbleBeam|Agility|Twister|Brine"]]],
  ["cooltrainer-fran","Fran","Ace Trainer","blackthorn-city","Blackthorn Gym, second platform","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",2280,[["Seadra",38,"Sniper",null,"BubbleBeam|Agility|Twister|Brine"]]],
  ["cooltrainer-mike","Mike","Ace Trainer","blackthorn-city","Blackthorn Gym, second platform","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",2280,[["Dragonair",38,"Shed Skin",null,"Dragon Rage|Slam|Agility|Aqua Tail"]]],
  ["clair","Clair","Gym Leader","blackthorn-city","Blackthorn Gym","After earning seven Johto Badges and defeating Team Rocket at Goldenrod Radio Tower.",4920,[["Gyarados",38,"Intimidate",null,"Twister|Dragon Rage|Bite|Dragon Pulse"],["Dragonair",38,"Shed Skin",null,"Thunder Wave|Fire Blast|Slam|Dragon Pulse"],["Dragonair",38,"Shed Skin",null,"Thunder Wave|Aqua Tail|Slam|Dragon Pulse"],["Kingdra",41,"Sniper","Sitrus Berry","SmokeScreen|Hydro Pump|Hyper Beam|Dragon Pulse"]]],
 ]],
];

const gymRows=parties.flatMap(([games,rows])=>rows.flatMap(
 ([key,name,role,city,location,condition,reward,party])=>{
  const [article,japanese]=gymSources[city];
  const kind=role==='Gym Leader'?'First Battle':role==='Twins'&&games.includes('heartgold')?'Double Battle':'Gym Trainer Battle';
  const makeRow=(editions,requirements)=>[
   key,editions,1,city,location,name,role,kind,
   requirements,reward,party,'https://bulbapedia.bulbagarden.net/wiki/'+article+'#Trainers',
   'https://wiki.pokemonwiki.com/wiki/'+japanese,null,
  ];
  // Morty's Gym only requires awakening the beasts in Crystal and the remakes.
  return city==='ecruteak-city'&&games==='gold silver crystal'?
   [makeRow('gold silver',condition),makeRow('crystal','After awakening Raikou, Entei, and Suicune at Burned Tower.')]:
   [makeRow(games,condition)];
 },
));

export const sourcedJohtoGymBattles=publishedTrainerBattles(gymRows).map(battle=>{
 const {location,games,role}=battle;
 const [, ,german,pokearth]=gymSources[location];
 const era=games.includes('heartgold')?'':'2nd/';
 return {...battle,extraSources:[...battle.extraSources,'https://www.pokewiki.de/'+german,
  'https://www.serebii.net/pokearth/johto/'+era+pokearth],
  // The Gym battle precedes the Fighting Dojo rematch and Clair's Dragon's Den fight.
  ...(role==='Gym Leader'?{supplementsArchive:true,storyOrder:1}:{})};
});

const normalizeTitle=title=>String(title??'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^blackbelt-/,'black-belt-')
 .replace(/^cool-?trainer[mf]?-/, 'cooltrainer-').replace(/^leader-/,'gym-leader-')
 .replace(/^twins-(.+)-and-(.+)$/,'twins-$1-$2');
const gymTrainerKeys=new Map();
for(const {games,name,role,trainerKey,location} of sourcedJohtoGymBattles){
 const title=normalizeTitle(role+' '+name);
 for(const game of games)gymTrainerKeys.set(game+'|'+title,{trainerKey,location});
}
export function johtoGymTrainerKey(game,title,venue){
 const identity=gymTrainerKeys.get(game+'|'+normalizeTitle(title));
 if(!identity||!venue)return identity?.trainerKey;
 const [article]=gymSources[identity.location];
 const area=normalizeTitle(venue);
 return area===identity.location||area===normalizeTitle(article)?identity.trainerKey:undefined;
}
