import {renderTrainerRecords,trainerRecords} from './discord-guides.js';
import {trainerBundleFor,trainerGameBundles,trainerReleaseName} from './trainer-games.js';
import {LookupError,normalize} from './pokeapi.js';
import {legacyTrainerKeyForBundle,trainerLookupKey,trainerNameFitsBundle,trainerRecordKey} from './trainer-roles.js';
import {trainerDayCard,trainerDays,trainerEditions,trainerModeCard,trainerRecordsForEdition,trainerSeasons,unovaTrainerModes} from './discord-trainer-conditions.js';
import {label as itemName} from '../public/catalog.js';
import {galarTrainerKeyForBattle} from '../public/galar-trainer-review.js';
import {kantoTrainerKeyForBattle} from '../public/kanto-trainer-review.js';

function levelRange(records){
 const levels=records.flatMap(row=>row.t.team.map(mon=>mon.level)).filter(Number.isFinite);
 if(!levels.length)return '';
 const low=Math.min(...levels),high=Math.max(...levels);
 return 'Lv. '+low+(low===high?'':'–'+high);
}

const oneTeamPerStarter=records=>new Set(records.map(row=>[row.season,normalize(row.t.starter||'default')].join('|'))).size===records.length;
const isFacility=({battle,t})=>t.roster||t.encounterLocation==='Battle Tower'||battle.startsWith('facility:');

function editionBattles(encounter){
 if(oneTeamPerStarter(encounter.records))return [encounter];
 const releases=new Map();
 const indices=new Map(encounter.records.map((row,index)=>[row,index]));
 for(const row of encounter.records)for(const edition of row.editions??[row.v.key]){
  if(!releases.has(edition))releases.set(edition,[]);
  releases.get(edition).push(row);
 }
 // Keep editions that use the same lineups together, even if another edition
 // in the bundle needs its own option.
 const shared=Map.groupBy(releases,([,rows])=>rows.map(row=>indices.get(row)).join(','));
 const selections=[];
 for(const group of shared.values()){
  const editions=group.map(([edition])=>edition);
  const records=group[0][1].map(row=>({...row,editions}));
  const editionLabel=shared.size>1?' · '+editions.map(trainerReleaseName).join(' / '):'';
  const label=encounter.label+editionLabel;
  if(oneTeamPerStarter(records)){selections.push({label,records});continue;}
  const byBattle=Map.groupBy(records,row=>row.battle);
  for(const teams of byBattle.values()){
   if(oneTeamPerStarter(teams)){selections.push({label,records:teams});continue;}
   // Imports can reuse a battle ID for distinct team sets. Keep those sets
   // reachable from the battle menu when the starter alone cannot identify one.
   for(const row of teams)selections.push({label:row.t.roster&&row.choiceLabel?row.choiceLabel+editionLabel:label,records:[row]});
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
  const key=row.encounterKey||(row.t.starter&&!row.t.sourcedRival?JSON.stringify([row.key,label,levelRange([row])]):row.battle);
  if(!groups.has(key))groups.set(key,{label,records:[]});
  groups.get(key).records.push(row);
 }
 const battles=[...groups.values()].flatMap(editionBattles)
  .sort((a,b)=>Number(Boolean(isFacility(a.records[0])))-Number(Boolean(isFacility(b.records[0]))));
 const counts=new Map();
 for(const {label} of battles)counts.set(label,(counts.get(label)??0)+1);
 return battles.map(battle=>{
  if(counts.get(battle.label)===1)return battle;
  const [first]=battle.records;
  const editions=[...new Set(battle.records.flatMap(row=>row.editions??[row.v.key]))].map(trainerReleaseName).join(' / ');
  const lead=first.t.team[0];
  if(first.t.roster&&first.choiceLabel!==first.battleLabel&&lead?.heldItem){
   return {...battle,label:battle.label+' · '+itemName(lead.heldItem)};
  }
  const detail=[levelRange(battle.records),battle.label.endsWith(' · '+editions)?'':editions,
   first.t.starter?'':lead?.name].filter(Boolean).join(' · ');
  return {...battle,label:detail?battle.label+' · '+detail:battle.label};
 });
}

function starterTeams(records){
 const starters=new Map();
 for(const {t} of records){
  if(!t.starter)continue;
  const value=normalize(t.starter);
  if(!starters.has(value))starters.set(value,{label:t.starter,lineups:new Set()});
  const lineup=t.team.map(mon=>[mon.name.toLowerCase(),mon.id,mon.level,mon.form,mon.ability,mon.heldItem,mon.moves]);
  starters.get(value).lineups.add(JSON.stringify(lineup));
 }
 const alternatives=new Set([...starters.values()].map(({lineups})=>JSON.stringify([...lineups].sort())));
 return alternatives.size>1?[...starters].map(([value,{label}])=>({value,label})):[];
}

export function trainerPickerResult(name,game,origin,filters){
 const storedKey=kantoTrainerKeyForBattle(trainerLookupKey(name),game,filters.trainerEncounterKey);
 const selectedKey=galarTrainerKeyForBattle(storedKey,game,filters.trainerEncounterKey);
 const key=legacyTrainerKeyForBundle(selectedKey,game);
 const recordKey=trainerRecordKey(key);
 const games=new Map();
 for(const {id} of trainerGameBundles){
  if(filters.trainerBundles&&id!==game&&!filters.trainerBundles.includes(id))continue;
  if(!trainerNameFitsBundle(key,id))continue;
  const records=trainerRecords(recordKey,id);
  if(records.length)games.set(id,records);
 }
 if(!games.size)throw new LookupError('No recorded battles for this trainer. Choose a trainer from the suggestions.',404);
 const selected=game??games.keys().next().value;
 let records=games.get(selected);
 if(!records)throw new LookupError('No recorded battles for this trainer in that game bundle.',404);
 const editions=trainerEditions(records,trainerBundleFor(selected));
 const edition=editions.find(option=>option.value===filters.trainerEdition)?.value??editions[0]?.value;
 records=trainerRecordsForEdition(records,edition);
 let modes=[],mode;
 if(selected==='bundle-b2w2'){
  const variants=unovaTrainerModes(records,recordKey);
  modes=variants.modes;
  const storedMode=filters.trainerEncounterKey&&variants.records.find(row=>row.battleAliases?.includes(filters.trainerEncounterKey))?.mode;
  mode=modes.find(option=>option.value===filters.trainerMode)?.value??modes.find(option=>option.value===storedMode)?.value??modes[0]?.value;
  if(mode)records=variants.records.filter(row=>row.mode===mode||row.mode==='all').map(row=>trainerModeCard(row,mode))
   .sort((a,b)=>Number(Boolean(a.season))-Number(Boolean(b.season)));
 }
 const battles=trainerBattles(records);
 const stored=filters.trainerEncounterKey?battles.findIndex(group=>group.records.some(row=>
  (row.encounterKey??row.battle)===filters.trainerEncounterKey||row.battleAliases?.includes(filters.trainerEncounterKey))):-1;
 const battle=stored>=0?stored+1:Math.max(1,Math.min(battles.length,filters.trainerBattle??1));
 const encounter=battles[battle-1];
 const seasons=trainerSeasons.filter(value=>encounter.records.some(row=>row.season===value))
  .map(label=>({value:label.toLowerCase(),label}));
 const season=seasons.find(option=>option.value===filters.trainerSeason)?.value??seasons[0]?.value;
 const seasonal=season?encounter.records.filter(row=>row.season?.toLowerCase()===season):encounter.records;
 const starters=starterTeams(seasonal);
 const previous=filters.trainerEncounterKey&&seasonal.find(row=>row.battle===filters.trainerEncounterKey||
  row.battleAliases?.includes(filters.trainerEncounterKey));
 const storedStarter=previous?.t?.starter&&normalize(previous.t.starter);
 const starter=starters.find(option=>option.value===filters.starter)?.value??
  starters.find(option=>option.value===storedStarter)?.value??starters[0]?.value;
 const row=starter?seasonal.find(row=>row.t.starter&&normalize(row.t.starter)===starter):seasonal[0];
 const days=trainerDays(row);
 const day=days.find(option=>option.value===filters.trainerDay)?.value??days[0]?.value;
 const result=renderTrainerRecords([trainerDayCard(row,day)],selected,origin,1,filters.emojiIds);
 return {...result,trainerSelection:{game:selected,games:[...games.keys()],battle,battles:battles.map(row=>row.label),starter,starters,
  edition,editions,mode,modes,season,seasons,day,days,encounterKey:row.encounterKey??row.battle,
  rosterOnly:records.every(record=>record.t.roster)}};
}
