import {unovaGymBattleAliases,unovaModeBosses,unovaModeLevels} from '../public/unova-trainer-modes.js';
import {unovaAreaModeLevels} from '../public/unova-trainer-review.js';
import {mapExpansions,releaseName} from './map-game-bundles.js';
import {normalize} from './pokeapi.js';

const editionsFor=row=>row.editions??[row.v.key];
const baseEdition=game=>mapExpansions[game]?.[0]??game;
const unovaModes={regular:'Regular',challenge:'Challenge Mode',easy:'Easy Mode'};
const keysSource='https://bulbapedia.bulbagarden.net/wiki/Key_System';
const nSource='https://bulbapedia.bulbagarden.net/wiki/N#Pok%C3%A9mon_Black_2_and_White_2';
export const trainerSeasons=['Spring','Summer','Autumn','Winter'];
const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const shortDays=new Map(weekdays.map(day=>[day.slice(0,3),day]));

export function trainerEditions(records,bundle){
 const releases=bundle.editions.filter(edition=>records.some(row=>editionsFor(row).some(game=>baseEdition(game)===edition)));
 const differs=releases.length>1&&records.some(row=>{
  const present=new Set(editionsFor(row).map(baseEdition));
  return releases.some(edition=>!present.has(edition));
 });
 return differs?[{value:'all',label:releases.length===2?'Both editions':'All editions'},
  ...releases.map(value=>({value,label:releaseName(value)}))]:[];
}

export function trainerRecordsForEdition(records,edition){
 if(!edition||edition==='all')return records;
 return records.flatMap(row=>{
  const matching=editionsFor(row).filter(game=>baseEdition(game)===edition);
  return matching.length?[{...row,editions:matching}]:[];
 });
}

const modeLabels=/\s*\((?:Normal|Regular|Easy|Challenge) Mode\)|^Challenge Mode\s+/gi;
function recordMode(row){
 const label=row.choiceLabel??row.battleLabel;
 if(/\bEasy Mode\b/i.test(label))return 'easy';
 if(/\bChallenge Mode\b/i.test(label)||/_challenge:/.test(row.battle))return 'challenge';
 return 'regular';
}

const fixedModes=row=>row.t.roster||row.t.modeIndependent||/Pokémon World Tournament|Battle Subway/i.test(row.battleLabel);
function bossParties(records,name){
 const profile=unovaModeBosses.get(name);
 if(!profile)return records;
 const editions=profile.games.filter(game=>records.some(row=>editionsFor(row).includes(game)));
 if(!editions.length)return records;
 const replaced=new Set(profile.rows.map(([, , , , ,role])=>role));
 const remaining=records.filter(row=>!replaced.has(row.t.role)||fixedModes(row));
 const normalName=records.find(row=>replaced.has(row.t.role))?.t.name??name[0].toUpperCase()+name.slice(1);
 const matches=profile.rows.map(([mode,order,key,area,kind,role,source,reward,party])=>({
  key,v:{key:editions[0],name:editions[0]},editions,
  battle:'unova-mode:'+name+':'+order,battleLabel:kind+' — '+area,mode,verified:true,
  battleAliases:unovaGymBattleAliases(name,mode),
  t:{name:normalName,role,encounterLocation:area,source,reward,
   condition:order>1?'After entering the Hall of Fame':null,
   team:party.map(([name,level,ability,heldItem,moves])=>({name,level,ability,heldItem,moves:moves.map(name=>({name}))}))},
 }));
 return [...matches,...remaining];
}

function documentedLevels(row){
 const distinct=new Map();
 for(const game of editionsFor(row)){
  let known=unovaAreaModeLevels(game,row.battle)??unovaModeLevels(game,row.battle);
  if(row.key==='ns-castle'&&row.t.name==='N'&&row.t.team.length===1&&['Zekrom','Reshiram'].includes(row.t.team[0].name)){
   known={easy:[65],challenge:[75],easyReward:13000,challengeReward:15000};
  }
  if(!known||known.easy.length!==row.t.team.length||known.challenge.length!==row.t.team.length)continue;
  const identity=JSON.stringify(known);
  if(!distinct.has(identity))distinct.set(identity,{...known,editions:[]});
  distinct.get(identity).editions.push(game);
 }
 return [...distinct.values()];
}

function seasonRecord(row){
 if(row.key!=='ns-castle'||row.t.name!=='N')return row;
 const season=(row.choiceLabel??row.battleLabel).match(/Rematch \((Spring|Summer|Autumn|Winter)\)/)?.[1];
 if(!season)return row;
 const label='Seasonal Rematch — N’s Castle';
 return {...row,season,encounterKey:'ns-castle-seasonal',battleLabel:label,choiceLabel:label,headerLabel:label,
  t:{...row.t,condition:'After catching or defeating Kyurem, ride the Nimbasa Ferris wheel with N on a Friday. He can be battled once per season.'}};
}

export function unovaTrainerModes(records,name){
 const source=bossParties(records,name);
 const variants=source.flatMap(record=>{
  const row=seasonRecord(record);
  if(fixedModes(row))return [{...row,mode:'all'}];
  const mode=row.mode??recordMode(row);
  const existing={...row,mode};
  if(row.mode||mode!=='regular')return [existing];
  return [existing,...documentedLevels(row).flatMap(known=>['easy','challenge'].map(mode=>({
   ...row,mode,editions:known.editions,
   ...(row.t.modeBattleAliases?.[mode]?{battleAliases:[...(row.battleAliases??[]),...row.t.modeBattleAliases[mode]]}:{}),
   t:{...row.t,reward:known[mode+'Reward'],extraSources:[...new Set([...(row.t.extraSources??[]),row.t.name==='N'?nSource:keysSource])],
    team:row.t.team.map((mon,index)=>({...mon,level:known[mode][index]}))},
  })))];
 });
 const modes=Object.entries(unovaModes).filter(([mode])=>variants.some(row=>row.mode===mode)).map(([value,label])=>({value,label}));
 return {records:variants,modes:modes.length>1?modes:[]};
}

export function trainerModeCard(row,mode){
 if(!mode||row.mode==='all')return row;
 const conditions=[unovaModes[mode],row.season,row.t.condition].filter(Boolean).join(' • ');
 return {...row,battleLabel:row.battleLabel.replace(modeLabels,''),choiceLabel:row.choiceLabel?.replace(modeLabels,''),
  headerLabel:row.headerLabel?.replace(modeLabels,''),t:{...row.t,condition:conditions}};
}

export function trainerDays(row){
 const places=row.t.dayLocations;
 if(!places||new Set(Object.values(places)).size<2)return [];
 return weekdays.flatMap(day=>places[day]?[
  {value:day.toLowerCase(),label:day+' · '+places[day]},
 ]:[]);
}

export function trainerDayCard(row,day){
 const date=weekdays.find(value=>value.toLowerCase()===day);
 const place=row.t.dayLocations?.[date];
 if(!place)return row;
 const area=place+' Pokémon Center';
 const label=(row.choiceLabel??row.battleLabel).split(' — ')[0]+' — '+area;
 return {...row,key:normalize(place),battleLabel:label,choiceLabel:label,headerLabel:label,t:{...row.t,encounterLocation:area}};
}

export function trainerWeekdayLocations(schedule){
 const cities=Array.from(schedule.matchAll(/(?:^Requires the Vs\. Seeker\. | • )([^()]+) \(([^()]+)\)/g));
 return Object.fromEntries(cities.flatMap(([,place,days])=>days.split(', ').flatMap(day=>{
  const exact=shortDays.get(day);
  return exact?[[exact,place]]:[];
 })));
}
