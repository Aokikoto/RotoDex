import {publishedTrainerBattles} from './published-trainer-battles.js';

const locations={
 "sinnoh-route-212":["Sinnoh Route 212, Southern area","Sinnoh_Route_212#Trainers","212ばんどうろ_(シンオウ地方)#トレーナー_2"],
 "sinnoh-route-213":["Sinnoh Route 213","Sinnoh_Route_213#Trainers","213ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-219":["Sinnoh Route 219","Sinnoh_Route_219#Trainers","219ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-220":["Sinnoh Route 220","Sinnoh_Route_220#Trainers","220ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-221":["Sinnoh Route 221","Sinnoh_Route_221#Trainers","221ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-222":["Sinnoh Route 222, upper path","Sinnoh_Route_222#Trainers","222ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-223":["Sinnoh Route 223","Sinnoh_Route_223#Trainers","223ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-228":["Sinnoh Route 228","Sinnoh_Route_228#Trainers","228ばんどうろ_(シンオウ地方)#トレーナー"],
 "sinnoh-route-230":["Sinnoh Route 230","Sinnoh_Route_230#Trainers","230ばんどうろ_(シンオウ地方)#トレーナー"],
 "lost-tower":["Lost Tower, 2F","Lost_Tower#Trainers","ロストタワー#トレーナー"],
 "wayward-cave":["Wayward Cave, 1F","Wayward_Cave#Trainers","まよいのどうくつ#トレーナー"],
};

const teams=[
 ["sinnoh-route-212",[
  ["diamond pearl","fisherman-travis","Travis","Fisherman",1,"First Battle",null,544,[["Barboach",17,"Oblivious",null,"Mud Sport|Water Sport|Water Gun|Mud Bomb"],["Barboach",18,"Oblivious",null,"Amnesia|Water Sport|Water Gun|Mud Bomb"],["Shellos (West Sea)",20,"Sticky Hold",null,"Harden|Water Pulse|Hidden Power|Mud Bomb"],["Barboach",17,"Oblivious",null,"Mud Sport|Water Sport|Water Gun|Mud Bomb"]]],
  ["platinum","fisherman-travis","Travis","Fisherman",1,"First Battle",null,800,[["Barboach",24,"Oblivious",null,"Amnesia|Water Gun|Mud Bomb|Water Pulse"],["Barboach",25,"Oblivious",null,"Amnesia|Water Gun|Mud Bomb|Water Pulse"],["Barboach",25,"Oblivious",null,"Amnesia|Water Gun|Mud Bomb|Water Pulse"],["Gyarados",26,"Intimidate",null,"Thrash|Bite|Dragon Rage|Leer"]]],
  ["brilliant-diamond shining-pearl","fisherman-travis","Travis","Fisher",1,"First Battle",null,816,[["Barboach",17,"Oblivious",null,"Mud-Slap|Rest|Snore|Water Pulse"],["Barboach",18,"Oblivious",null,"Mud-Slap|Rest|Snore|Water Pulse"],["Shellos (West Sea)",20,"Storm Drain",null,"Mud-Slap|Harden|Recover|Water Pulse"],["Barboach",17,"Oblivious",null,"Mud-Slap|Rest|Snore|Water Pulse"]]],
 ]],
 ["sinnoh-route-213",[
  ["diamond pearl","tuber-jared","Jared","Tuber",1,"First Battle",null,80,[["Shellos (West Sea)",19,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Harden"],["Shellos (West Sea)",21,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Harden"],["Shellos (West Sea)",20,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Harden"]]],
  ["diamond pearl","tuber-jared","Jared","Tuber",2,"First Rematch","Rematch using the Vs. Seeker.",116,[["Shellos (West Sea)",28,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Rain Dance"],["Shellos (West Sea)",27,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Rain Dance"],["Shellos (West Sea)",29,"Sticky Hold",null,"Body Slam|Mud Bomb|Hidden Power|Rain Dance"]]],
  ["diamond pearl","tuber-jared","Jared","Tuber",3,"Second Rematch","Rematch using the Vs. Seeker.",204,[["Gastrodon (West Sea)",52,"Sticky Hold",null,"Body Slam|Muddy Water|Hidden Power|Rain Dance"],["Gastrodon (West Sea)",53,"Sticky Hold",null,"Body Slam|Muddy Water|Hidden Power|Rain Dance"],["Gastrodon (West Sea)",51,"Sticky Hold",null,"Body Slam|Muddy Water|Hidden Power|Rain Dance"]]],
  ["platinum","tuber-jared","Jared","Tuber",1,"First Battle",null,104,[["Shellos (East Sea)",25,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Rain Dance"],["Shellos (East Sea)",25,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Rain Dance"],["Shellos (West Sea)",26,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Rain Dance"]]],
  ["platinum","tuber-jared","Jared","Tuber",2,"First Rematch","Rematch using the Vs. Seeker.",128,[["Shellos (East Sea)",32,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"],["Shellos (East Sea)",32,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"],["Shellos (West Sea)",32,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"]]],
  ["platinum","tuber-jared","Jared","Tuber",3,"Second Rematch","Rematch using the Vs. Seeker.",204,[["Gastrodon (East Sea)",51,"Sticky Hold",null,"Hidden Power|Rain Dance|Body Slam|Muddy Water"],["Gastrodon (East Sea)",51,"Sticky Hold",null,"Hidden Power|Rain Dance|Body Slam|Muddy Water"],["Gastrodon (West Sea)",51,"Sticky Hold",null,"Hidden Power|Rain Dance|Body Slam|Muddy Water"]]],
  ["brilliant-diamond shining-pearl","tuber-jared","Jared","Tuber",1,"First Battle",null,320,[["Shellos (East Sea)",19,"Storm Drain",null,"Mud-Slap|Harden|Recover|Water Pulse"],["Shellos (East Sea)",21,"Storm Drain",null,"Harden|Recover|Water Pulse|Ancient Power"],["Shellos (West Sea)",20,"Storm Drain",null,"Harden|Recover|Water Pulse|Ancient Power"]]],
  ["brilliant-diamond shining-pearl","tuber-jared","Jared","Tuber",2,"First Rematch","Rematch using the Vs. Seeker.",348,[["Shellos (East Sea)",28,"Storm Drain",null,"Mud-Slap|Recover|Water Pulse|Ancient Power"],["Shellos (East Sea)",27,"Storm Drain",null,"Recover|Water Pulse|Ancient Power|Body Slam"],["Shellos (West Sea)",29,"Storm Drain",null,"Recover|Water Pulse|Ancient Power|Body Slam"]]],
  ["brilliant-diamond shining-pearl","tuber-jared","Jared","Tuber",3,"Second Rematch Onward","Rematch using the Vs. Seeker.",408,[["Gastrodon (East Sea)",52,"Storm Drain",null,"Mud-Slap|Recover|Water Pulse|Rain Dance"],["Gastrodon (East Sea)",53,"Storm Drain",null,"Recover|Ancient Power|Muddy Water|Earth Power"],["Gastrodon (West Sea)",51,"Storm Drain",null,"Recover|Body Slam|Muddy Water|Earth Power"]]],
 ]],
 ["sinnoh-route-219",[
  ["diamond pearl","tuber-trenton","Trenton","Tuber",1,"First Battle","Requires Surf. Tuber Mariel can join in a Double Battle.",116,[["Shellos (West Sea)",29,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"],["Shellos (West Sea)",29,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"]]],
  ["platinum","tuber-trenton","Trenton","Tuber",1,"First Battle","Requires Surf. Tuber Mariel can join in a Double Battle.",132,[["Shellos (West Sea)",31,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"],["Shellos (West Sea)",33,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"]]],
  ["brilliant-diamond shining-pearl","tuber-trenton","Trenton","Tuber",1,"First Battle","Requires Surf. Tuber Mariel can join in a Double Battle.",348,[["Shellos (West Sea)",29,"Storm Drain",null,"Mud-Slap|Harden|Recover|Water Pulse"],["Shellos (West Sea)",29,"Storm Drain",null,"Recover|Water Pulse|Ancient Power|Body Slam"]]],
 ]],
 ["sinnoh-route-220",[
  ["diamond pearl","swimmer-vincent","Vincent","Swimmer",1,"First Battle","Requires Surf.",464,[["Pelipper",29,"Keen Eye",null,"Mist|Water Pulse|Payback|Protect"],["Whiscash",29,"Oblivious",null,"Mud Bomb|Water Pulse|Magnitude|Amnesia"]]],
  ["platinum","swimmer-vincent","Vincent","Swimmer",1,"First Battle","Requires Surf.",528,[["Pelipper",33,"Keen Eye",null,"Protect|Water Pulse|Payback|Roost"],["Gastrodon (West Sea)",33,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"]]],
  ["brilliant-diamond shining-pearl","swimmer-vincent","Vincent","Swimmer",1,"First Battle","Requires Surf.",696,[["Pelipper",29,"Drizzle",null,"Air Slash|Water Pulse|Stockpile|Swallow"],["Whiscash",29,"Oblivious",null,"Tickle|Rest|Snore|Water Pulse"]]],
 ]],
 ["sinnoh-route-221",[
  ["diamond pearl","swimmer-dillon","Dillon","Swimmer",1,"First Battle","Requires Surf.",512,[["Shellos (West Sea)",30,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"],["Gastrodon (West Sea)",32,"Sticky Hold",null,"Mud Bomb|Hidden Power|Rain Dance|Body Slam"]]],
  ["platinum","swimmer-dillon","Dillon","Swimmer",1,"First Battle","Requires Surf.",528,[["Remoraid",33,"Hustle",null,"Bullet Seed|Water Pulse|BubbleBeam|Focus Energy"],["Floatzel",33,"Swift Swim",null,"Swift|Aqua Jet|Crunch|Agility"]]],
  ["brilliant-diamond shining-pearl","swimmer-dillon","Dillon","Swimmer",1,"First Battle","Requires Surf.",768,[["Shellos (West Sea)",30,"Storm Drain",null,"Mud-Slap|Harden|Recover|Water Pulse"],["Gastrodon (West Sea)",32,"Storm Drain",null,"Recover|Water Pulse|Ancient Power|Body Slam"]]],
 ]],
 ["sinnoh-route-222",[
  ["diamond pearl","sailor-luther","Luther","Sailor",1,"First Battle",null,1376,[["Feebas",37,"Swift Swim",null,"Splash|Tackle|Flail"],["Machoke",40,"Guts",null,"Vital Throw|Submission|Wake-Up Slap|Cross Chop"],["Gastrodon (West Sea)",43,"Sticky Hold",null,"Rain Dance|Hidden Power|Body Slam|Muddy Water"]]],
  ["platinum","sailor-luther","Luther","Sailor",1,"First Battle",null,1376,[["Wingull",41,"Keen Eye",null,"Quick Attack|Agility|Roost|Pursuit"],["Machoke",42,"Guts",null,"Vital Throw|Submission|Wake-Up Slap|Cross Chop"],["Gastrodon (West Sea)",43,"Sticky Hold",null,"Rain Dance|Hidden Power|Body Slam|Muddy Water"]]],
  ["brilliant-diamond shining-pearl","sailor-luther","Luther","Sailor",1,"First Battle",null,1548,[["Feebas",37,"Oblivious",null,"Splash|Tackle|Flail"],["Machoke",40,"No Guard",null,"Leer|Low Sweep|Knock Off|Dual Chop"],["Gastrodon (West Sea)",43,"Storm Drain",null,"Recover|Water Pulse|Ancient Power|Earth Power"]]],
 ]],
 ["sinnoh-route-223",[
  ["diamond pearl","sailor-zachariah","Zachariah","Sailor",1,"First Battle","Requires Surf.",1408,[["Pelipper",38,"Keen Eye",null,"Roost|Stockpile|Swallow|Spit Up"],["Machoke",38,"Guts",null,"Revenge|Vital Throw|Submission|Wake-Up Slap"],["Gastrodon (West Sea)",44,"Sticky Hold",null,"Hidden Power|Rain Dance|Body Slam|Muddy Water"]]],
  ["diamond pearl","sailor-zachariah","Zachariah","Sailor",2,"First Rematch","Rematch using the Vs. Seeker. Requires Surf.",1856,[["Pelipper",55,"Keen Eye",null,"Swallow|Spit Up|Fling|Tailwind"],["Machamp",58,"Guts",null,"Wake-Up Slap|Cross Chop|Scary Face|Dynamic Punch"],["Gastrodon (West Sea)",58,"Sticky Hold",null,"Rain Dance|Body Slam|Muddy Water|Recover"]]],
  ["platinum","sailor-zachariah","Zachariah","Sailor",1,"First Battle","Requires Surf.",1408,[["Pelipper",40,"Keen Eye",null,"Roost|Stockpile|Swallow|Spit Up"],["Machoke",42,"Guts",null,"Vital Throw|Submission|Wake-Up Slap|Cross Chop"],["Gastrodon (West Sea)",44,"Sticky Hold",null,"Hidden Power|Rain Dance|Body Slam|Muddy Water"]]],
  ["platinum","sailor-zachariah","Zachariah","Sailor",2,"First Rematch","Rematch using the Vs. Seeker. Requires Surf.",1856,[["Pelipper",56,"Keen Eye",null,"Swallow|Spit Up|Fling|Tailwind"],["Machamp",60,"Guts",null,"Wake-Up Slap|Cross Chop|Scary Face|Dynamic Punch"],["Gastrodon (West Sea)",58,"Sticky Hold",null,"Rain Dance|Body Slam|Muddy Water|Recover"]]],
  ["brilliant-diamond shining-pearl","sailor-zachariah","Zachariah","Sailor",1,"First Battle","Requires Surf.",1584,[["Pelipper",38,"Drizzle",null,"Air Slash|Tailwind|Water Pulse|Stockpile"],["Machoke",38,"No Guard",null,"Leer|Low Sweep|Knock Off|Dual Chop"],["Gastrodon (West Sea)",44,"Storm Drain",null,"Recover|Ancient Power|Muddy Water|Earth Power"]]],
  ["brilliant-diamond shining-pearl","sailor-zachariah","Zachariah","Sailor",2,"First Rematch Onward","Rematch using the Vs. Seeker. Requires Surf.",2088,[["Pelipper",55,"Drizzle",null,"Tailwind|Water Pulse|Roost|Hurricane"],["Machamp",58,"No Guard",null,"Knock Off|Dual Chop|Bulk Up|Dynamic Punch"],["Gastrodon (West Sea)",58,"Storm Drain",null,"Recover|Ancient Power|Muddy Water|Earth Power"]]],
 ]],
 ["sinnoh-route-228",[
  ["platinum","ace-trainer-moira","Moira","Ace Trainer",1,"First Battle",null,3420,[["Sandslash",56,"Sand Veil",null,"Slash|Gyro Ball|Dig|X-Scissor"],["Gastrodon (West Sea)",56,"Sticky Hold",null,"Muddy Water|Recover|Body Slam|Protect"],["Claydol",57,"Levitate",null,"Earthquake|Psychic|AncientPower|Cosmic Power"]]],
  ["platinum","ace-trainer-moira","Moira","Ace Trainer",2,"First Rematch Onward","Rematch using the Vs. Seeker.",3600,[["Sandslash",59,"Sand Veil",null,"Slash|Gyro Ball|Dig|X-Scissor"],["Gastrodon (West Sea)",59,"Sticky Hold",null,"Muddy Water|Recover|Body Slam|Protect"],["Claydol",60,"Levitate",null,"Earthquake|Psychic|AncientPower|Cosmic Power"]]],
 ]],
 ["sinnoh-route-230",[
  ["diamond pearl","swimmer-sam","Sam","Swimmer",1,"First Battle","Requires Surf. Swimmer Sophia can join in a Double Battle. Access from the Fight Area requires the National Pokédex and a visit to the Battle Tower.",816,[["Chinchou",51,"Volt Absorb",null,"Discharge|Aqua Ring|Hydro Pump|Charge"],["Lanturn",51,"Volt Absorb",null,"Discharge|Aqua Ring|BubbleBeam|Signal Beam"]]],
  ["platinum","swimmer-sam","Sam","Swimmer",1,"First Battle","Requires Surf. Swimmer Sophia can join in a Double Battle. Access from the Fight Area requires the National Pokédex and a visit to the Battle Frontier.",848,[["Sealeo",53,"Thick Fat",null,"Swagger|Rest|Snore|Blizzard"],["Gastrodon (West Sea)",53,"Sticky Hold",null,"Hidden Power|Rain Dance|Body Slam|Muddy Water"]]],
  ["brilliant-diamond shining-pearl","swimmer-sam","Sam","Swimmer",1,"First Battle","Requires Surf. Swimmer Sophia can join in a Double Battle. Access from the Fight Area requires the National Pokédex and a visit to the Battle Tower.",1020,[["Chinchou",51,"Water Absorb",null,"Discharge|Aqua Ring|Hydro Pump|Thunder Wave"],["Lanturn",51,"Water Absorb",null,"Discharge|Aqua Ring|Bubble Beam|Stockpile"]]],
 ]],
 ["lost-tower",[
  ["diamond pearl","youngster-oliver","Oliver","Youngster",1,"First Battle",null,256,[["Stunky",16,"Stench",null,"Fury Swipes|Poison Gas|Screech|Smokescreen"],["Kricketune",16,"Swarm",null,"Fury Cutter|Leech Life|Growl|Bide"],["Shellos (West Sea)",16,"Sticky Hold",null,"Water Pulse|Mud Bomb|Hidden Power|Harden"]]],
  ["platinum","youngster-oliver","Oliver","Youngster",1,"First Battle",null,336,[["Mothim",20,"Swarm",null,"Tackle|Bug Bite|Hidden Power|Protect"],["Barboach",19,"Oblivious",null,"Water Gun|Mud Bomb|Amnesia|Water Sport"],["Chatot",21,"Keen Eye",null,"Chatter|Mirror Move|Sing|Fury Attack"]]],
  ["brilliant-diamond shining-pearl","youngster-oliver","Oliver","Youngster",1,"First Battle",null,512,[["Stunky",16,"Stench",null,"Poison Gas|Acid Spray|Fury Swipes|Focus Energy"],["Kricketune",16,"Swarm",null,"Fury Cutter|Growl|Pound|Absorb"],["Shellos (West Sea)",16,"Storm Drain",null,"Mud-Slap|Harden|Recover|Water Pulse"]]],
 ]],
 ["wayward-cave",[
  ["diamond pearl","youngster-wayne","Wayne","Youngster",1,"First Battle","Lass Cassidy can join in a Double Battle. If Mira accompanies the player, it becomes a Multi Battle.",240,[["Bidoof",13,"Simple",null,"Growl|Tackle|Defense Curl|Rollout"],["Zubat",14,"Inner Focus",null,"Leech Life|Bite|Supersonic|Astonish"],["Aipom",15,"Run Away",null,"Sand-Attack|Baton Pass|Tickle|Astonish"]]],
  ["platinum","youngster-wayne","Wayne","Youngster",1,"First Battle","Lass Cassidy can join in a Double Battle. If Mira accompanies the player, it becomes a Multi Battle.",320,[["Staravia",17,"Intimidate",null,"Growl|Wing Attack|Quick Attack|Double Team"],["Ponyta",20,"Run Away",null,"Growl|Tail Whip|Ember|Stomp"],["Shellos (West Sea)",20,"Sticky Hold",null,"Harden|Mud Bomb|Hidden Power|Water Pulse"]]],
  ["brilliant-diamond shining-pearl","youngster-wayne","Wayne","Youngster",1,"First Battle","Lass Cassidy can join in a Double Battle. If Mira accompanies the player, it becomes a Multi Battle.",540,[["Bidoof",13,"Unaware",null,"Growl|Defense Curl|Rollout|Headbutt"],["Zubat",14,"Inner Focus",null,"Absorb|Supersonic|Astonish|Mean Look"],["Aipom",15,"Run Away",null,"Sand Attack|Astonish|Baton Pass|Tickle"]]],
 ]],
];

const pokewikiRoute230='https://www.pokewiki.de/index.php?title=Route_230_(Sinnoh)';
const pokewikiWaywardCave='https://www.pokewiki.de/Bizarre_H%C3%B6hle_%28Sinnoh%29?so=search';
export const sourcedSinnohWaterwayBattles=publishedTrainerBattles(teams.flatMap(([location,parties])=>{
 const [area,areaArticle,japaneseArticle]=locations[location];
 return parties.map(([games,key,name,role,order,kind,condition,reward,team])=>[
  key,games,order,location,area,name,role,kind,condition,reward,team,
  'https://bulbapedia.bulbagarden.net/wiki/'+areaArticle,
  'https://wiki.pokemonwiki.com/wiki/'+japaneseArticle,null,
 ]);
})).map(battle=>{
 if(battle.trainerKey==='youngster-wayne'&&battle.games.includes('platinum')){
  return {...battle,extraSources:[...battle.extraSources,pokewikiWaywardCave]};
 }
 if(battle.trainerKey==='swimmer-sam'&&battle.games.includes('brilliant-diamond')){
  return {...battle,extraSources:[...battle.extraSources,pokewikiRoute230,'https://www.serebii.net/pokearth/sinnoh/route230.shtml']};
 }
 return battle;
});
