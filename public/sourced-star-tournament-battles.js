import {publishedTrainerBattles} from './published-trainer-battles.js';

const tournamentAccess='Complete the Sword or Shield postgame and both expansion stories, then start They Came From The Ultra Beyond! to open the tournament at Wyndon Stadium.';
const partnerWins={
 hop:0,marnie:0,milo:1,nessa:1,klara:2,avery:2,kabu:3,bea:3,allister:3,
 gordie:4,melony:4,raihan:4,bede:5,opal:6,piers:6,peony:7,mustard:8,leon:9,sordward:15,shielbert:15,
};

// The published tournament tables identify the usable pairings and game editions.
export const sourcedStarTournamentBattles=publishedTrainerBattles([
 ["hop","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Hop","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Inteleon.",16800,[
  ["Dubwool",69,"Steadfast",null,"Cotton Guard|Double Kick|Double-Edge|Headbutt"],
  ["Zamazenta (Crowned)",70,"Dauntless Shield","Rusted Shield","Crunch|Behemoth Bash|Iron Defense|Play Rough"],
  ["Inteleon",70,"Torrent",null,"Snipe Shot|Sucker Punch|Ice Beam|Dark Pulse"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Sword","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/76/VSHop_2.png/150px-VSHop_2.png","Grookey"],
 ["hop","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Hop","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Rillaboom.",16800,[
  ["Dubwool",69,"Steadfast",null,"Cotton Guard|Double Kick|Double-Edge|Headbutt"],
  ["Zamazenta (Crowned)",70,"Dauntless Shield","Rusted Shield","Crunch|Behemoth Bash|Iron Defense|Play Rough"],
  ["Rillaboom",70,"Overgrow",null,"Drum Beating|Slam|Knock Off|High Horsepower"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Sword","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/76/VSHop_2.png/150px-VSHop_2.png","Scorbunny"],
 ["hop","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Hop","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Cinderace.",16800,[
  ["Dubwool",69,"Steadfast",null,"Cotton Guard|Double Kick|Double-Edge|Headbutt"],
  ["Zamazenta (Crowned)",70,"Dauntless Shield","Rusted Shield","Crunch|Behemoth Bash|Iron Defense|Play Rough"],
  ["Cinderace",70,"Blaze",null,"Gunk Shot|Iron Head|Pyro Ball|Low Sweep"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Sword","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/76/VSHop_2.png/150px-VSHop_2.png","Sobble"],
 ["hop","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Hop","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Inteleon.",16800,[
  ["Dubwool",69,"Steadfast",null,"Cotton Guard|Double Kick|Double-Edge|Headbutt"],
  ["Zacian (Crowned)",70,"Intrepid Sword","Rusted Sword","Crunch|Behemoth Blade|Swords Dance|Close Combat"],
  ["Inteleon",70,"Torrent",null,"Snipe Shot|Sucker Punch|Ice Beam|Dark Pulse"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Shield","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/76/VSHop_2.png/150px-VSHop_2.png","Grookey"],
 ["hop","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Hop","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Rillaboom.",16800,[
  ["Dubwool",69,"Steadfast",null,"Cotton Guard|Double Kick|Double-Edge|Headbutt"],
  ["Zacian (Crowned)",70,"Intrepid Sword","Rusted Sword","Crunch|Behemoth Blade|Swords Dance|Close Combat"],
  ["Rillaboom",70,"Overgrow",null,"Drum Beating|Slam|Knock Off|High Horsepower"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Shield","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/76/VSHop_2.png/150px-VSHop_2.png","Scorbunny"],
 ["hop","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Hop","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Cinderace.",16800,[
  ["Dubwool",69,"Steadfast",null,"Cotton Guard|Double Kick|Double-Edge|Headbutt"],
  ["Zacian (Crowned)",70,"Intrepid Sword","Rusted Sword","Crunch|Behemoth Blade|Swords Dance|Close Combat"],
  ["Cinderace",70,"Blaze",null,"Gunk Shot|Iron Head|Pyro Ball|Low Sweep"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Shield","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/76/VSHop_2.png/150px-VSHop_2.png","Sobble"],
 ["milo","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Milo","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Flapple.",11840,[
  ["Shiftry",72,"Early Bird",null,"Leaf Blade|Throat Chop|Body Slam|Fake Out"],
  ["Cherrim",73,"Flower Gift",null,"Sunny Day|Solar Beam|Dazzling Gleam|Weather Ball"],
  ["Flapple",74,"Ripen",null,"Grav Apple|Dragon Rush|Dragon Dance|Acrobatics"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Sword_2","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/3/34/VSMilo.png/150px-VSMilo.png",null],
 ["milo","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Milo","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Appletun.",11840,[
  ["Ludicolo",72,"Rain Dish",null,"Seed Bomb|Waterfall|Body Slam|Fake Out"],
  ["Cherrim",73,"Flower Gift",null,"Sunny Day|Solar Beam|Dazzling Gleam|Weather Ball"],
  ["Appletun",74,"Thick Fat",null,"Apple Acid|Dragon Pulse|Iron Defense|Recover"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Pokémon_Shield_2","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/3/34/VSMilo.png/150px-VSMilo.png",null],
 ["nessa","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Nessa","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Drednaw.",11840,[
  ["Golisopod",72,"Emergency Exit",null,"First Impression|Liquidation|Swords Dance|Shadow Claw"],
  ["Toxapex",73,"Merciless",null,"Baneful Bunker|Recover|Venoshock|Liquidation"],
  ["Drednaw",74,"Shell Armor",null,"Liquidation|Jaw Lock|Rock Tomb|Crunch"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Nessa","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/b/b9/VSNessa.png/150px-VSNessa.png",null],
 ["kabu","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Kabu","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Centiskorch.",11840,[
  ["Torkoal",72,"Drought",null,"Heat Crash|Stealth Rock|Body Press|Earthquake"],
  ["Arcanine",73,"Intimidate",null,"Extreme Speed|Flare Blitz|Play Rough|Iron Head"],
  ["Centiskorch",74,"Flash Fire",null,"Fire Lash|Lunge|Crunch|Power Whip"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Kabu","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/e/ef/VSKabu.png/150px-VSKabu.png",null],
 ["bea","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Bea","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Machamp.",11840,[
  ["Hawlucha",72,"Limber",null,"Flying Press|Swords Dance|High Jump Kick|Poison Jab"],
  ["Falinks",73,"Battle Armor",null,"No Retreat|Megahorn|Close Combat|Throat Chop"],
  ["Machamp",74,"Guts",null,"Fire Punch|Knock Off|Cross Chop|Ice Punch"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#BeaSw","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/5/57/VSBea.png/150px-VSBea.png",null],
 ["allister","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Allister","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Gengar.",11840,[
  ["Dusknoir",72,"Pressure",null,"Shadow Punch|Fire Punch|Ice Punch|Disable"],
  ["Cursola",73,"Weak Armor",null,"Hex|Strength Sap|Ancient Power|Amnesia"],
  ["Gengar",74,"Cursed Body",null,"Shadow Ball|Sludge Bomb|Dark Pulse|Hypnosis"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#AllisterSh","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/2/27/VSAllister.png/150px-VSAllister.png",null],
 ["bede","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Bede","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Hatterene.",11840,[
  ["Mawile",72,"Intimidate",null,"Iron Head|Fake Tears|Crunch|Play Rough"],
  ["Galarian Rapidash",73,"Pastel Veil",null,"Zen Headbutt|Smart Strike|Dazzling Gleam|Drill Run"],
  ["Hatterene",74,"Anticipation",null,"Psychic|Dazzling Gleam|Dark Pulse|Calm Mind"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Bede","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/0/06/VSBede_2.png/150px-VSBede_2.png",null],
 ["opal","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Opal","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Alcremie.",11200,[
  ["Galarian Weezing",68,"Levitate",null,"Venoshock|Protect|Strange Steam|Toxic"],
  ["Togekiss",69,"Hustle",null,"Air Slash|Dazzling Gleam|Reflect|Mystical Fire"],
  ["Alcremie",70,"Sweet Veil",null,"Draining Kiss|Acid Armor|Psychic|Decorate"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Opal","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/3/37/VSOpal.png/150px-VSOpal.png",null],
 ["gordie","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Gordie","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Coalossal.",11840,[
  ["Shuckle",72,"Contrary",null,"Sticky Web|Stealth Rock|Gastro Acid|Rock Tomb"],
  ["Tyranitar",73,"Sand Stream",null,"Crunch|Stone Edge|Body Press|Ice Punch"],
  ["Coalossal",74,"Steam Engine",null,"Tar Shot|Earthquake|Flare Blitz|Stone Edge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#GordieSw","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/6/6d/VSGordie.png/150px-VSGordie.png",null],
 ["melony","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Melony","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Lapras.",11840,[
  ["Mr. Rime",72,"Screen Cleaner",null,"Freeze-Dry|Psychic|Energy Ball|Nasty Plot"],
  ["Galarian Darmanitan",73,"Zen Mode",null,"Flare Blitz|Icicle Crash|Stone Edge|Earthquake"],
  ["Lapras",74,"Shell Armor",null,"Blizzard|Hydro Pump|Thunder|Life Dew"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#MelonySh","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/7e/VSMelony.png/150px-VSMelony.png",null],
 ["marnie","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Marnie","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Grimmsnarl.",11840,[
  ["Morpeko",73,"Hunger Switch",null,"Aura Wheel|Seed Bomb|Torment|Quick Attack"],
  ["Scrafty",72,"Shed Skin",null,"Ice Punch|Thunder Punch|Drain Punch|Crunch"],
  ["Grimmsnarl",74,"Prankster",null,"Spirit Break|Darkest Lariat|Bulk Up|Play Rough"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Marnie","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/d/df/VSMarnie_3.png/150px-VSMarnie_3.png",null],
 ["piers","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Piers","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner.",11840,[
  ["Skuntank",73,"Aftermath",null,"Sucker Punch|Screech|Toxic|Snarl"],
  ["Toxtricity",73,"Punk Rock",null,"Overdrive|Sludge Bomb|Taunt|Venom Drench"],
  ["Obstagoon",74,"Reckless",null,"Obstruct|Throat Chop|Counter|Shadow Claw"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Piers","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/77/VSPiers.png/150px-VSPiers.png",null],
 ["raihan","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Raihan","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Duraludon.",12160,[
  ["Flygon",75,"Levitate",null,"Sandstorm|Dragon Claw|Earthquake|Crunch"],
  ["Goodra",74,"Sap Sipper",null,"Life Dew|Thunder|Hydro Pump|Sludge Bomb"],
  ["Duraludon",76,"Light Metal",null,"Dragon Claw|Iron Head|Stone Edge|Body Press"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Raihan","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/7/70/VSRaihan.png/150px-VSRaihan.png",null],
 ["leon","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Leon","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Charizard.",19200,[
  ["Aegislash",80,"Stance Change",null,"King's Shield|Shadow Ball|Sacred Sword|Steel Beam"],
  ["Dragapult",78,"Clear Body",null,"Shadow Ball|Flamethrower|Thunderbolt|Draco Meteor"],
  ["Charizard",80,"Blaze",null,"Fire Blast|Air Slash|Solar Beam|Ancient Power"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Leon","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/d/da/VSLeon.png/150px-VSLeon.png",null],
 ["klara","the-crown-tundra-sword",100,"wyndon-stadium","Wyndon Stadium","Klara","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Dynamax: Galarian Slowbro.",11200,[
  ["Galarian Slowking",68,"Curious Medicine",null,"Scald|Eerie Spell|Power Gem|Blizzard"],
  ["Scolipede",69,"Poison Point",null,"Smart Strike|Poison Jab|Megahorn|Protect"],
  ["Galarian Slowbro",70,"Quick Draw",null,"Scald|Shell Side Arm|Focus Blast|Psychic"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#KlaraSw","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/1/14/VSKlara.png/150px-VSKlara.png",null],
 ["avery","the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Avery","Gym Leader","Galarian Star Tournament","Can be an opponent or partner. Dynamax: Galarian Slowking.",11200,[
  ["Galarian Slowbro",68,"Quick Draw",null,"Scald|Shell Side Arm|Focus Blast|Psychic"],
  ["Alakazam",69,"Synchronize",null,"Psychic|Shadow Ball|Tri Attack|Reflect"],
  ["Galarian Slowking",70,"Curious Medicine",null,"Scald|Eerie Spell|Power Gem|Blizzard"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#AverySh","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/9/94/VSAvery.png/150px-VSAvery.png",null],
 ["mustard","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Mustard","Dojo Master","Galarian Star Tournament (Tower of Darkness)","Can be an opponent or partner. Gigantamax: Urshifu (Rapid Strike).",32000,[
  ["Mienshao",80,"Inner Focus",null,"Fake Out|U-turn|Blaze Kick|Close Combat"],
  ["Kommo-o",80,"Soundproof",null,"Clanging Scales|Aura Sphere|Flash Cannon|Clangorous Soul"],
  ["Urshifu (Rapid Strike)",80,"Unseen Fist",null,"Surging Strikes|Close Combat|Poison Jab|Iron Head"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Mustard","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/9/9c/VSMustard_2.png/150px-VSMustard_2.png",null],
 ["mustard","the-crown-tundra-sword the-crown-tundra-shield",101,"wyndon-stadium","Wyndon Stadium","Mustard","Dojo Master","Galarian Star Tournament (Tower of Waters)","Can be an opponent or partner. Gigantamax: Urshifu (Single Strike).",32000,[
  ["Mienshao",80,"Inner Focus",null,"Fake Out|U-turn|Blaze Kick|Close Combat"],
  ["Kommo-o",80,"Soundproof",null,"Clanging Scales|Aura Sphere|Flash Cannon|Clangorous Soul"],
  ["Urshifu (Single Strike)",80,"Unseen Fist",null,"Wicked Blow|Close Combat|Poison Jab|Iron Head"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Mustard","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/9/9c/VSMustard_2.png/150px-VSMustard_2.png",null],
 ["peony","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Peony","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner. Gigantamax: Copperajah.",11840,[
  ["Perrserker",74,"Tough Claws",null,"U-turn|Iron Head|Seed Bomb|Throat Chop"],
  ["Aggron",74,"Sturdy",null,"Body Press|Stone Edge|Crunch|Iron Head"],
  ["Copperajah",74,"Sheer Force",null,"High Horsepower|Heavy Slam|Play Rough|Superpower"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Peony","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/d/d9/VSPeony.png/150px-VSPeony.png",null],
 ["sordward","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Sordward","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner.",13000,[
  ["Sirfetch'd",65,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Swords Dance"],
  ["Golisopod",65,"Emergency Exit",null,"First Impression|Liquidation|X-Scissor|Sucker Punch"],
  ["Bisharp",65,"Defiant",null,"Iron Head|Night Slash|Swords Dance|Stone Edge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Sordward","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/1/19/VSSordward.png/150px-VSSordward.png",null],
 ["shielbert","the-crown-tundra-sword the-crown-tundra-shield",100,"wyndon-stadium","Wyndon Stadium","Shielbert","Pokémon Trainer","Galarian Star Tournament","Can be an opponent or partner.",13000,[
  ["Sirfetch'd",65,"Steadfast",null,"Leaf Blade|Slam|Meteor Assault|Iron Defense"],
  ["Bronzong",65,"Levitate",null,"Light Screen|Extrasensory|Gyro Ball|Hypnosis"],
  ["Klinklang",65,"Plus",null,"Gear Grind|Shift Gear|Protect|Wild Charge"],
 ],"https://bulbapedia.bulbagarden.net/wiki/Galarian_Star_Tournament#Shielbert","https://www.serebii.net/swordshield/galarianstartournament.shtml","https://archives.bulbagarden.net/media/upload/thumb/d/d2/VSShielbert.png/150px-VSShielbert.png",null],
]).map(battle=>{
 const wins=partnerWins[battle.trainerKey];
 const partnership=wins===0?'Available as a partner when the tournament opens.':
  'Unlock as a partner after '+wins+' tournament '+(wins===1?'win.':'wins.');
 const battleAliases=battle.trainerKey==='piers'?['modern:sword:346','modern:shield:346']:undefined;
 return {...battle,condition:[tournamentAccess,partnership,battle.condition].join(' '),...(battleAliases?{battleAliases}:{})};
});
