import {publishedTrainerBattles} from './published-trainer-battles.js';

const base='sword shield';
const raid='https://bulbapedia.bulbagarden.net/wiki/Max_Raid_Battle';
const piers='https://bulbapedia.bulbagarden.net/wiki/Piers';
const wyndon='https://www.serebii.net/pokearth/galar/wyndonstadium.shtml';
const storyCondition='After becoming Champion, join the other Trainers against a rampaging Dynamax Pokémon during the Sordward and Shielbert investigation.';
const randomCondition='This ally can fill an empty slot in a Max Raid Battle. Its Pokémon’s level is 70% of the host’s Pokémon’s level, rounded down, from Lv. 1 to Lv. 70. NPC allies do not Dynamax.';
const ally='Max Raid Battle Ally';
const trainer='Pokémon Trainer';
const stadiums=[
 ['turffield','Turffield Stadium',13.1,2],
 ['hulbury','Hulbury Stadium',13.2,3],
 ['motostoke','Motostoke Stadium',13.3,4],
];
const hopRaidTeams=[
 ['Grookey','Inteleon','Torrent','Snipe Shot|Sucker Punch|Liquidation','228'],
 ['Scorbunny','Rillaboom','Overgrow','Drum Beating|Slam|Uproar','229'],
 ['Sobble','Cinderace','Blaze','Double-Edge|Headbutt|Pyro Ball|Agility','230'],
];
const modernBattleAliases=id=>['modern:sword:'+id,'modern:shield:'+id];

const piersCupTeam=[
 ['Scrafty',60,'Moxie',null,'Fake Out|Sand Attack|Brick Break|Payback'],
 ['Malamar',60,'Contrary',null,'Night Slash|Foul Play|Psycho Cut|Payback'],
 ['Skuntank',61,'Aftermath',null,'Sucker Punch|Screech|Toxic|Snarl'],
 ['Toxtricity (Low Key)',61,'Punk Rock',null,'Overdrive|Sludge Bomb|Taunt|Venom Drench'],
 ['Obstagoon',62,'Reckless',null,'Obstruct|Throat Chop|Counter|Shadow Claw'],
];

const piersBattles=[
 [[
  'piers',base,1,'spikemuth','Spikemuth Gym','Piers','Gym Leader','Gym Battle',
  'Defeat the Gym Trainers on the main street to reach Piers. Dynamax is unavailable in Spikemuth. Winning earns the Dark Badge and TM85 Snarl.',7360,[
   ['Scrafty',44,'Intimidate',null,'Fake Out|Sand Attack|Brick Break|Payback'],
   ['Malamar',45,'Contrary',null,'Night Slash|Foul Play|Psycho Cut|Payback'],
   ['Skuntank',45,'Aftermath',null,'Sucker Punch|Screech|Toxic|Snarl'],
   ['Obstagoon',46,'Reckless',null,'Obstruct|Throat Chop|Counter|Shadow Claw'],
  ],piers+'#Gym_battle','https://bulbapedia.bulbagarden.net/wiki/Spikemuth#Trainers',
 ],['spikemuth:1:gym-battle',...modernBattleAliases('107')]],
 ...stadiums.map(([location,area,,order])=>[[
  'piers',base,order,location,area,'Piers',trainer,ally,storyCondition,null,[
   ['Obstagoon',62,'Reckless',null,'Cross Chop|Snarl|Throat Chop|Shadow Claw'],
  ],raid+'#Ally_Trainers',piers+'#Max_Raid_Battle_partner',
 ],order===2?modernBattleAliases('217'):[]]),
 [[
  'piers',base,5,'wyndon-stadium','Wyndon Stadium','Piers',trainer,'Champion Cup Rematch (Before Galarian Star Tournament)',
  'Enter a Champion tournament after becoming Champion and before winning the Galarian Star Tournament. Piers does not Dynamax.',9920,
  piersCupTeam,piers+'#Champion_tournaments',wyndon,
 ],['reference:dc7625b5c3c7f3f5',...modernBattleAliases('266')]],
 [[
  'piers',base,6,'wyndon-stadium','Wyndon Stadium','Piers',trainer,'Champion Cup Rematch (After Galarian Star Tournament)',
  'Enter a Champion tournament after winning the Galarian Star Tournament. Piers does not Dynamax.',11840,
  piersCupTeam.map(([name,level,...details])=>[name,level+12,...details]),piers+'#Champion_tournaments',wyndon,
 ],['reference:d40ba8e6700a353a',...modernBattleAliases('394')]],
];

const hopBattles=stadiums.flatMap(([location,area,order])=>hopRaidTeams.map(([starter,pokemon,ability,moves,id])=>[[
 'hop',base,order,location,area,'Hop',trainer,ally,storyCondition,null,[
  [pokemon,60,ability,null,moves],
 ],raid+'#Ally_Trainers','https://bulbapedia.bulbagarden.net/wiki/Hop/Sword_and_Shield#Second_Max_Raid_Battle_partner',null,starter,
],order===13.1?modernBattleAliases(id):[]]));

const expansionAllies=[
 ['klara','Klara','the-isle-of-armor-sword','the-isle-of-armor','Isle of Armor Pokémon Dens','Galarian Slowbro','Quick Draw','Scald|Shell Side Arm|Focus Blast|Psychic','369','#Isle_of_Armor_only'],
 ['avery','Avery','the-isle-of-armor-shield','the-isle-of-armor','Isle of Armor Pokémon Dens','Galarian Slowbro','Quick Draw','Scald|Shell Side Arm|Focus Blast|Psychic','368','#Isle_of_Armor_only'],
 ['peony','Peony','the-crown-tundra-sword the-crown-tundra-shield','the-crown-tundra','Crown Tundra Pokémon Dens','Aggron','Sturdy','Crunch|Iron Head|Stone Edge|Body Press','371','#Crown_Tundra_only'],
].map(([key,name,games,location,area,mon,ability,moves,id,section])=>[[
 key,games,90,location,area,name,trainer,ally,randomCondition,null,[[mon,null,ability,null,moves]],raid+section,
],modernBattleAliases(id)]);

export const sourcedGalarRaidBattles=[...piersBattles,...hopBattles,...expansionAllies].flatMap(([row,battleAliases])=>
 publishedTrainerBattles([row]).map(battle=>({...battle,battleAliases,...(battle.team[0].level==null?{variableLevels:true}:{})})));
