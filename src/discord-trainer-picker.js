import {renderTrainerRecords,trainerRecords} from './discord-guides.js';
import {mapGameBundles,releaseName} from './map-game-bundles.js';
import {LookupError,normalize} from './pokeapi.js';
import {preferredTrainerKey,preferredTrainerTitle,titledTrainer,trainerNameFitsBundle,trainerRecordKey} from './trainer-roles.js';

function levelRange(records){
 const levels=records.flatMap(row=>row.t.team.map(mon=>mon.level)).filter(Number.isFinite);
 if(!levels.length)return '';
 const low=Math.min(...levels),high=Math.max(...levels);
 return 'Lv. '+low+(low===high?'':'–'+high);
}

const oneTeamPerStarter=records=>new Set(records.map(row=>normalize(row.t.starter||'default'))).size===records.length;

function editionBattles(encounter){
 if(oneTeamPerStarter(encounter.records))return [encounter];
 const releases=new Map();
 for(const row of encounter.records)for(const edition of row.editions??[row.v.key]){
  if(!releases.has(edition))releases.set(edition,[]);
  releases.get(edition).push({...row,editions:[edition]});
 }
 const selections=[];
 for(const [edition,records] of releases){
  const label=encounter.label+(releases.size>1?' · '+releaseName(edition):'');
  if(oneTeamPerStarter(records)){selections.push({label,records});continue;}
  const byBattle=Map.groupBy(records,row=>row.battle);
  for(const teams of byBattle.values()){
   if(oneTeamPerStarter(teams)){selections.push({label,records:teams});continue;}
   // Imports can reuse a battle ID for distinct team sets. Keep those sets
   // reachable from the battle menu when the starter alone cannot identify one.
   for(const row of teams)selections.push({label,records:[row]});
  }
 }
 return selections;
}

export function trainerBattles(records){
 const groups=new Map();
 for(const row of records){
  const label=(row.choiceLabel||row.battleLabel).replace(/ · Player (?:starter:|chose) .*$/i,'');
  // Imports may assign different IDs to starter branches of one encounter.
  // Levels keep separate versions of recurring fights at the same venue selectable.
  const key=row.t.starter&&!row.t.sourcedRival?JSON.stringify([row.key,label,levelRange([row])]):row.battle;
  if(!groups.has(key))groups.set(key,{label,records:[]});
  groups.get(key).records.push(row);
 }
 const battles=[...groups.values()].flatMap(editionBattles);
 const counts=new Map();
 for(const {label} of battles)counts.set(label,(counts.get(label)??0)+1);
 return battles.map(battle=>{
  if(counts.get(battle.label)===1)return battle;
  const [first]=battle.records;
  const editions=[...new Set(battle.records.flatMap(row=>row.editions??[row.v.key]))];
  const detail=[levelRange(battle.records),editions.map(releaseName).join(' / '),first.t.starter?'':first.t.team[0]?.name].filter(Boolean).join(' · ');
  return {...battle,label:detail?battle.label+' · '+detail:battle.label};
 });
}

function starterTeams(records){
 const starters=new Map();
 for(const {t} of records){
  if(!t.starter)continue;
  const value=normalize(t.starter);
  if(!starters.has(value))starters.set(value,{label:t.starter,lineups:new Set()});
  const lineup=t.team.map(mon=>[mon.name.toLowerCase(),mon.id??null,mon.level,mon.form??null]);
  starters.get(value).lineups.add(JSON.stringify(lineup));
 }
 const alternatives=new Set([...starters.values()].map(({lineups})=>JSON.stringify([...lineups].sort())));
 return alternatives.size>1?[...starters].map(([value,{label}])=>({value,label})):[];
}

export function trainerPickerResult(name,game,origin,filters){
 const key=preferredTrainerKey(normalize(name));
 const recordKey=trainerRecordKey(key);
 const games=new Map();
 for(const {id} of mapGameBundles){
  if(!trainerNameFitsBundle(key,id))continue;
  const records=trainerRecords(recordKey,id);
  if(records.length)games.set(id,records);
 }
 if(!games.size)throw new LookupError('No recorded battles for this trainer. Choose a trainer from the suggestions.',404);
 const selected=game??games.keys().next().value;
 const records=games.get(selected);
 if(!records)throw new LookupError('No recorded battles for this trainer in that game bundle.',404);
 const battles=trainerBattles(records);
 const battle=Math.max(1,Math.min(battles.length,filters.trainerBattle??1));
 const encounter=battles[battle-1];
 const starters=starterTeams(encounter.records);
 const starter=starters.find(option=>option.value===filters.starter)?.value??starters[0]?.value;
 const row=starter?encounter.records.find(row=>row.t.starter&&normalize(row.t.starter)===starter):encounter.records[0];
 const result=renderTrainerRecords([row],selected,origin,1,filters.emojiIds);
 const titles=[...games.values()].map(records=>records.map(({t})=>titledTrainer(t.name,t.role)));
 result.embeds[0].title=preferredTrainerTitle(key,titles)??result.embeds[0].title;
 return {...result,trainerSelection:{game:selected,games:[...games.keys()],battle,battles:battles.map(row=>row.label),starter,starters}};
}
