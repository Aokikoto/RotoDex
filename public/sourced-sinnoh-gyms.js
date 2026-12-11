import {publishedTrainerBattles} from './published-trainer-battles.js';

const gyms={
 'hearthome-city':['Hearthome_Gym','ヨスガジム'],
 'eterna-city':['Eterna_Gym','ハクタイジム'],
 'sunyshore-city':['Sunyshore_Gym','ナギサジム'],
 'snowpoint-city':['Snowpoint_Gym','キッサキジム'],
 'canalave-city':['Canalave_Gym','ミオジム'],
 'pastoria-city':['Pastoria_Gym','ノモセジム'],
 'veilstone-city':['Veilstone_Gym','トバリジム'],
 'oreburgh-city':['Oreburgh_Gym','クロガネジム'],
};

// Published Gym Trainer teams. The floor labels come from the English area tables.
const parties=[
 ["diamond pearl",[
  ["youngster-jonathon","Jonathon","Youngster","oreburgh-city","Oreburgh Gym",null,160,[["Geodude",10,"Rock Head",null,"Tackle|Defense Curl"]]],
  ["youngster-darius","Darius","Youngster","oreburgh-city","Oreburgh Gym",null,128,[["Geodude",8,"Rock Head",null,"Tackle|Defense Curl"],["Onix",8,"Rock Head",null,"Tackle|Rock Throw|Harden"]]],
  ["black-belt-darren","Darren","Black Belt","veilstone-city","Veilstone Gym",null,600,[["Machoke",25,"Guts",null,"Karate Chop|Foresight"],["Machop",25,"Guts",null,"Low Kick|Leer"],["Machoke",25,"Guts",null,"Seismic Toss|Foresight"]]],
  ["black-belt-jeffery","Jeffery","Black Belt","veilstone-city","Veilstone Gym",null,624,[["Machoke",26,"Guts",null,"Vital Throw|Leer|Foresight"],["Meditite",26,"Pure Power",null,"Force Palm|Calm Mind|Detect"]]],
  ["black-belt-rafael","Rafael","Black Belt","veilstone-city","Veilstone Gym",null,672,[["Meditite",28,"Pure Power",null,"Force Palm|Confusion|Meditate|Detect"]]],
  ["black-belt-colby","Colby","Black Belt","veilstone-city","Veilstone Gym",null,600,[["Machoke",25,"Guts",null,"Karate Chop|Leer"],["Machoke",25,"Guts",null,"Low Kick|Foresight"],["Machoke",25,"Guts",null,"Revenge|Leer"]]],
  ["tuber-jacky","Jacky","Tuber","pastoria-city","Pastoria Gym",null,104,[["Buizel",26,"Swift Swim",null,"Pursuit|Sonic Boom|Aqua Jet|Quick Attack"]]],
  ["fisherman-walter","Walter","Fisherman","pastoria-city","Pastoria Gym",null,832,[["Barboach",26,"Oblivious",null,"Water Pulse|Mud-Slap|Mud Bomb"]]],
  ["sailor-damian","Damian","Sailor","pastoria-city","Pastoria Gym",null,768,[["Wingull",24,"Keen Eye",null,"Water Pulse|Wing Attack|Supersonic"],["Wingull",24,"Keen Eye",null,"Water Pulse|Wing Attack|Supersonic"]]],
  ["tuber-caitlyn","Caitlyn","Tuber","pastoria-city","Pastoria Gym",null,96,[["Azurill",24,"Thick Fat",null,"Water Gun|Slam|Charm"],["Marill",24,"Thick Fat",null,"Bubble Beam|Rollout|Defense Curl|Aqua Ring"]]],
  ["fisherman-erick","Erick","Fisherman","pastoria-city","Pastoria Gym",null,768,[["Goldeen",22,"Swift Swim",null,"Water Pulse|Peck|Flail|Supersonic"],["Barboach",23,"Oblivious",null,"Water Pulse|Mud Sport|Mud Bomb"],["Gyarados",24,"Intimidate",null,"Bite|Thrash"]]],
  ["sailor-samson","Samson","Sailor","pastoria-city","Pastoria Gym",null,768,[["Shellos (West Sea)",24,"Sticky Hold",null,"Water Pulse|Mud Bomb|Rain Dance"],["Shellos (West Sea)",24,"Sticky Hold",null,"Water Pulse|Mud Bomb|Rain Dance"],["Wingull",24,"Keen Eye",null,"Water Pulse|Wing Attack|Supersonic"]]],
  ["black-belt-ricky","Ricky","Black Belt","canalave-city","Canalave Gym",null,792,[["Steelix",33,"Rock Head",null,"Screech|Double-Edge|Taunt|Torment"]]],
  ["worker-gary","Gary","Worker","canalave-city","Canalave Gym",null,1240,[["Onix",31,"Rock Head",null,"Slam|Iron Tail|Dig"]]],
  ["worker-jackson","Jackson","Worker","canalave-city","Canalave Gym",null,1120,[["Onix",28,"Rock Head",null,"Slam|Iron Tail|Dig"],["Onix",28,"Rock Head",null,"Slam|Iron Tail|Dig"],["Onix",28,"Rock Head",null,"Slam|Iron Tail|Dig"]]],
  ["ace-trainer-cesar","Cesar","Ace Trainer","canalave-city","Canalave Gym",null,1920,[["Skorupi",30,"Battle Armor",null,"Poison Sting|Iron Tail|Pin Missile|Acupressure"],["Steelix",32,"Rock Head",null,"Screech|Iron Tail|Rock Throw|Sandstorm"]]],
  ["worker-gerardo","Gerardo","Worker","canalave-city","Canalave Gym",null,1160,[["Onix",29,"Rock Head",null,"Slam|Iron Tail|Dig"],["Onix",29,"Rock Head",null,"Slam|Iron Tail|Dig"]]],
  ["black-belt-david","David","Black Belt","canalave-city","Canalave Gym",null,768,[["Onix",30,"Rock Head",null,"Screech|Iron Tail|Rock Throw|Sandstorm"],["Steelix",32,"Rock Head",null,"Screech|Slam|Rock Slide|Sandstorm"]]],
  ["ace-trainer-breanna","Breanna","Ace Trainer","canalave-city","Canalave Gym",null,1980,[["Azumarill",33,"Thick Fat",null,"Defense Curl|Iron Tail|Tail Whip|Attract"]]],
  ["ace-trainer-anton","Anton","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2340,[["Snover",39,"Snow Warning",null,"Swagger|Ice Shard|Wood Hammer"]]],
  ["ace-trainer-alicia","Alicia","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2220,[["Sneasel",37,"Inner Focus",null,"Leer|Screech|Icy Wind|Slash"],["Tentacruel",37,"Clear Body",null,"Barrier|Poison Jab|Water Pulse"]]],
  ["ace-trainer-savannah","Savannah","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2220,[["Pelipper",35,"Keen Eye",null,"Supersonic|Wing Attack|Water Pulse|Roost"],["Golduck",36,"Damp",null,"Disable|Screech|Water Pulse|Confusion"],["Steelix",37,"Rock Head",null,"Ice Fang|Screech|Harden|Rock Tomb"]]],
  ["ace-trainer-sergio","Sergio","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2220,[["Floatzel",37,"Swift Swim",null,"Ice Fang|Quick Attack|Aqua Jet|Crunch"],["Sneasel",37,"Inner Focus",null,"Faint Attack|Quick Attack|Icy Wind|Slash"]]],
  ["ace-trainer-brenna","Brenna","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2340,[["Snover",39,"Snow Warning",null,"Leer|Ice Shard|Wood Hammer"]]],
  ["ace-trainer-isaiah","Isaiah","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2340,[["Quagsire",39,"Damp",null,"Amnesia|Yawn|Water Pulse|Earthquake"]]],
  ["school-kid-tiera","Tiera","School Kid","sunyshore-city","Sunyshore Gym, first room",null,880,[["Pachirisu",44,"Run Away",null,"Sweet Kiss|Discharge|Super Fang|Last Resort"]]],
  ["guitarist-jerry","Jerry","Guitarist","sunyshore-city","Sunyshore Gym, second room",null,1056,[["Luxio",44,"Rivalry",null,"Leer|Crunch|Thunder Fang"]]],
  ["school-kid-forrest","Forrest","School Kid","sunyshore-city","Sunyshore Gym, second room",null,880,[["Mr. Mime",44,"Soundproof",null,"Thunderbolt|Energy Ball|Flash|Thunder Wave"]]],
  ["poke-kid-meghan","Meghan","Poké Kid","sunyshore-city","Sunyshore Gym, second room",null,328,[["Pikachu",41,"Static",null,"Thunderbolt|Discharge|Feint|Agility"],["Pikachu",41,"Static",null,"Thunderbolt|Discharge|Feint|Agility"],["Pikachu",41,"Static",null,"Thunderbolt|Discharge|Feint|Agility"],["Pikachu",41,"Static",null,"Thunderbolt|Discharge|Feint|Agility"]]],
  ["guitarist-lonnie","Lonnie","Guitarist","sunyshore-city","Sunyshore Gym, third room",null,1056,[["Raichu",44,"Static",null,"Thunderbolt|Quick Attack|Slam|Thunder Wave"]]],
  ["ace-trainer-destiny","Destiny","Ace Trainer","sunyshore-city","Sunyshore Gym, third room",null,2640,[["Kadabra",44,"Synchronize",null,"Disable|Reflect|Recover|Psychic"],["Raichu",44,"Static",null,"Thunderbolt|Light Screen|Dig|Thunder Wave"]]],
  ["guitarist-preston","Preston","Guitarist","sunyshore-city","Sunyshore Gym, third room",null,1008,[["Luxio",42,"Rivalry",null,"Leer|Crunch|Thunder Fang"],["Bibarel",42,"Simple",null,"Thunderbolt|Water Pulse|Super Fang|Thunder Wave"]]],
  ["ace-trainer-zachery","Zachery","Ace Trainer","sunyshore-city","Sunyshore Gym, third room",null,2640,[["Steelix",44,"Rock Head",null,"Harden|Screech|Thunder Fang|Rock Throw"],["Medicham",44,"Pure Power",null,"Thunder Punch|Meditate|Detect"]]],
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
  ["youngster-jonathon","Jonathon","Youngster","oreburgh-city","Oreburgh Gym",null,176,[["Geodude",11,"Rock Head",null,"Tackle|Defense Curl"]]],
  ["youngster-darius","Darius","Youngster","oreburgh-city","Oreburgh Gym",null,144,[["Geodude",9,"Rock Head",null,"Tackle|Defense Curl"],["Onix",9,"Rock Head",null,"Tackle|Rock Throw|Harden"]]],
  ["black-belt-colby","Colby","Black Belt","veilstone-city","Veilstone Gym",null,648,[["Machoke",23,"Guts",null,"Karate Chop|Leer|Foresight"],["Machoke",25,"Guts",null,"Low Kick|Foresight"],["Machoke",27,"Guts",null,"Submission|Leer|Foresight"]]],
  ["black-belt-darren","Darren","Black Belt","veilstone-city","Veilstone Gym",null,600,[["Machop",25,"Guts",null,"Karate Chop|Foresight"],["Machoke",25,"Guts",null,"Karate Chop|Foresight"],["Meditite",25,"Pure Power",null,"Force Palm|Confusion"]]],
  ["black-belt-rafael","Rafael","Black Belt","veilstone-city","Veilstone Gym",null,624,[["Croagunk",26,"Anticipation",null,"Faint Attack|Swagger|Revenge"],["Machoke",26,"Guts",null,"Karate Chop|Foresight"]]],
  ["black-belt-jeffery","Jeffery","Black Belt","veilstone-city","Veilstone Gym",null,672,[["Heracross",28,"Swarm",null,"Brick Break|Aerial Ace|Leer"]]],
  ["tuber-jacky","Jacky","Tuber","pastoria-city","Pastoria Gym",null,128,[["Bibarel",32,"Simple",null,"Rollout|Water Gun|Hyper Fang|Yawn"]]],
  ["fisherman-walter","Walter","Fisherman","pastoria-city","Pastoria Gym",null,1056,[["Whiscash",33,"Oblivious",null,"Water Pulse|Magnitude"]]],
  ["sailor-damian","Damian","Sailor","pastoria-city","Pastoria Gym",null,992,[["Wingull",31,"Keen Eye",null,"Water Pulse|Wing Attack|Quick Attack"],["Pelipper",31,"Keen Eye",null,"Water Pulse|Wing Attack|Quick Attack"]]],
  ["tuber-caitlyn","Caitlyn","Tuber","pastoria-city","Pastoria Gym",null,124,[["Azurill",27,"Thick Fat",null,"Charm|Slam|Water Gun"],["Marill",29,"Thick Fat",null,"Rollout|Bubble Beam|Aqua Ring|Defense Curl"],["Azumarill",31,"Thick Fat",null,"Rollout|Bubble Beam|Aqua Ring|Double-Edge"]]],
  ["fisherman-erick","Erick","Fisherman","pastoria-city","Pastoria Gym",null,992,[["Goldeen",28,"Swift Swim",null,"Water Pulse|Peck|Supersonic|Flail"],["Seaking",31,"Swift Swim",null,"Water Pulse|Fury Attack|Supersonic|Flail"],["Gyarados",31,"Intimidate",null,"Thrash|Bite"]]],
  ["sailor-samson","Samson","Sailor","pastoria-city","Pastoria Gym",null,992,[["Wingull",29,"Keen Eye",null,"Water Pulse|Wing Attack|Supersonic"],["Shellos (West Sea)",30,"Sticky Hold",null,"Water Pulse|Mud Bomb|Rain Dance"],["Golduck",31,"Damp",null,"Water Pulse|Confusion|Fury Swipes"]]],
  ["black-belt-ricky","Ricky","Black Belt","canalave-city","Canalave Gym",null,912,[["Steelix",38,"Rock Head",null,"Iron Tail|Screech|Torment|Taunt"]]],
  ["worker-gary","Gary","Worker","canalave-city","Canalave Gym",null,1480,[["Magnemite",37,"Magnet Pull",null,"Spark|Magnet Bomb"]]],
  ["worker-jackson","Jackson","Worker","canalave-city","Canalave Gym",null,1360,[["Magnemite",34,"Magnet Pull",null,"Spark|Magnet Bomb|Thunder Wave"],["Magnemite",34,"Magnet Pull",null,"Spark|Magnet Bomb|Thunder Wave"],["Magnemite",34,"Magnet Pull",null,"Spark|Magnet Bomb|Thunder Wave"]]],
  ["ace-trainer-cesar","Cesar","Ace Trainer","canalave-city","Canalave Gym",null,2400,[["Scizor",40,"Swarm",null,"Pursuit|Metal Claw|Slash|X-Scissor"]]],
  ["worker-gerardo","Gerardo","Worker","canalave-city","Canalave Gym",null,1400,[["Magnemite",35,"Magnet Pull",null,"Spark|Magnet Bomb|Supersonic"],["Magnemite",35,"Magnet Pull",null,"Spark|Magnet Bomb|Thunder Wave"]]],
  ["black-belt-david","David","Black Belt","canalave-city","Canalave Gym",null,888,[["Steelix",35,"Rock Head",null,"Iron Tail|Screech|Sandstorm|Rock Slide"],["Steelix",37,"Rock Head",null,"Iron Tail|Screech|Sandstorm|Rock Slide"]]],
  ["ace-trainer-breanna","Breanna","Ace Trainer","canalave-city","Canalave Gym",null,2280,[["Bronzor",36,"Levitate",null,"Extrasensory|Gyro Ball|Confuse Ray"],["Bronzor",35,"Levitate",null,"Extrasensory|Gyro Ball|Confuse Ray"],["Bronzor",38,"Levitate",null,"Extrasensory|Gyro Ball|Confuse Ray"]]],
  ["ace-trainer-anton","Anton","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2640,[["Glalie",44,"Inner Focus",null,"Crunch|Ice Beam"]]],
  ["ace-trainer-alicia","Alicia","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2580,[["Sneasel",40,"Inner Focus",null,"Screech|Faint Attack|Slash|Icy Wind"],["Sneasel",43,"Inner Focus",null,"Screech|Faint Attack|Slash|Icy Wind"]]],
  ["ace-trainer-savannah","Savannah","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2520,[["Snorunt",39,"Inner Focus",null,"Crunch|Hail|Ice Fang|Protect"],["Snorunt",40,"Inner Focus",null,"Crunch|Hail|Ice Fang|Protect"],["Glalie",42,"Inner Focus",null,"Crunch|Hail|Ice Fang|Protect"]]],
  ["ace-trainer-sergio","Sergio","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2520,[["Snover",41,"Snow Warning",null,"Swagger|Wood Hammer|Ice Shard|Icy Wind"],["Sneasel",42,"Inner Focus",null,"Quick Attack|Faint Attack|Slash|Icy Wind"]]],
  ["ace-trainer-brenna","Brenna","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2460,[["Sneasel",40,"Inner Focus",null,"Quick Attack|Faint Attack|Slash|Ice Shard"],["Snorunt",40,"Inner Focus",null,"Crunch|Hail|Ice Fang"],["Snover",41,"Snow Warning",null,"Grass Whistle|Ingrain|Wood Hammer|Ice Shard"]]],
  ["ace-trainer-isaiah","Isaiah","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2640,[["Piloswine",44,"Oblivious",null,"Ancient Power|Fury Attack|Ice Fang|Earthquake"]]],
  ["school-kid-tiera","Tiera","School Kid","sunyshore-city","Sunyshore Gym, first room","Can use a Hyper Potion.",940,[["Pachirisu",47,"Run Away",null,"Sweet Kiss|Discharge|Super Fang|Last Resort"]]],
  ["school-kid-forrest","Forrest","School Kid","sunyshore-city","Sunyshore Gym, second room","Can use an X Speed.",940,[["Magneton",47,"Magnet Pull",null,"Thunderbolt|Tri Attack|Mirror Shot"]]],
  ["guitarist-jerry","Jerry","Guitarist","sunyshore-city","Sunyshore Gym, second room",null,1056,[["Magnemite",44,"Magnet Pull",null,"Magnet Bomb|Discharge|Mirror Shot|Screech"],["Luxio",44,"Rivalry",null,"Swagger|Crunch|Thunder Fang|Scary Face"],["Luxio",44,"Rivalry",null,"Swagger|Crunch|Thunder Fang|Scary Face"]]],
  ["poke-kid-meghan","Meghan","Poké Kid","sunyshore-city","Sunyshore Gym, second room",null,336,[["Pikachu",42,"Static",null,"Feint|Discharge|Agility|Light Screen"],["Pikachu",42,"Static",null,"Feint|Discharge|Agility|Light Screen"],["Pikachu",42,"Static",null,"Feint|Discharge|Agility|Light Screen"],["Pikachu",42,"Static",null,"Feint|Discharge|Agility|Light Screen"]]],
  ["guitarist-lonnie","Lonnie","Guitarist","sunyshore-city","Sunyshore Gym, third room",null,1128,[["Raichu",47,"Static",null,"Thunderbolt|Quick Attack|Thunder Wave|Slam"]]],
  ["ace-trainer-destiny","Destiny","Ace Trainer","sunyshore-city","Sunyshore Gym, third room",null,2880,[["Electabuzz",47,"Static",null,"Thunderbolt|Quick Attack|Iron Tail|Shock Wave"],["Raichu",48,"Static",null,"Thunderbolt|Dig|Thunder Wave|Light Screen"]]],
  ["guitarist-preston","Preston","Guitarist","sunyshore-city","Sunyshore Gym, third room",null,1080,[["Luxio",45,"Rivalry",null,"Swagger|Crunch|Thunder Fang|Scary Face"],["Luxio",45,"Rivalry",null,"Swagger|Crunch|Thunder Fang|Scary Face"]]],
  ["ace-trainer-zachery","Zachery","Ace Trainer","sunyshore-city","Sunyshore Gym, third room",null,2880,[["Electabuzz",47,"Static",null,"Thunderbolt|Quick Attack|Iron Tail|Shock Wave"],["Magneton",48,"Magnet Pull",null,"Thunderbolt|Tri Attack|Mirror Shot"]]],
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
  ["youngster-jonathon","Jonathon","Youngster","oreburgh-city","Oreburgh Gym",null,440,[["Geodude",10,"Rock Head",null,"Tackle|Defense Curl|Rollout"]]],
  ["youngster-darius","Darius","Youngster","oreburgh-city","Oreburgh Gym",null,416,[["Geodude",8,"Rock Head",null,"Tackle|Defense Curl"],["Onix",8,"Rock Head",null,"Tackle|Harden|Bind|Smack Down"]]],
  ["black-belt-darren","Darren","Black Belt","veilstone-city","Veilstone Gym",null,900,[["Machoke",25,"Guts",null,"Leer|Scary Face|Vital Throw|Poison Jab"],["Machop",25,"Guts",null,"Low Kick|Vital Throw|Thief|Fling"],["Machoke",25,"Guts",null,"Low Kick|Leer|Vital Throw|Poison Jab"]]],
  ["black-belt-jeffery","Jeffery","Black Belt","veilstone-city","Veilstone Gym",null,832,[["Machoke",26,"Guts",null,"Leer|Low Sweep|Knock Off|Rock Tomb"],["Meditite",26,"Pure Power",null,"Detect|Feint|Force Palm|Rock Slide"]]],
  ["black-belt-rafael","Rafael","Black Belt","veilstone-city","Veilstone Gym",null,896,[["Meditite",28,"Pure Power",null,"Low Kick|Force Palm|Mind Reader|High Jump Kick"]]],
  ["black-belt-colby","Colby","Black Belt","veilstone-city","Veilstone Gym",null,900,[["Machoke",25,"Guts",null,"Leer|Revenge|Knock Off|Bulldoze"],["Machoke",25,"Guts",null,"Leer|Revenge|Dig|Bulk Up"],["Machoke",25,"Guts",null,"Leer|Revenge|Earthquake|Bulk Up"]]],
  ["tuber-jacky","Jacky","Tuber","pastoria-city","Pastoria Gym",null,312,[["Buizel",26,"Water Veil",null,"Tail Whip|Bite|Aqua Jet|Iron Tail"]]],
  ["fisherman-walter","Walter","Fisher","pastoria-city","Pastoria Gym",null,1040,[["Barboach",26,"Oblivious",null,"Mud-Slap|Water Pulse|Aqua Tail|Bulldoze"]]],
  ["sailor-damian","Damian","Sailor","pastoria-city","Pastoria Gym",null,1056,[["Wingull",24,"Keen Eye",null,"Growl|Water Pulse|Roost|Pluck"],["Wingull",24,"Keen Eye",null,"Quick Attack|Water Pulse|Steel Wing|Aerial Ace"]]],
  ["tuber-caitlyn","Caitlyn","Tuber","pastoria-city","Pastoria Gym",null,384,[["Azurill",24,"Sap Sipper",null,"Tail Whip|Charm|Bubble Beam|Light Screen"],["Marill",24,"Huge Power",null,"Aqua Tail|Play Rough|Aqua Ring|Brick Break"]]],
  ["fisherman-erick","Erick","Fisher","pastoria-city","Pastoria Gym",null,1056,[["Goldeen",22,"Water Veil",null,"Peck|Water Pulse|Rain Dance|Poison Jab"],["Barboach",23,"Hydration",null,"Mud-Slap|Water Pulse|Rock Tomb|Bulldoze"],["Gyarados",24,"Intimidate",null,"Whirlpool|Scary Face|Substitute|Scald"]]],
  ["sailor-samson","Samson","Sailor","pastoria-city","Pastoria Gym",null,1056,[["Shellos (West Sea)",24,"Storm Drain",null,"Mud-Slap|Recover|Water Pulse|Rain Dance"],["Wingull",24,"Hydration",null,"Water Pulse|Rain Dance|U-turn|Roost"],["Shellos (East Sea)",24,"Storm Drain",null,"Mud-Slap|Harden|Recover|Water Pulse"]]],
  ["black-belt-ricky","Ricky","Black Belt","canalave-city","Canalave Gym",null,1056,[["Steelix",33,"Sturdy",null,"Thunder Fang|Ice Fang|Iron Tail|Bulldoze"]]],
  ["worker-gary","Gary","Worker","canalave-city","Canalave Gym",null,1488,[["Onix",31,"Rock Head",null,"Smack Down|Iron Tail|Payback|Bulldoze"]]],
  ["worker-jackson","Jackson","Worker","canalave-city","Canalave Gym, 2F",null,1344,[["Onix",28,"Rock Head",null,"Smack Down|Sand Tomb|Iron Tail|Sandstorm"],["Onix",28,"Rock Head",null,"Screech|Iron Tail|Rock Tomb|Bulldoze"],["Onix",28,"Rock Head",null,"Screech|Iron Tail|Rock Tomb|Bulldoze"]]],
  ["ace-trainer-cesar","Cesar","Ace Trainer","canalave-city","Canalave Gym",null,2176,[["Skorupi",30,"Battle Armor",null,"Bite|Pin Missile|Toxic|Iron Tail"],["Steelix",32,"Rock Head",null,"Thunder Fang|Ice Fang|Curse|Iron Tail"]]],
  ["worker-gerardo","Gerardo","Worker","canalave-city","Canalave Gym, 3F",null,1392,[["Onix",29,"Rock Head",null,"Smack Down|Iron Tail|Sandstorm|Bulldoze"],["Onix",29,"Rock Head",null,"Rock Tomb|Rest|Sleep Talk|Iron Tail"]]],
  ["black-belt-david","David","Black Belt","canalave-city","Canalave Gym, 3F",null,1024,[["Onix",30,"Rock Head",null,"Screech|Sandstorm|Rock Tomb|Bulldoze"],["Steelix",32,"Rock Head",null,"Thunder Fang|Ice Fang|Autotomize|Dig"]]],
  ["ace-trainer-breanna","Breanna","Ace Trainer","canalave-city","Canalave Gym, 2F",null,2244,[["Azumarill",33,"Huge Power",null,"Play Rough|Iron Tail|Bulldoze|Waterfall"]]],
  ["ace-trainer-anton","Anton","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2496,[["Snover",39,"Snow Warning",null,"Ice Shard|Razor Leaf|Water Pulse|Blizzard"]]],
  ["ace-trainer-alicia","Alicia","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2516,[["Sneasel",37,"Inner Focus",null,"Metal Claw|Icy Wind|Hone Claws|Attract"],["Tentacruel",37,"Clear Body",null,"Bubble Beam|Acid Armor|Ice Beam|Sludge Bomb"]]],
  ["ace-trainer-savannah","Savannah","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2516,[["Pelipper",35,"Drizzle",null,"Tailwind|Wing Attack|Water Pulse|Ice Beam"],["Golduck",36,"Damp",null,"Aqua Jet|Zen Headbutt|Ice Beam|Dig"],["Steelix",37,"Sturdy",null,"Ice Fang|Screech|Iron Tail|Bulldoze"]]],
  ["ace-trainer-sergio","Sergio","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2516,[["Floatzel",37,"Swift Swim",null,"Ice Fang|Crunch|Tail Whip|Aqua Jet"],["Sneasel",37,"Inner Focus",null,"Metal Claw|Icy Wind|Hone Claws|Aerial Ace"]]],
  ["ace-trainer-brenna","Brenna","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2496,[["Snover",39,"Snow Warning",null,"Ice Shard|Razor Leaf|Icy Wind|Ingrain"]]],
  ["ace-trainer-isaiah","Isaiah","Ace Trainer","snowpoint-city","Snowpoint Gym",null,2496,[["Quagsire",39,"Damp",null,"Yawn|Muddy Water|Ice Beam|Bulldoze"]]],
  ["school-kid-tiera","Tiera","School Kid","sunyshore-city","Sunyshore Gym, first room",null,1056,[["Pachirisu",44,"Pickup",null,"Charm|Spark|Nuzzle|Dig"]]],
  ["guitarist-jerry","Jerry","Guitarist","sunyshore-city","Sunyshore Gym, second room",null,1232,[["Luxio",44,"Intimidate",null,"Leer|Bite|Spark|Iron Tail"]]],
  ["school-kid-forrest","Forrest","School Kid","sunyshore-city","Sunyshore Gym, second room",null,1056,[["Mr. Mime",44,"Filter",null,"Reflect|Dazzling Gleam|Thunderbolt|Energy Ball"]]],
  ["poke-kid-meghan","Meghan","Poké Kid","sunyshore-city","Sunyshore Gym, second room",null,492,[["Pikachu",41,"Static",null,"Nuzzle|Charm|Spark|Light Screen"],["Pikachu",41,"Static",null,"Charm|Double Team|Spark|Light Screen"],["Pikachu",41,"Static",null,"Charm|Electro Ball|Agility|Light Screen"],["Pikachu",41,"Static",null,"Charm|Nasty Plot|Thunderbolt|Light Screen"]]],
  ["guitarist-lonnie","Lonnie","Guitarist","sunyshore-city","Sunyshore Gym, third room",null,1232,[["Raichu",44,"Static",null,"Thunder Punch|Thunder Wave|Thunderbolt|Quick Attack"]]],
  ["ace-trainer-destiny","Destiny","Ace Trainer","sunyshore-city","Sunyshore Gym, third room",null,2816,[["Kadabra",44,"Inner Focus",null,"Reflect|Psychic|Shock Wave|Energy Ball"],["Raichu",44,"Static",null,"Thunder Punch|Thunderbolt|Light Screen|Quick Attack"]]],
  ["guitarist-preston","Preston","Guitarist","sunyshore-city","Sunyshore Gym, third room",null,1176,[["Luxio",42,"Intimidate",null,"Bite|Volt Switch|Thunder Wave|Iron Tail"],["Bibarel",42,"Simple",null,"Yawn|Thunderbolt|Bulldoze|Waterfall"]]],
  ["ace-trainer-zachery","Zachery","Ace Trainer","sunyshore-city","Sunyshore Gym, third room",null,2816,[["Steelix",44,"Sturdy",null,"Thunder Fang|Screech|Iron Tail|Bulldoze"],["Medicham",44,"Pure Power",null,"Zen Headbutt|Thunder Punch|Reversal|Rock Tomb"]]],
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
 ["roark","diamond pearl",1,"oreburgh-city","Oreburgh Gym","Roark","Gym Leader","Gym Battle",null,1680,[["Geodude",12,"Rock Head",null,"Rock Throw|Stealth Rock"],["Onix",12,"Rock Head",null,"Rock Throw|Screech|Stealth Rock"],["Cranidos",14,"Mold Breaker",null,"Headbutt|Leer|Pursuit"]],"https://bulbapedia.bulbagarden.net/wiki/Oreburgh_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/クロガネジム#トレーナー",null],
 ["roark","platinum",1,"oreburgh-city","Oreburgh Gym","Roark","Gym Leader","Gym Battle",null,1680,[["Geodude",12,"Rock Head",null,"Rock Throw|Stealth Rock"],["Onix",12,"Rock Head",null,"Rock Throw|Screech|Stealth Rock"],["Cranidos",14,"Mold Breaker",null,"Headbutt|Leer|Pursuit"]],"https://bulbapedia.bulbagarden.net/wiki/Oreburgh_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/クロガネジム#トレーナー",null],
 ["maylene","diamond pearl",1,"veilstone-city","Veilstone Gym","Maylene","Gym Leader","Gym Battle",null,3600,[["Meditite",27,"Pure Power",null,"Drain Punch|Confusion|Detect|Meditate"],["Machoke",27,"Guts",null,"Brick Break|Leer|Foresight|Rock Tomb"],["Lucario",30,"Steadfast","Sitrus Berry","Drain Punch|Metal Claw|Bone Rush|Force Palm"]],"https://bulbapedia.bulbagarden.net/wiki/Veilstone_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/トバリジム#トレーナー",null],
 ["maylene","platinum",1,"veilstone-city","Veilstone Gym","Maylene","Gym Leader","Gym Battle",null,3840,[["Meditite",28,"Pure Power",null,"Drain Punch|Confusion|Fake Out|Rock Tomb"],["Machoke",29,"Guts",null,"Karate Chop|Strength|Focus Energy|Rock Tomb"],["Lucario",32,"Steadfast",null,"Drain Punch|Metal Claw|Bone Rush|Force Palm"]],"https://bulbapedia.bulbagarden.net/wiki/Veilstone_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/トバリジム#トレーナー",null],
 ["crasher-wake","diamond pearl",1,"pastoria-city","Pastoria Gym","Crasher Wake","Gym Leader","Gym Battle",null,3600,[["Gyarados",27,"Intimidate",null,"Brine|Dragon Rage|Bite|Swagger"],["Quagsire",27,"Damp",null,"Slam|Mud Bomb|Mud Sport|Tail Whip"],["Floatzel",30,"Swift Swim","Sitrus Berry","Brine|Ice Fang|Pursuit|Swift"]],"https://bulbapedia.bulbagarden.net/wiki/Pastoria_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/ノモセジム#トレーナー",null],
 ["crasher-wake","platinum",1,"pastoria-city","Pastoria Gym","Crasher Wake","Gym Leader","Gym Battle",null,4440,[["Gyarados",33,"Intimidate",null,"Brine|Waterfall|Bite|Twister"],["Quagsire",34,"Damp",null,"Rock Tomb|Water Pulse|Mud Shot|Yawn"],["Floatzel",37,"Swift Swim","Sitrus Berry","Brine|Ice Fang|Crunch|Aqua Jet"]],"https://bulbapedia.bulbagarden.net/wiki/Pastoria_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/ノモセジム#トレーナー",null],
 ["byron","diamond pearl",1,"canalave-city","Canalave Gym","Byron","Gym Leader","Gym Battle",null,4680,[["Bronzor",36,"Levitate",null,"Flash Cannon|Extrasensory|Confuse Ray|Hypnosis"],["Steelix",36,"Sturdy",null,"Gyro Ball|DragonBreath|Ice Fang|Sandstorm"],["Bastiodon",39,"Sturdy","Chesto Berry","Flash Cannon|AncientPower|Iron Defense|Rest"]],"https://bulbapedia.bulbagarden.net/wiki/Canalave_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/ミオジム#トレーナー",null],
 ["byron","platinum",1,"canalave-city","Canalave Gym","Byron","Gym Leader","Gym Battle",null,4920,[["Magneton",37,"Magnet Pull",null,"Flash Cannon|Thunderbolt|Tri Attack|Metal Sound"],["Steelix",38,"Rock Head",null,"Flash Cannon|Earthquake|Ice Fang|Sandstorm"],["Bastiodon",41,"Sturdy","Sitrus Berry","Metal Burst|Stone Edge|Iron Defense|Taunt"]],"https://bulbapedia.bulbagarden.net/wiki/Canalave_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/ミオジム#トレーナー",null],
 ["candice","diamond pearl",1,"snowpoint-city","Snowpoint Gym","Candice","Gym Leader","Gym Battle",null,5040,[["Snover",38,"Snow Warning",null,"Razor Leaf|Avalanche|Ingrain|Leer"],["Sneasel",38,"Inner Focus",null,"Faint Attack|Slash|Taunt|Avalanche"],["Medicham",40,"Pure Power",null,"Force Palm|Bulk Up|Detect|Ice Punch"],["Abomasnow",42,"Snow Warning","Sitrus Berry","Wood Hammer|Swagger|GrassWhistle|Avalanche"]],"https://bulbapedia.bulbagarden.net/wiki/Snowpoint_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/キッサキジム#トレーナー",null],
 ["candice","platinum",1,"snowpoint-city","Snowpoint Gym","Candice","Gym Leader","Gym Battle",null,5280,[["Sneasel",40,"Keen Eye",null,"Faint Attack|Ice Shard|Slash|Aerial Ace"],["Piloswine",40,"Oblivious",null,"Hail|Earthquake|Stone Edge|Avalanche"],["Abomasnow",42,"Snow Warning",null,"Wood Hammer|Focus Blast|Water Pulse|Avalanche"],["Froslass",44,"Snow Cloak","Sitrus Berry","Shadow Ball|Double Team|Psychic|Blizzard"]],"https://bulbapedia.bulbagarden.net/wiki/Snowpoint_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/キッサキジム#トレーナー",null],
 ["volkner","diamond pearl",1,"sunyshore-city","Sunyshore Gym","Volkner","Gym Leader","Gym Battle",null,5880,[["Raichu",46,"Static",null,"Charge Beam|Thunder Wave|Light Screen|Brick Break"],["Ambipom",47,"Technician",null,"Baton Pass|Nasty Plot|Agility|Shock Wave"],["Octillery",47,"Sniper",null,"Octazooka|Charge Beam|Bullet Seed|Aurora Beam"],["Luxray",49,"Rivalry","Sitrus Berry","Thunder Fang|Charge Beam|Thunder Wave|Crunch"]],"https://bulbapedia.bulbagarden.net/wiki/Sunyshore_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/ナギサジム#トレーナー",null],
 ["volkner","platinum",1,"sunyshore-city","Sunyshore Gym","Volkner","Gym Leader","Gym Battle",null,6000,[["Jolteon",46,"Volt Absorb",null,"Charge Beam|Thunder Wave|Iron Tail|Quick Attack"],["Raichu",46,"Static",null,"Charge Beam|Signal Beam|Quick Attack|Focus Blast"],["Luxray",48,"Rivalry",null,"Thunder Fang|Fire Fang|Crunch|Ice Fang"],["Electivire",50,"Motor Drive","Sitrus Berry","ThunderPunch|Fire Punch|Giga Impact|Quick Attack"]],"https://bulbapedia.bulbagarden.net/wiki/Sunyshore_Gym#Trainers","https://wiki.pokemonwiki.com/wiki/ナギサジム#トレーナー",null],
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
 ['gardenia','platinum',1,'eterna-city','Eterna Gym','Gardenia','Gym Leader','Gym Battle','Defeat all three Gym Trainers to turn the clock hands toward Gardenia.',2640,[
  ['Turtwig',20,'Overgrow',null,'Razor Leaf|Grass Knot|Sunny Day|Reflect'],
  ['Cherrim',20,'Flower Gift',null,'Grass Knot|Leech Seed|Safeguard|Magical Leaf'],
  ['Roserade',22,'Natural Cure','Sitrus Berry','Magical Leaf|Grass Knot|Stun Spore|Poison Sting'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Eterna_Gym#Trainers','https://www.serebii.net/platinum/gyms.shtml',null],
 ['fantina','platinum',1,'hearthome-city','Hearthome Gym','Fantina','Gym Leader','Gym Battle',null,3120,[
  ['Duskull',24,'Levitate',null,'Will-O-Wisp|Shadow Sneak|Future Sight|Pursuit'],
  ['Haunter',24,'Levitate',null,'Confuse Ray|Shadow Claw|Hypnosis|Sucker Punch'],
  ['Mismagius',26,'Levitate','Sitrus Berry','Confuse Ray|Psybeam|Shadow Ball|Magical Leaf'],
 ],'https://bulbapedia.bulbagarden.net/wiki/Hearthome_Gym#Trainers','https://www.serebii.net/platinum/gyms.shtml',null],
];

const battlegroundRematches=[
 ["roark",2,"Roark",7800,[["Aerodactyl",62,"Rock Head",null,"Stone Edge|Earthquake|Dragon Claw|Aerial Ace"],["Probopass",61,"Sturdy",null,"Stone Edge|Earth Power|Discharge|Stealth Rock"],["Golem",61,"Rock Head",null,"Stone Edge|Earthquake|Brick Break|Flamethrower"],["Rampardos",63,"Mold Breaker",null,"Head Smash|Earthquake|Zen Headbutt|Avalanche"],["Tyranitar",65,"Sand Stream","Sitrus Berry","Stone Edge|Crunch|Fire Fang|Aerial Ace"]]],
 ["gardenia",2,"Gardenia",7800,[["Jumpluff",61,"Chlorophyll",null,"Silver Wind|Toxic|Sunny Day|Bounce"],["Cherrim",62,"Flower Gift",null,"SolarBeam|Leech Seed|Toxic|Sunny Day"],["Bellossom",61,"Chlorophyll",null,"Drain Punch|Giga Drain|Ingrain|Sunny Day"],["Torterra",63,"Overgrow",null,"Wood Hammer|Crunch|Earthquake|Stone Edge"],["Roserade",65,"Natural Cure","Sitrus Berry","Leaf Storm|Sludge Bomb|Shadow Ball|Hyper Beam"]]],
 ["fantina",2,"Fantina",7800,[["Banette",61,"Insomnia",null,"Shadow Claw|Faint Attack|Thunderbolt|Will-O-Wisp"],["Drifblim",61,"Aftermath",null,"Psychic|Silver Wind|Ominous Wind|Baton Pass"],["Dusknoir",62,"Pressure",null,"Shadow Punch|Rock Slide|Double Team|Protect"],["Mismagius",63,"Levitate",null,"Shadow Ball|Thunderbolt|Psychic|Magical Leaf"],["Gengar",65,"Levitate","Sitrus Berry","Focus Blast|Thunder|Shadow Ball|Psychic"]]],
 ["maylene",2,"Maylene",7920,[["Hitmontop",62,"Intimidate",null,"Fake Out|Triple Kick|Aerial Ace|Quick Attack"],["Medicham",63,"Pure Power",null,"Hi Jump Kick|ThunderPunch|Ice Punch|Fire Punch"],["Breloom",62,"Effect Spore",null,"Spore|Mach Punch|Seed Bomb|Stone Edge"],["Machamp",64,"Guts",null,"Cross Chop|Rock Climb|Stone Edge|Earthquake"],["Lucario",66,"Steadfast",null,"Close Combat|ExtremeSpeed|Drain Punch|Bone Rush"]]],
 ["crasher-wake",2,"Crasher Wake",7800,[["Sharpedo",61,"Rough Skin",null,"Night Slash|Slash|Aqua Jet|Endure"],["Quagsire",61,"Damp",null,"Surf|Earthquake|Stone Edge|Yawn"],["Gyarados",62,"Intimidate",null,"Bite|Avalanche|Aqua Tail|Giga Impact"],["Floatzel",63,"Swift Swim",null,"Brine|Crunch|Ice Fang|Aqua Jet"],["Ludicolo",65,"Swift Swim","Sitrus Berry","Surf|Energy Ball|Ice Beam|Focus Blast"]]],
 ["byron",2,"Byron",7800,[["Skarmory",61,"Keen Eye",null,"Drill Peck|Night Slash|Rock Tomb|Stealth Rock"],["Steelix",61,"Rock Head",null,"Gyro Ball|Ice Fang|DragonBreath|Sandstorm"],["Magnezone",62,"Magnet Pull",null,"Thunderbolt|Flash Cannon|Thunder Wave|Supersonic"],["Bastiodon",63,"Sturdy",null,"Metal Burst|AncientPower|Iron Defense|Rest"],["Aggron",65,"Sturdy","Sitrus Berry","Metal Burst|Stone Edge|Earthquake|Avalanche"]]],
 ["candice",2,"Candice",7800,[["Weavile",62,"Pressure",null,"Faint Attack|Slash|Taunt|Avalanche"],["Mamoswine",61,"Oblivious",null,"Hail|Earthquake|AncientPower|Avalanche"],["Abomasnow",61,"Snow Warning",null,"Wood Hammer|Ingrain|GrassWhistle|Avalanche"],["Froslass",63,"Snow Cloak",null,"Hail|Ominous Wind|Confuse Ray|Blizzard"],["Glaceon",65,"Snow Cloak","Sitrus Berry","Blizzard|Shadow Ball|Water Pulse|Mirror Coat"]]],
 ["volkner",3,"Volkner",7800,[["Jolteon",61,"Volt Absorb",null,"Charge Beam|Pin Missile|Double Kick|Quick Attack"],["Raichu",61,"Static",null,"Charge Beam|Thunder Wave|Light Screen|Brick Break"],["Luxray",62,"Rivalry",null,"Thunder Fang|Fire Fang|Crunch|Ice Fang"],["Lanturn",63,"Volt Absorb",null,"Discharge|Surf|Signal Beam|Ice Beam"],["Electivire",65,"Motor Drive","Sitrus Berry","ThunderPunch|Fire Punch|Giga Impact|Brick Break"]]],
].map(([key,order,name,reward,team])=>[
 key,'platinum',order,'survival-area','Battleground, Survival Area',name,'Gym Leader','Postgame Rematch',
 'After completing the Stark Mountain story. Available once per day when the Gym Leader is present.',reward,team,
 'https://bulbapedia.bulbagarden.net/wiki/Battleground#Gym_Leaders',
 'https://www.serebii.net/pokearth/sinnoh/4th/survivalarea.shtml#sin-battleground',null,
]);

const gymTrainers=parties.flatMap(([games,rows])=>rows.map(
 ([trainer,name,role,city,location,condition,reward,team])=>[
  trainer,games,1,city,location,name,role,'Gym Trainer Battle',condition,reward,team,
  'https://bulbapedia.bulbagarden.net/wiki/'+gyms[city][0]+'#Trainers',
  'https://wiki.pokemonwiki.com/wiki/'+gyms[city][1]+'#トレーナー',null,
 ],
));
const germanGymSources={
 canalave:'https://www.pokewiki.de/Pok%C3%A9mon-Arena_von_Fleetburg',
 snowpoint:'https://www.pokewiki.de/Pok%C3%A9mon-Arena_von_Blizzach',
};
export const sourcedSinnohGymBattles=publishedTrainerBattles([...gymTrainers,...originalGymLeaders,...battlegroundRematches]).map(battle=>{
 const {area,games,role,trainerKey}=battle;
 if(role==='Gym Leader'&&games.includes('platinum')){
  const extraSources=area.startsWith('Battleground')?[...battle.extraSources,'https://www.wikidex.net/wiki/Caf%C3%A9_Revancha']:battle.extraSources;
  return {...battle,extraSources,supplementsArchive:true,storyOrder:battle.order};
 }
 if(area.startsWith('Canalave Gym,'))return {...battle,extraSources:[...battle.extraSources,germanGymSources.canalave]};
 if(trainerKey==='ace-trainer-savannah'&&games.includes('platinum')){
  return {...battle,extraSources:[...battle.extraSources,germanGymSources.snowpoint]};
 }
 if(trainerKey==='sailor-samson')return {...battle,team:battle.team.map(mon=>{
  if(mon.name==='Shellos (West Sea)')return {...mon,id:422};
  if(mon.name==='Shellos (East Sea)')return {...mon,id:422,sprite:'https://play.pokemonshowdown.com/sprites/gen5/shellos-east.png'};
  return mon;
 })};
 return battle;
});

const gymTrainerNames=new Map();
const gymKeys=new Map(Object.entries(gyms).flatMap(([key,[title]])=>{
 const gym=title.replace('_',' ');
 return [[gym,key],[gym.replace(/ Gym$/,' City'),key]];
}));
const gymTrainerTitle=title=>title.replace(/^Fisherman /,'Fisher ').replace(/^Poke Kid /,'Poké Kid ');
for(const {games,location,role,name,trainerKey} of sourcedSinnohGymBattles){
 for(const game of games)gymTrainerNames.set(game+'|'+location+'|'+gymTrainerTitle(role+' '+name),trainerKey);
}
export const sinnohGymTrainerKey=(game,area,title)=>{
 const key=gymKeys.get(area);
 return key?gymTrainerNames.get(game+'|'+key+'|'+gymTrainerTitle(title)):undefined;
};
