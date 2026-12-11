import {publishedTrainerBattles} from './published-trainer-battles.js';

const source='https://bulbapedia.bulbagarden.net/wiki/Victory_Road_(Sinnoh)#Trainers';
const japaneseGuide='https://wiki.pokemonwiki.com/wiki/チャンピオンロード_(シンオウ地方)#トレーナー';

// The area tables identify the localized opponents. The Japanese guide adds moves and floor assignments.
const parties=[
 ["diamond pearl",[
  ["psychic-bryce","Bryce","Psychic","1F",null,1472,[["Haunter",43,"Levitate",null,"Shadow Ball|Shadow Punch|Payback|Dream Eater"],["Alakazam",46,"Synchronize",null,"Psychic|Future Sight|Calm Mind|Trick"],["Gengar",46,"Levitate",null,"Shadow Ball|Dark Pulse|Payback|Dream Eater"]]],
  ["bird-keeper-hana","Hana","Bird Keeper","1F",null,1536,[["Noctowl",46,"Insomnia",null,"Air Slash|Extrasensory|Take Down|Zen Headbutt"],["Staraptor",48,"Intimidate",null,"Aerial Ace|Close Combat|Take Down|Agility"]]],
  ["ace-trainer-mariah","Mariah","Ace Trainer","1F",null,2880,[["Golduck",46,"Damp",null,"Confusion|Disable|Screech|Zen Headbutt"],["Blissey",48,"Natural Cure",null,"Double-Edge|Sing|Light Screen|Soft-Boiled"]]],
  ["black-belt-miles","Miles","Black Belt","1F",null,1176,[["Machamp",49,"Guts",null,"Submission|Cross Chop|Wake-Up Slap|Scary Face"]]],
  ["veteran-edgar","Edgar","Veteran","1F",null,3840,[["Tentacruel",45,"Clear Body",null,"Sludge Bomb|Water Pulse|Screech|Toxic Spikes"],["Golem",45,"Rock Head",null,"Double-Edge|Stone Edge|Earthquake|Rock Polish"],["Empoleon",48,"Torrent",null,"Brine|Metal Claw|Drill Peck|Growl"]]],
  ["dragon-tamer-clinton","Clinton","Dragon Tamer","1F",null,1472,[["Gible",46,"Sand Veil",null,"Slash|Dragon Claw|Dragon Rush|Dig"],["Gible",46,"Sand Veil",null,"Slash|Dragon Claw|Dragon Rush|Dig"],["Gyarados",49,"Intimidate",null,"Hyper Beam|Hydro Pump|Dragon Dance|Rain Dance"]]],
  ["ace-trainer-omar","Omar","Ace Trainer","2F",null,2880,[["Rapidash",45,"Run Away",null,"Fire Blast|Stomp|Quick Attack|Growl"],["Carnivine",45,"Levitate",null,"Faint Attack|Crunch|Ingrain|Wring Out"],["Rampardos",48,"Mold Breaker",null,"Head Smash|Ancient Power|Zen Headbutt|Screech"]]],
  ["ace-trainer-sydney","Sydney","Ace Trainer","2F",null,2880,[["Clefable",46,"Cute Charm",null,"Meteor Mash|Gravity|Reflect|Light Screen"],["Torterra",48,"Overgrow",null,"Earthquake|Crunch|Leech Seed|Synthesis"]]],
  ["veteran-clayton","Clayton","Veteran","2F",null,3760,[["Staraptor",47,"Intimidate",null,"Brave Bird|Double Team|Quick Attack|Growl"],["Hippowdon",47,"Sand Stream",null,"Earthquake|Crunch|Sand Tomb|Yawn"]]],
  ["double-team-al-kay","Al & Kay","Double Team","2F",null,11280,[["Staraptor",47,"Intimidate",null,"Close Combat|Aerial Ace|Take Down|Agility"],["Whiscash",47,"Oblivious",null,"Earthquake|Aqua Tail|Snore|Rest"]]],
  ["psychic-valencia","Valencia","Psychic","B1F",null,1536,[["Chingling",44,"Levitate",null,"Uproar|Astonish|Confusion|Last Resort"],["Chimecho",48,"Levitate",null,"Extrasensory|Double-Edge|Heal Bell|Safeguard"]]],
  ["double-team-jo-pat","Jo & Pat","Double Team","B1F",null,11280,[["Gyarados",47,"Intimidate",null,"Hyper Beam|Hydro Pump|Dragon Dance|Rain Dance"],["Medicham",47,"Pure Power",null,"Force Palm|High Jump Kick|Psych Up|Power Trick"]]],
  ["ace-trainer-henry","Henry","Ace Trainer","B1F",null,2940,[["Honchkrow",49,"Insomnia",null,"Wing Attack|Night Slash|Pursuit|Swagger"]]],
  ["dragon-tamer-ondrej","Ondrej","Dragon Tamer","B1F",null,1568,[["Gabite",49,"Sand Veil",null,"Slash|Dragon Claw|Dragon Rush|Dig"]]],
  ["ace-trainer-brandi","Brandi","Ace Trainer","1F (back)","Micah",3240,[["Pachirisu",54,"Run Away",null,"Discharge|Super Fang|Sweet Kiss|Charm"],["Azumarill",54,"Thick Fat",null,"Aqua Tail|Hydro Pump|Rain Dance|Double-Edge"],["Blissey",54,"Natural Cure",null,"Hyper Beam|Soft-Boiled|Minimize|Light Screen"]]],
  ["ace-trainer-micah","Micah","Ace Trainer","1F (back)","Brandi",3240,[["Bibarel",54,"Simple",null,"Hyper Fang|Super Fang|Yawn|Superpower"],["Rapidash",54,"Run Away",null,"Fire Blast|Bounce|Quick Attack|Growl"],["Beautifly",54,"Swarm",null,"Silver Wind|Bug Buzz|Giga Drain|Attract"]]],
  ["psychic-landon","Landon","Psychic","1F (back)","Desiree",1792,[["Mr. Mime",56,"Soundproof",null,"Psychic|Safeguard|Role Play|Baton Pass"]]],
  ["psychic-desiree","Desiree","Psychic","1F (back)","Landon",1728,[["Kadabra",54,"Synchronize",null,"Psychic|Future Sight|Role Play|Trick"],["Kadabra",54,"Synchronize",null,"Psychic|Future Sight|Role Play|Trick"]]],
  ["veteran-terrell","Terrell","Veteran","1F (back)","Eddie",4320,[["Kricketune",54,"Swarm",null,"X-Scissor|Aerial Ace|Brick Break|Screech"],["Quagsire",54,"Damp",null,"Muddy Water|Earthquake|Yawn|Slam"],["Gengar",54,"Levitate",null,"Shadow Ball|Hypnosis|Dream Eater|Confuse Ray"]]],
  ["black-belt-eddie","Eddie","Black Belt","1F (back)","Terrell",1392,[["Machoke",52,"Guts",null,"Dynamic Punch|Cross Chop|Wake-Up Slap|Scary Face"],["Machamp",58,"Guts",null,"Dynamic Punch|Cross Chop|Wake-Up Slap|Scary Face"]]],
  ["dragon-tamer-joe","Joe","Dragon Tamer","1F (back)","Autumn",1792,[["Gabite",56,"Sand Veil",null,"Dragon Claw|Dragon Rush|Slash|Dig"],["Gyarados",56,"Intimidate",null,"Hyper Beam|Hydro Pump|Rain Dance|Dragon Dance"]]],
  ["bird-keeper-autumn","Autumn","Bird Keeper","1F (back)","Joe",1824,[["Murkrow",53,"Insomnia",null,"Faint Attack|Sucker Punch|Taunt|Mean Look"],["Honchkrow",57,"Insomnia",null,"Dark Pulse|Night Slash|Swagger|Nasty Plot"]]],
  ["psychic-kendra","Kendra","Psychic","1F (back)","Deandre",1760,[["Chingling",53,"Levitate",null,"Uproar|Confusion|Astonish|Last Resort"],["Chimecho",55,"Levitate",null,"Extrasensory|Safeguard|Healing Wish|Heal Bell"]]],
  ["psychic-deandre","Deandre","Psychic","1F (back)","Kendra",1792,[["Girafarig",56,"Inner Focus",null,"Psychic|Crunch|Zen Headbutt|Double Hit"]]],
  ["veteran-brenden","Brenden","Veteran","1F (back)","Willie",4320,[["Purugly",54,"Thick Fat",null,"Attract|Payback|Slash|Fake Out"],["Graveler",54,"Rock Head",null,"Stone Edge|Earthquake|Brick Break|Double-Edge"],["Golbat",54,"Inner Focus",null,"Air Slash|Poison Fang|Pluck|Confuse Ray"]]],
  ["black-belt-willie","Willie","Black Belt","1F (back)","Brenden",1344,[["Onix",54,"Rock Head",null,"Stone Edge|Iron Tail|Sand Tomb|Double-Edge"],["Machamp",56,"Guts",null,"Dynamic Punch|Cross Chop|Wake-Up Slap|Scary Face"]]],
  ["ace-trainer-arthur","Arthur","Ace Trainer","1F (back)","Clarice",3300,[["Raichu",55,"Static",null,"Thunder|Double Team|Rain Dance|Slam"],["Gastrodon (West Sea)",55,"Sticky Hold",null,"Muddy Water|Mud Bomb|Body Slam|Recover"]]],
  ["ace-trainer-clarice","Clarice","Ace Trainer","1F (back)","Arthur",3240,[["Lopunny",54,"Cute Charm",null,"Jump Kick|Dizzy Punch|Agility|Baton Pass"],["Pelipper",54,"Keen Eye",null,"Air Slash|Water Pulse|Pluck|Roost"],["Quagsire",54,"Damp",null,"Muddy Water|Earthquake|Yawn|Amnesia"]]],
 ]],
 ["platinum",[
  ["psychic-bryce","Bryce","Psychic","1F",null,1472,[["Haunter",43,"Levitate",null,"Shadow Ball|Shadow Punch|Payback|Dream Eater"],["Gengar",46,"Levitate",null,"Shadow Ball|Dark Pulse|Payback|Dream Eater"],["Gardevoir",46,"Synchronize",null,"Psychic|Future Sight|Calm Mind|Imprison"]]],
  ["bird-keeper-hana","Hana","Bird Keeper","1F",null,1504,[["Noctowl",45,"Insomnia",null,"Air Slash|Extrasensory|Take Down|Zen Headbutt"],["Togetic",47,"Hustle",null,"Double-Edge|Ancient Power|Baton Pass|Safeguard"]]],
  ["ace-trainer-mariah","Mariah","Ace Trainer","1F",null,2880,[["Blissey",45,"Natural Cure",null,"Double-Edge|Sing|Light Screen|Soft-Boiled"],["Glalie",46,"Inner Focus",null,"Shadow Ball|Crunch|Ice Beam|Headbutt"],["Magnezone",48,"Magnet Pull",null,"Flash Cannon|Discharge|Barrier|Thunder Wave"]]],
  ["black-belt-miles","Miles","Black Belt","1F",null,1152,[["Machamp",48,"Guts",null,"Submission|Cross Chop|Wake-Up Slap|Scary Face"]]],
  ["veteran-edgar","Edgar","Veteran","1F",null,3680,[["Porygon-Z",46,"Adaptability",null,"Psychic|Thunderbolt|Signal Beam|Hyper Beam"],["Tangrowth",46,"Chlorophyll",null,"Power Whip|Mega Drain|Slam|Toxic"],["Empoleon",46,"Torrent",null,"Brine|Metal Claw|Drill Peck|Growl"]]],
  ["dragon-tamer-clinton","Clinton","Dragon Tamer","1F",null,1504,[["Gible",43,"Sand Veil",null,"Slash|Dragon Claw|Dragon Rush|Dig"],["Swablu",45,"Natural Cure",null,"Dragon Pulse|Mirror Move|Natural Gift|Refresh"],["Gabite",47,"Sand Veil",null,"Slash|Dragon Claw|Sand Tomb|Dig"]]],
  ["ace-trainer-omar","Omar","Ace Trainer","2F",null,2880,[["Mamoswine",45,"Oblivious",null,"Ice Fang|Rock Slide|Blizzard|Giga Impact"],["Mothim",46,"Swarm",null,"Silver Wind|Air Slash|Psychic|Toxic"],["Rampardos",48,"Mold Breaker",null,"Head Smash|Ancient Power|Zen Headbutt|Screech"]]],
  ["ace-trainer-sydney","Sydney","Ace Trainer","2F",null,2880,[["Clefable",47,"Cute Charm",null,"Meteor Mash|Gravity|Reflect|Light Screen"],["Torterra",48,"Overgrow",null,"Earthquake|Crunch|Leech Seed|Synthesis"]]],
  ["veteran-clayton","Clayton","Veteran","2F",null,3760,[["Staraptor",47,"Intimidate",null,"Brave Bird|Double Team|Quick Attack|Growl"],["Lickilicky",47,"Own Tempo",null,"Earthquake|Slam|Power Whip|Brick Break"]]],
  ["double-team-al-kay","Al & Kay","Double Team","2F",null,12000,[["Staraptor",50,"Intimidate",null,"Brave Bird|Close Combat|Quick Attack|Growl"],["Ambipom",50,"Technician",null,"Double Hit|Water Pulse|Shock Wave|Aerial Ace"]]],
  ["psychic-valencia","Valencia","Psychic","B1F",null,1472,[["Chimecho",44,"Levitate",null,"Psywave|Double-Edge|Heal Bell|Safeguard"],["Absol",45,"Pressure",null,"Slash|Sucker Punch|Future Sight|Double Team"],["Dusknoir",46,"Pressure",null,"Shadow Punch|Will-O-Wisp|Curse|Mean Look"]]],
  ["double-team-jo-pat","Pat & Jo","Double Team","B1F",null,12000,[["Lumineon",50,"Swift Swim",null,"Water Pulse|Silver Wind|Captivate|Aqua Ring"],["Rapidash",50,"Run Away",null,"Fire Blast|Stomp|Quick Attack|Iron Tail"]]],
  ["ace-trainer-henry","Henry","Ace Trainer","B1F",null,2880,[["Rhydon",47,"Lightning Rod",null,"Earthquake|Stone Edge|Hammer Arm|Take Down"],["Carnivine",48,"Levitate",null,"Faint Attack|Crunch|Ingrain|Wring Out"]]],
  ["dragon-tamer-ondrej","Ondrej","Dragon Tamer","B1F",null,1504,[["Altaria",45,"Natural Cure",null,"Dragon Breath|Dragon Dance|Natural Gift|Take Down"],["Gabite",47,"Sand Veil",null,"Slash|Dragon Claw|Sand Tomb|Dig"]]],
  ["ace-trainer-brandi","Brandi","Ace Trainer","1F (back)","Micah",3420,[["Marowak",54,"Rock Head",null,"Bone Rush|Stone Edge|Endeavor|Swords Dance"],["Kangaskhan",57,"Early Bird",null,"Outrage|Crunch|Earthquake|Dizzy Punch"]]],
  ["ace-trainer-micah","Micah","Ace Trainer","1F (back)","Brandi",3360,[["Metang",55,"Clear Body",null,"Meteor Mash|Bullet Punch|Zen Headbutt|Pursuit"],["Ludicolo",56,"Swift Swim",null,"Water Pulse|Energy Ball|Zen Headbutt|Fake Out"]]],
  ["psychic-landon","Landon","Psychic","1F (back)","Desiree",1760,[["Shuppet",53,"Insomnia",null,"Shadow Ball|Sucker Punch|Will-O-Wisp|Confuse Ray"],["Alakazam",55,"Synchronize",null,"Psychic|Future Sight|Focus Blast|Recover"]]],
  ["psychic-desiree","Desiree","Psychic","1F (back)","Landon",1728,[["Mr. Mime",54,"Soundproof",null,"Psychic|Drain Punch|Reflect|Light Screen"],["Mismagius",54,"Levitate",null,"Shadow Ball|Magical Leaf|Shock Wave|Aerial Ace"]]],
  ["veteran-terrell","Terrell","Veteran","1F (back)","Eddie",4400,[["Parasect",53,"Effect Spore",null,"X-Scissor|Slash|Giga Drain|Spore"],["Rhydon",54,"Lightning Rod",null,"Megahorn|Stone Edge|Earthquake|Hammer Arm"],["Magmar",55,"Flame Body",null,"Fire Blast|Iron Tail|Focus Blast|Confuse Ray"]]],
  ["black-belt-eddie","Eddie","Black Belt","1F (back)","Terrell",1320,[["Mankey",51,"Vital Spirit",null,"Close Combat|Cross Chop|Thrash|Punishment"],["Machoke",53,"Guts",null,"Dynamic Punch|Cross Chop|Wake-Up Slap|Scary Face"],["Infernape",55,"Blaze",null,"Close Combat|Fire Spin|Calm Mind|Punishment"]]],
  ["dragon-tamer-joe","Joe","Dragon Tamer","1F (back)","Autumn",1792,[["Dratini",52,"Shed Skin",null,"Outrage|Dragon Rush|Dragon Dance|Safeguard"],["Gabite",56,"Sand Veil",null,"Dragon Claw|Dragon Rush|Slash|Dig"]]],
  ["bird-keeper-autumn","Autumn","Bird Keeper","1F (back)","Joe",1728,[["Murkrow",54,"Insomnia",null,"Faint Attack|Sucker Punch|Taunt|Mean Look"],["Xatu",54,"Synchronize",null,"Ominous Wind|Future Sight|Power Swap|Guard Swap"]]],
  ["psychic-kendra","Kendra","Psychic","1F (back)","Deandre",1760,[["Chimecho",52,"Levitate",null,"Shadow Ball|Energy Ball|Charge Beam|Extrasensory"],["Haunter",52,"Levitate",null,"Shadow Punch|Dark Pulse|Toxic|Confuse Ray"],["Gengar",55,"Levitate",null,"Shadow Ball|Dark Pulse|Sludge Bomb|Frustration"]]],
  ["psychic-deandre","Deandre","Psychic","1F (back)","Kendra",1792,[["Dusknoir",56,"Pressure",null,"Shadow Punch|Ice Punch|Fire Punch|Thunder Punch"]]],
  ["veteran-brenden","Brenden","Veteran","1F (back)","Willie",4320,[["Forretress",54,"Sturdy",null,"Flash Cannon|Rock Slide|Toxic Spikes|Stealth Rock"],["Gyarados",54,"Intimidate",null,"Aqua Tail|Earthquake|Dragon Pulse|Ice Fang"],["Hippowdon",54,"Sand Stream",null,"Rest|Crunch|Protect|Dig"]]],
  ["black-belt-willie","Willie","Black Belt","1F (back)","Brenden",1296,[["Heracross",54,"Swarm",null,"Close Combat|Take Down|Feint|Reversal"],["Machamp",54,"Guts",null,"Dynamic Punch|Cross Chop|Wake-Up Slap|Scary Face"]]],
  ["ace-trainer-arthur","Arthur","Ace Trainer","1F (back)","Clarice",3300,[["Gastrodon (West Sea)",54,"Sticky Hold",null,"Water Pulse|Muddy Water|Toxic|Recover"],["Beedrill",54,"Swarm",null,"Poison Jab|U-turn|Swords Dance|Aerial Ace"],["Electrode",55,"Soundproof",null,"Thunderbolt|Explosion|Hyper Beam|Endure"]]],
  ["ace-trainer-clarice","Clarice","Ace Trainer","1F (back)","Arthur",3360,[["Swalot",53,"Liquid Ooze",null,"Gunk Shot|Body Slam|Protect|Yawn"],["Ninetales",54,"Flash Fire",null,"Flamethrower|Dark Pulse|Will-O-Wisp|Extrasensory"],["Magnezone",56,"Magnet Pull",null,"Flash Cannon|Discharge|Hyper Beam|Mirror Coat"]]],
 ]],
 ["brilliant-diamond shining-pearl",[
  ["psychic-bryce","Bryce","Psychic","1F",null,1656,[["Haunter",43,"Levitate",null,"Confuse Ray|Curse|Hex|Dark Pulse"],["Alakazam",46,"Inner Focus",null,"Recover|Psyshock|Role Play|Future Sight"],["Gengar",46,"Cursed Body",null,"Shadow Punch|Confuse Ray|Hex|Dark Pulse"]]],
  ["bird-keeper-hana","Hana","Bird Keeper","1F",null,1920,[["Noctowl",46,"Keen Eye",null,"Sky Attack|Take Down|Roost|Moonblast"],["Staraptor",48,"Intimidate",null,"Close Combat|Quick Attack|Endeavor|Aerial Ace"]]],
  ["ace-trainer-mariah","Mariah","Ace Trainer","1F",null,3072,[["Golduck",46,"Cloud Nine",null,"Zen Headbutt|Aqua Jet|Tail Whip|Aqua Tail"],["Blissey",48,"Serene Grace",null,"Disarming Voice|Double-Edge|Soft-Boiled|Last Resort"]]],
  ["black-belt-miles","Miles","Black Belt","1F",null,1372,[["Machamp",49,"No Guard",null,"Low Sweep|Knock Off|Dual Chop|Bulk Up"]]],
  ["veteran-edgar","Edgar","Veteran","1F",null,4032,[["Tentacruel",45,"Clear Body",null,"Reflect Type|Bubble Beam|Acid Armor|Poison Jab"],["Golem",45,"Sturdy",null,"Earthquake|Sandstorm|Smack Down|Heavy Slam"],["Empoleon",48,"Torrent",null,"Brine|Aqua Jet|Metal Claw|Swords Dance"]]],
  ["dragon-tamer-clinton","Clinton","Dragon Tamer","1F",null,1840,[["Gible",46,"Sand Veil",null,"Sand Tomb|Sand Attack|Bulldoze|Dragon Claw"],["Gyarados",49,"Intimidate",null,"Ice Fang|Waterfall|Crunch|Dragon Dance"],["Gible",46,"Sand Veil",null,"Bite|Slash|Dragon Claw|Dig"]]],
  ["ace-trainer-omar","Omar","Ace Trainer","2F",null,3072,[["Rapidash",45,"Run Away",null,"Smart Strike|Poison Jab|Tail Whip|Flame Wheel"],["Carnivine",45,"Levitate",null,"Bind|Growth|Leaf Tornado|Crunch"],["Rampardos",48,"Mold Breaker",null,"Headbutt|Zen Headbutt|Assurance|Swords Dance"]]],
  ["ace-trainer-sydney","Sydney","Ace Trainer","2F",null,3072,[["Clefable",46,"Cute Charm",null,"Moonlight|Meteor Mash|Cosmic Power|Moonblast"],["Torterra",48,"Overgrow",null,"Earthquake|Wood Hammer|Crunch|Synthesis"]]],
  ["veteran-clayton","Clayton","Veteran","2F",null,3948,[["Staraptor",47,"Intimidate",null,"Quick Attack|Endeavor|Aerial Ace|Take Down"],["Hippowdon",47,"Sand Stream",null,"Earthquake|Crunch|Ice Fang|Yawn"]]],
  ["double-team-al-kay","Al and Kay","Double Team","2F",null,22936,[["Staraptor",47,"Intimidate",null,"Close Combat|Quick Attack|Double Team|Aerial Ace"],["Whiscash",47,"Oblivious",null,"Zen Headbutt|Tickle|Muddy Water|Earthquake"]]],
  ["psychic-valencia","Valencia","Psychic","B1F",null,1728,[["Chingling",44,"Levitate",null,"Wrap|Astonish|Confusion|Yawn"],["Chimecho",48,"Levitate",null,"Wrap|Yawn|Extrasensory|Heal Pulse"]]],
  ["double-team-jo-pat","Jo and Pat","Double Team","B1F",null,22936,[["Gyarados",47,"Intimidate",null,"Ice Fang|Waterfall|Crunch|Dragon Dance"],["Medicham",47,"Pure Power",null,"Zen Headbutt|Fire Punch|Force Palm|Recover"]]],
  ["ace-trainer-henry","Henry","Ace Trainer","B1F",null,3136,[["Honchkrow",49,"Insomnia",null,"Astonish|Wing Attack|Swagger|Foul Play"]]],
  ["dragon-tamer-ondrej","Andre","Dragon Tamer","B1F",null,1960,[["Gabite",49,"Sand Veil",null,"Sand Tomb|Sand Attack|Bite|Dragon Claw"]]],
  ["ace-trainer-micah","Micah","Ace Trainer","1F (back)","Brandi",3456,[["Bibarel",54,"Simple",null,"Aqua Jet|Crunch|Swords Dance|Superpower"],["Rapidash",54,"Run Away",null,"Smart Strike|Flame Wheel|Fire Spin|Inferno"],["Beautifly",54,"Swarm",null,"Stun Spore|Air Cutter|Bug Buzz|Quiver Dance"]]],
  ["ace-trainer-brandi","Brandi","Ace Trainer","1F (back)","Micah",3456,[["Pachirisu",54,"Pickup",null,"Charm|Nuzzle|Swift|Super Fang"],["Azumarill",54,"Thick Fat",null,"Charm|Aqua Tail|Play Rough|Superpower"],["Blissey",54,"Serene Grace",null,"Disarming Voice|Life Dew|Light Screen|Last Resort"]]],
  ["psychic-desiree","Desiree","Psychic","1F (back)","Landon",1944,[["Kadabra",54,"Inner Focus",null,"Ally Switch|Psyshock|Psychic|Reflect"],["Kadabra",54,"Synchronize",null,"Recover|Psyshock|Future Sight|Calm Mind"]]],
  ["psychic-landon","Landon","Psychic","1F (back)","Desiree",2016,[["Mr. Mime",56,"Soundproof",null,"Reflect|Dazzling Gleam|Psychic|Teeter Dance"]]],
  ["black-belt-eddie","Eddie","Black Belt","1F (back)","Terrell",1624,[["Machoke",52,"No Guard",null,"Leer|Revenge|Knock Off|Dual Chop"],["Machamp",58,"No Guard",null,"Knock Off|Dual Chop|Bulk Up|Dynamic Punch"]]],
  ["veteran-terrell","Terrell","Veteran","1F (back)","Eddie",4536,[["Kricketune",54,"Swarm",null,"Sing|Night Slash|Sticky Web|Bug Buzz"],["Quagsire",54,"Water Absorb",null,"Yawn|Muddy Water|Toxic|Earthquake"],["Gengar",54,"Cursed Body",null,"Confuse Ray|Curse|Dark Pulse|Shadow Ball"]]],
  ["dragon-tamer-joe","Joe","Dragon Tamer","1F (back)","Autumn",2240,[["Gabite",56,"Sand Veil",null,"Sand Tomb|Bite|Dragon Claw|Dig"],["Gyarados",56,"Intimidate",null,"Ice Fang|Waterfall|Crunch|Dragon Dance"]]],
  ["bird-keeper-autumn","Autumn","Bird Keeper","1F (back)","Joe",2280,[["Murkrow",53,"Insomnia",null,"Assurance|Taunt|Air Cutter|Tailwind"],["Honchkrow",57,"Insomnia",null,"Astonish|Wing Attack|Swagger|Foul Play"]]],
  ["psychic-deandre","Deandre","Psychic","1F (back)","Kendra",2016,[["Girafarig",56,"Inner Focus",null,"Stomp|Agility|Zen Headbutt|Crunch"]]],
  ["psychic-kendra","Kendra","Psychic","1F (back)","Deandre",1980,[["Chingling",53,"Levitate",null,"Wrap|Growl|Confusion|Yawn"],["Chimecho",55,"Levitate",null,"Light Screen|Heal Pulse|Heal Bell|Psychic"]]],
  ["black-belt-willie","Willie","Black Belt","1F (back)","Brenden",1568,[["Onix",54,"Rock Head",null,"Sand Tomb|Dig|Iron Tail|Stone Edge"],["Machamp",56,"No Guard",null,"Knock Off|Dual Chop|Bulk Up|Dynamic Punch"]]],
  ["veteran-brenden","Brenden","Veteran","1F (back)","Willie",4536,[["Purugly",54,"Thick Fat",null,"Hypnosis|Aerial Ace|Retaliate|Body Slam"],["Graveler",54,"Sturdy",null,"Harden|Smack Down|Bulldoze|Double-Edge"],["Golbat",54,"Inner Focus",null,"Poison Fang|Quick Guard|Air Cutter|Bite"]]],
  ["ace-trainer-arthur","Arthur","Ace Trainer","1F (back)","Clarice",3520,[["Raichu",55,"Static",null,"Thunder Punch|Nuzzle|Light Screen|Quick Attack"],["Gastrodon (West Sea)",55,"Storm Drain",null,"Recover|Body Slam|Muddy Water|Earth Power"]]],
  ["ace-trainer-clarice","Clarice","Ace Trainer","1F (back)","Arthur",3456,[["Lopunny",54,"Cute Charm",null,"Charm|Baton Pass|Headbutt|Agility"],["Pelipper",54,"Drizzle",null,"Tailwind|Wing Attack|Water Pulse|Mist"],["Quagsire",54,"Water Absorb",null,"Rain Dance|Muddy Water|Toxic|Earthquake"]]],
 ]],
];
const backAccess='After entering the Hall of Fame and obtaining the National Pokédex.';
const onlyWithMarley=new Set(['Micah','Brandi','Deandre','Kendra','Willie','Brenden']);
const requiresSurf=new Set(['Arthur','Clarice']);
const backCondition=(name,partner)=>{
 if(requiresSurf.has(name))return backAccess+' Requires Surf. '+partner+' can join in a Double Battle.';
 if(onlyWithMarley.has(name))return backAccess+' Marley can team up with the player against '+name+' and '+partner+'.';
 return backAccess+' '+partner+' can join in a Double Battle or in a Multi Battle if Marley joins the player.';
};

export const sourcedSinnohVictoryRoadBattles=publishedTrainerBattles(parties.flatMap(([games,rows])=>
 rows.map(([key,name,role,floor,partner,reward,party])=>[
  key,games,1,'victory-road','Victory Road, '+floor,name,role,
  role==='Double Team'?'Double Battle':'Battle',partner?backCondition(name,partner):null,
  reward,party,source,japaneseGuide,null,
 ]))).map(battle=>({...battle,team:battle.team.map(mon=>
 mon.name==='Gastrodon (West Sea)'?{...mon,id:423}:mon)}));

const titleKey=title=>title.toLowerCase().replace(/ (?:&|and) /g,' ');
const victoryRoadTitles=new Map(sourcedSinnohVictoryRoadBattles
 .map(({trainerKey,role,name})=>[titleKey(role+' '+name),trainerKey]));
const sinnohEditions=new Set(sourcedSinnohVictoryRoadBattles.flatMap(row=>row.games));
export const sinnohVictoryRoadTrainerKey=(game,area,title)=>
 sinnohEditions.has(game)&&area==='Victory Road'?victoryRoadTitles.get(titleKey(title)):undefined;
