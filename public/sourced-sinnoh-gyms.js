import {publishedTrainerBattles} from './published-trainer-battles.js';

const gyms={
 'hearthome-city':['Hearthome_Gym','ヨスガジム'],
 'eterna-city':['Eterna_Gym','ハクタイジム'],
};

// Published Gym Trainer teams. The floor labels come from the English area tables.
const parties=[
 ["diamond pearl",[
  ["youngster-donny","Donny","Youngster","hearthome-city","Hearthome Gym, 2F","Optional battle behind a wrong-answer door.",464,[["Gastly",27,"Levitate",null,"Confuse Ray|Curse|Sucker Punch|Night Shade"],["Haunter",29,"Levitate",null,"Confuse Ray|Spite|Sucker Punch|Shadow Punch"]]],
  ["lass-molly","Molly","Lass","hearthome-city","Hearthome Gym, 2F","Optional battle behind a wrong-answer door.",480,[["Misdreavus",30,"Levitate",null,"Confuse Ray|Psybeam|Pain Split"]]],
  ["camper-drew","Drew","Camper","hearthome-city","Hearthome Gym, 3F","Optional battle behind a wrong-answer door.",432,[["Gastly",27,"Levitate",null,"Confuse Ray|Sucker Punch|Payback"],["Gastly",27,"Levitate",null,"Confuse Ray|Sucker Punch|Night Shade"],["Gastly",27,"Levitate",null,"Confuse Ray|Night Shade|Payback"]]],
  ["picnicker-cheyenne","Cheyenne","Picnicker","hearthome-city","Hearthome Gym, 3F","Optional battle behind a wrong-answer door.",448,[["Drifloon",28,"Aftermath",null,"Stockpile|Spit Up|Swallow"],["Misdreavus",28,"Levitate",null,"Confuse Ray|Psybeam|Astonish"]]],
  ["school-kid-chance","Chance","School Kid","hearthome-city","Hearthome Gym, 4F","Optional battle behind a wrong-answer door.",600,[["Haunter",30,"Levitate",null,"Confuse Ray|Hypnosis|Sucker Punch|Shadow Punch"]]],
  ["school-kid-mackenzie","Mackenzie","School Kid","hearthome-city","Hearthome Gym, 4F","Optional battle behind a wrong-answer door.",560,[["Drifloon",28,"Aftermath",null,"Minimize|Astonish|Gust|Payback"],["Drifloon",28,"Aftermath",null,"Stockpile|Spit Up|Swallow"]]],
  ["ace-trainer-allen","Allen","Ace Trainer","hearthome-city","Hearthome Gym, 5F","Optional battle behind a wrong-answer door.",1800,[["Gastly",26,"Levitate",null,"Confuse Ray|Curse|Sucker Punch|Shadow Ball"],["Haunter",28,"Levitate",null,"Confuse Ray|Hypnosis|Sucker Punch|Shadow Ball"],["Gengar",30,"Levitate",null,"Confuse Ray|Curse|Mean Look|Shadow Ball"]]],
  ["ace-trainer-catherine","Catherine","Ace Trainer","hearthome-city","Hearthome Gym, 5F","Optional battle behind a wrong-answer door.",1800,[["Misdreavus",30,"Levitate",null,"Confuse Ray|Spite|Psybeam|Pain Split"],["Drifblim",30,"Aftermath",null,"Stockpile|Spit Up|Swallow|Payback"]]],
  ["lass-caroline","Caroline","Lass","eterna-city","Eterna Gym",null,240,[["Cherubi",15,"Chlorophyll",null,"Tackle|Leech Seed"],["Roselia",15,"Natural Cure",null,"Mega Drain|Poison Sting|Stun Spore"]]],
  ["aroma-lady-jenna","Jenna","Aroma Lady","eterna-city","Eterna Gym",null,480,[["Budew",13,"Natural Cure",null,"Absorb|Water Sport|Stun Spore"],["Budew",14,"Natural Cure",null,"Absorb|Water Sport|Stun Spore"],["Budew",15,"Natural Cure",null,"Absorb|Water Sport|Stun Spore"]]],
  ["aroma-lady-angela","Angela","Aroma Lady","eterna-city","Eterna Gym",null,544,[["Turtwig",17,"Overgrow",null,"Tackle|Razor Leaf"]]],
  ["beauty-lindsay","Lindsay","Beauty","eterna-city","Eterna Gym",null,952,[["Roselia",17,"Natural Cure",null,"Mega Drain|Poison Sting|Stun Spore"]]],
 ]],
 ["platinum",[
  ["youngster-donny","Donny","Youngster","hearthome-city","Hearthome Gym, second room",null,352,[["Gastly",20,"Levitate",null,"Confuse Ray|Curse|Night Shade|Sucker Punch"],["Drifloon",22,"Aftermath",null,"Stockpile|Spit Up|Swallow"]]],
  ["lass-molly","Molly","Lass","hearthome-city","Hearthome Gym, second room",null,368,[["Misdreavus",23,"Levitate",null,"Confuse Ray|Psybeam|Pain Split"]]],
  ["school-kid-chance","Chance","School Kid","hearthome-city","Hearthome Gym, third room","Can use an X Defense.",460,[["Gastly",23,"Levitate",null,"Confuse Ray|Hypnosis|Night Shade|Sucker Punch"]]],
  ["school-kid-mackenzie","Mackenzie","School Kid","hearthome-city","Hearthome Gym, third room","Can use a Super Potion.",420,[["Drifloon",21,"Aftermath",null,"Gust|Payback|Minimize|Astonish"],["Drifloon",21,"Aftermath",null,"Stockpile|Spit Up|Swallow"]]],
  ["ace-trainer-catherine","Catherine","Ace Trainer","hearthome-city","Hearthome Gym, third room",null,1440,[["Haunter",23,"Levitate",null,"Confuse Ray|Curse|Night Shade|Sucker Punch"],["Misdreavus",24,"Levitate",null,"Confuse Ray|Spite|Psybeam|Pain Split"]]],
  ["ace-trainer-allen","Allen","Ace Trainer","hearthome-city","Hearthome Gym, third room",null,1440,[["Gastly",21,"Levitate",null,"Confuse Ray|Curse|Night Shade|Sucker Punch"],["Gastly",22,"Levitate",null,"Confuse Ray|Hypnosis|Night Shade|Sucker Punch"],["Haunter",24,"Levitate",null,"Confuse Ray|Curse|Mean Look|Shadow Ball"]]],
  ["lass-caroline","Caroline","Lass","eterna-city","Eterna Gym",null,272,[["Cherubi",17,"Chlorophyll",null,"Tackle|Leech Seed"],["Roselia",17,"Natural Cure",null,"Mega Drain|Poison Sting|Stun Spore"]]],
  ["aroma-lady-jenna","Jenna","Aroma Lady","eterna-city","Eterna Gym",null,544,[["Budew",15,"Natural Cure",null,"Absorb|Water Sport|Stun Spore"],["Budew",16,"Natural Cure",null,"Absorb|Water Sport|Stun Spore"],["Budew",17,"Natural Cure",null,"Absorb|Water Sport|Stun Spore"]]],
  ["aroma-lady-angela","Angela","Aroma Lady","eterna-city","Eterna Gym",null,608,[["Roselia",19,"Natural Cure",null,"Mega Drain|Poison Sting|Stun Spore"]]],
 ]],
 ["brilliant-diamond shining-pearl",[
  ["youngster-donny","Donny","Youngster","hearthome-city","Hearthome Gym, 2F","Optional battle behind a wrong-answer door.",696,[["Gastly",27,"Levitate",null,"Lick|Mean Look|Payback|Hex"],["Haunter",29,"Levitate",null,"Shadow Punch|Lick|Mean Look|Hex"]]],
  ["lass-molly","Molly","Lass","hearthome-city","Hearthome Gym, 2F","Optional battle behind a wrong-answer door.",720,[["Misdreavus",30,"Levitate",null,"Confuse Ray|Mean Look|Shadow Ball|Nasty Plot"]]],
  ["camper-drew","Drew","Camper","hearthome-city","Hearthome Gym, 3F","Optional battle behind a wrong-answer door.",648,[["Gastly",27,"Levitate",null,"Hypnosis|Mean Look|Curse|Dream Eater"],["Gastly",27,"Levitate",null,"Hypnosis|Mean Look|Curse|Dream Eater"],["Gastly",27,"Levitate",null,"Hypnosis|Mean Look|Curse|Dream Eater"]]],
  ["picnicker-cheyenne","Cheyenne","Picnicker","hearthome-city","Hearthome Gym, 3F","Optional battle behind a wrong-answer door.",672,[["Drifloon",28,"Aftermath",null,"Gust|Stockpile|Swallow|Spit Up"],["Misdreavus",28,"Levitate",null,"Confuse Ray|Mean Look|Hex|Psybeam"]]],
  ["school-kid-chance","Chance","School Kid","hearthome-city","Hearthome Gym, 4F","Optional battle behind a wrong-answer door.",840,[["Haunter",30,"Levitate",null,"Confuse Ray|Sucker Punch|Shadow Ball|Dark Pulse"]]],
  ["school-kid-mackenzie","Mackenzie","School Kid","hearthome-city","Hearthome Gym, 4F","Optional battle behind a wrong-answer door.",784,[["Drifloon",28,"Aftermath",null,"Gust|Stockpile|Swallow|Spit Up"],["Drifloon",28,"Flare Boost",null,"Minimize|Focus Energy|Payback|Shadow Ball"]]],
  ["ace-trainer-allen","Allen","Ace Trainer","hearthome-city","Hearthome Gym, 5F","Optional battle behind a wrong-answer door.",2040,[["Gastly",26,"Levitate",null,"Mean Look|Payback|Hex|Toxic"],["Haunter",28,"Levitate",null,"Mean Look|Shadow Punch|Hex|Toxic"],["Gengar",30,"Cursed Body",null,"Mean Look|Night Shade|Hex|Toxic"]]],
  ["ace-trainer-catherine","Catherine","Ace Trainer","hearthome-city","Hearthome Gym, 5F","Optional battle behind a wrong-answer door.",2040,[["Misdreavus",30,"Levitate",null,"Growl|Confuse Ray|Hex|Trick Room"],["Drifblim",30,"Flare Boost",null,"Phantom Force|Strength Sap|Minimize|Fly"]]],
  ["lass-caroline","Caroline","Lass","eterna-city","Eterna Gym",null,540,[["Cherubi",15,"Chlorophyll",null,"Sunny Day|Morning Sun|Growth|Leafage"],["Roselia",15,"Leaf Guard",null,"Stun Spore|Mega Drain|Leech Seed"]]],
  ["aroma-lady-jenna","Jenna","Aroma Lady","eterna-city","Eterna Gym",null,780,[["Budew",14,"Poison Point",null,"Absorb|Stun Spore|Rest|Sleep Talk"],["Budew",13,"Poison Point",null,"Absorb|Stun Spore|Rest|Sleep Talk"],["Budew",15,"Poison Point",null,"Absorb|Stun Spore|Rest|Sleep Talk"]]],
  ["aroma-lady-angela","Angela","Aroma Lady","eterna-city","Eterna Gym",null,816,[["Turtwig",17,"Overgrow",null,"Tackle|Iron Tail|Bullet Seed"]]],
  ["beauty-lindsay","Lindsay","Beauty","eterna-city","Eterna Gym",null,1224,[["Roselia",17,"Poison Point",null,"Toxic|Leech Seed|Mega Drain"]]],
 ]],
];

const originalGymLeaders=[
 ['gardenia','diamond pearl',1,'eterna-city','Eterna Gym','Gardenia','Gym Leader','Gym Battle','After defeating all four Gym Trainers.',2640,[
  ['Cherubi',19,'Chlorophyll',null,'Grass Knot|Leech Seed|Safeguard|Growth'],
  ['Turtwig',19,'Overgrow',null,'Razor Leaf|Grass Knot|Withdraw|Reflect'],
  ['Roserade',22,'Natural Cure','Sitrus Berry','Magical Leaf|Grass Knot|Stun Spore|Poison Sting'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Eterna_Gym#Trainers','https://wiki.pokemonwiki.com/wiki/ハクタイジム#トレーナー',null],
 ['fantina','diamond pearl',1,'hearthome-city','Hearthome Gym','Fantina','Gym Leader','Gym Battle',null,4320,[
  ['Drifblim',32,'Aftermath',null,'Ominous Wind|Minimize|Gust|Astonish'],
  ['Gengar',34,'Levitate',null,'Confuse Ray|Shadow Claw|Poison Jab|Spite'],
  ['Mismagius',36,'Levitate','Sitrus Berry','Confuse Ray|Psybeam|Shadow Ball|Magical Leaf'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Hearthome_Gym#Trainers','https://wiki.pokemonwiki.com/wiki/ヨスガジム#トレーナー',null],
];

const gymTrainers=parties.flatMap(([games,rows])=>rows.map(
 ([trainer,name,role,city,location,condition,reward,team])=>[
  trainer,games,1,city,location,name,role,'Gym Trainer Battle',condition,reward,team,
  'https://bulbapedia.bulbagarden.net/wiki/'+gyms[city][0]+'#Trainers',
  'https://wiki.pokemonwiki.com/wiki/'+gyms[city][1]+'#トレーナー',null,
 ],
));
export const sourcedSinnohGymBattles=publishedTrainerBattles([...gymTrainers,...originalGymLeaders]);

const gymTrainerNames=new Map();
for(const {games,location,role,name,trainerKey} of sourcedSinnohGymBattles){
 for(const game of games)gymTrainerNames.set(game+'|'+location+'|'+role+' '+name,trainerKey);
}
export const sinnohGymTrainerKey=(game,area,title)=>{
 const city=area==='Hearthome Gym'?'Hearthome City':area==='Eterna Gym'?'Eterna City':area;
 const key=city==='Hearthome City'?'hearthome-city':city==='Eterna City'?'eterna-city':null;
 return key?gymTrainerNames.get(game+'|'+key+'|'+title):undefined;
};
