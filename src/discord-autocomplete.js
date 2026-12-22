import {encounterIndex} from './encounter-index.js';
import {gameVersions,gameName,encounterGame} from './discord-locations.js';
import {guides} from '../public/guide-registry.js';
import {mapAssets,mapLocationKeys} from '../public/map-assets.js';
import {sinnohMapEditions} from '../public/map-gallery.js';
import {mapMatchesSelection,mapSupportsGame,group,trainerRecords,selectedTrainerRecords} from './discord-guides.js';
import {mapBundlesForVersions,mapGameBundles,mapGameSelection,mapLocationEditionLabel,selectionVersions} from './map-game-bundles.js';
import {stadiumGames} from './game-covers.js';
import {eventsFor,eventPokemon} from './events.js';
import {pretty,normalize} from './pokeapi.js';
import {extraPlaces,excludedPlace,placeCategory} from './place-catalog.js';
import {worldDirectory} from '../public/world-directory.js';
import {archiveNames,archiveTrainerTitle} from './trainer-archive.js';
import {modernArchiveNames,modernArchiveTitle} from './modern-trainer-archive.js';
import {referenceTrainerNames,referenceTrainerTitle} from './trainer-references.js';
import {facilityTrainerNames,facilityTrainerTitle} from './trainer-facilities.js';
import {curatedRole,curatedTrainerKey,legacyTrainerKeyForBundle,preferredTrainerKey,preferredTrainerTitle,titledTrainer,trainerBattlesInEdition,trainerChoiceKey,trainerNameFitsBundle,trainerRecordKey} from './trainer-roles.js';
import {modernEncounterAreaKeys,modernEncounterAreaName,modernEncounterGames,modernEncounterPokemon} from './modern-encounters.js';
import {cleanTrainerQuery,trainerDirectoryChoices,trainerDirectoryFromRows} from './discord-trainer-directory.js';
import {trainerBundleFor,trainerGameBundles,trainerGameSelection,trainerGameVersions,trainerReleaseName} from './trainer-games.js';
import {stadiumTrainerNames,stadiumTrainerTitle} from './stadium-trainers.js';
const geography=['place','map','encounters','trainer'];
export const nativeCommands=[...geography,'game','location','events'];
const index=(game,kind)=>encounterIndex[game]?.[kind]||[];
const unique=values=>[...new Set(values)];
const clean=cleanTrainerQuery;
const placeName=key=>{const record=worldDirectory[key],english=record?.names.en;if(!english)return pretty(key);return /(?:^|-)route-\d+/.test(key)&&record.region?pretty(record.region)+' '+english:english;};
function matchingChoices(values,query,label=pretty,alternateLabels){
 const q=clean(query);
 return unique(values).map(value=>({name:label(value).slice(0,100),value})).filter(c=>c.value.length<=100&&(
  clean(c.name).includes(q)||clean(c.value).includes(q)||alternateLabels?.(c.value).some(n=>clean(n).includes(q))||
  Object.values(worldDirectory[c.value]?.names||{}).some(n=>clean(n).includes(q))
 )).sort((a,b)=>Number(clean(b.name).startsWith(q))-Number(clean(a.name).startsWith(q))||a.name.localeCompare(b.name,undefined,{numeric:true}));
}
const choices=(values,query,label)=>matchingChoices(values,query,label).slice(0,25);
function trainerChoices(values,query,label,game){
 const groups=new Map();
 for(const choice of matchingChoices(values,query,label)){
  const alternatives=groups.get(choice.name)||[];
  alternatives.push(choice);
  groups.set(choice.name,alternatives);
 }
 const result=[];
 for(const alternatives of groups.values()){
  if(result.length>=25)break;
  if(alternatives.length===1){result.push(alternatives[0]);continue;}
  const entries=alternatives.map(choice=>{
   const records=trainerRecords(choice.value,game);
   const battles=new Set(records.flatMap(row=>(row.editions??[row.v.key]).map(edition=>edition+'|'+(row.reference??row.battle))));
   return {choice,battles};
  });
  const distinct=entries.filter(({battles},index)=>!entries.some((other,i)=>
   (other.battles.size>battles.size||other.battles.size===battles.size&&i<index)&&[...battles].every(id=>other.battles.has(id))));
  for(const {choice} of distinct){
   const name=distinct.length===1?choice.name:(choice.name+' · '+pretty(choice.value)).slice(0,100);
   result.push({...choice,name});
  }
 }
 return result.slice(0,25);
}
export function placesFor(game,{includeMaps=true}={}){
 const result=new Set([...index(game,'places'),...extraPlaces(game)].filter(key=>!excludedPlace(game,key)));
 for(const [key,guide] of Object.entries(guides))if(guide.games?.some(name=>{try{return encounterGame(name)===game;}catch{return false;}}))result.add(key);
 if(includeMaps)for(const a of mapAssets)if(mapSupportsGame(a,game))for(const key of mapLocationKeys(a))result.add(key);
 if(sinnohMapEditions.has(game)&&result.delete('pokemon-league'))result.add('sinnoh-pokemon-league');
 return [...result];
}
function trainersFor(game){
 if(Object.hasOwn(stadiumGames,game))return stadiumTrainerNames(game);
 const out=[];
 for(const guide of Object.values(guides))for(const version of guide.versions){
  if(group(game)!==version.key&&game!==version.key)continue;
  for(const area of version.areas)for(const trainer of area.trainers??[]){
   out.push(...(trainer.alternateTrainers?.length>1?trainer.alternateTrainers:[curatedTrainerKey(trainer)]));
  }
 }
 const bundle=bundleByEdition.get(game);
 return unique([...out,...archiveNames(game).filter(n=>n.length<=79),...modernArchiveNames(game),...referenceTrainerNames(game),...facilityTrainerNames(game)]
  .map(name=>legacyTrainerKeyForBundle(preferredTrainerKey(name),bundle))).filter(name=>trainerBattlesInEdition(name,game));
}
function curatedTrainerLabels(versions){
 const labels=new Map();
 for(const guide of Object.values(guides))for(const v of guide.versions)for(const version of versions.filter(version=>group(version)===v.key||version===v.key))for(const a of v.areas)for(const t of a.trainers||[]){
  const key=curatedTrainerKey(t),role=curatedRole(t,a.name,version);
  if(!labels.has(key))labels.set(key,{name:t.name,roles:new Set()});
  if(role)labels.get(key).roles.add(role);
 }
 return labels;
}
function trainerTitle(key,versions,entry,primary=false){
 if(entry?.roles.size>1&&!primary)return entry.name+' — '+[...entry.roles].join(' / ');
 if(entry?.roles.size)return titledTrainer(entry.name,[...entry.roles][0]);
 if(entry?.name.includes(' & '))return entry.name;
 for(const game of versions){
  const title=stadiumTrainerTitle(key,game)||archiveTrainerTitle(key,game)||modernArchiveTitle(key,game)||
   referenceTrainerTitle(key,game)||facilityTrainerTitle(key,game);
  if(title)return title;
 }
 return entry?.name||pretty(key);
}
const bundleByEdition=new Map(trainerGameBundles.flatMap(bundle=>bundle.versions.map(game=>[game,bundle.id])));
let trainerDirectory;
export function buildTrainerDirectoryRows({includeBundles=false}={}){
  const editions=new Map();
  for(const game of trainerGameVersions)for(const name of trainersFor(game)){
   const key=trainerChoiceKey(preferredTrainerKey(name),bundleByEdition.get(game));
   if(!editions.has(key))editions.set(key,[]);
   if(!editions.get(key).includes(game))editions.get(key).push(game);
  }
  const labels=new Map(trainerGameVersions.map(game=>[game,curatedTrainerLabels([game])]));
  const rows=[...editions].map(([key,games])=>{
   const votes=new Map();
   const recordKey=trainerRecordKey(key);
   for(const game of games){
    const bundle=bundleByEdition.get(game);
    if(!votes.has(bundle))votes.set(bundle,[]);
    const title=trainerTitle(recordKey,[game],labels.get(game).get(recordKey),true);
    const [name,roles]=title.split(' — ');
    votes.get(bundle).push(...(roles?roles.split(' / ').map(role=>titledTrainer(name,role)):[title]));
   }
   const title=preferredTrainerTitle(key,votes.values()).slice(0,100);
   const search=unique([key,title,...[...votes.values()].flat(),...Object.values(worldDirectory[key]?.names??{})].map(clean)).join('|');
   const bundles=includeBundles?trainerGameBundles.filter(({id})=>trainerNameFitsBundle(key,id)&&trainerRecords(recordKey,id).length)
    .map(({id})=>id):undefined;
   return [key,title,clean(key),clean(title),search,bundles];
  });
  return rows.filter(([key])=>key.length<=100).sort((a,b)=>a[1].localeCompare(b[1],undefined,{numeric:true}));
}
export function namesFor(command,game){
 const versions=command==='trainer'?trainerBundleFor(game)?.versions??selectionVersions(game):selectionVersions(game);
 if(command==='map'||command==='place'){
  const locations=command==='map'?mapAssets.filter(a=>mapMatchesSelection(a,game)).flatMap(mapLocationKeys):versions.flatMap(version=>placesFor(version));
  const names=unique(locations);
  if(names.includes('sinnoh-pokemon-league')&&versions.length&&versions.every(version=>sinnohMapEditions.has(version))){
   return names.filter(key=>key!=='pokemon-league');
  }
  return names;
 }
 if(command==='encounters')return unique(versions.flatMap(version=>[...index(version,'areas'),...modernEncounterAreaKeys(version)]));
 if(command==='trainer')return unique(versions.flatMap(trainersFor));
 return [];
}
function mapNameChoices(game,query,label){
 const matches=matchingChoices(namesFor('map',game),query,label);
 const keys=new Set(matches.map(choice=>choice.value));
 const nestedGyms=new Set();
 for(const asset of mapAssets){
  if(!keys.has(asset.location)||!asset.location.endsWith('-gym')||!mapMatchesSelection(asset,game))continue;
  if(mapLocationKeys(asset).some(key=>key!==asset.location&&keys.has(key)))nestedGyms.add(asset.location);
 }
 return matches.filter(choice=>!nestedGyms.has(choice.value)).slice(0,25);
}
export function gamesForPokemon(name,events=false){
 let q;try{q=normalize(name);}catch{return [];}
 const supplemental=new Set(events?[]:modernEncounterGames(q));
 return gameVersions.filter(game=>events?eventsFor(q,game).length>0:index(game,'pokemon').includes(q)||supplemental.has(game));
}
const allPokemon=unique([...Object.values(encounterIndex).flatMap(data=>data.pokemon),...modernEncounterPokemon()]);
export function nativeOptions(command){
 const game={name:'game',description:'Select a Pokémon game',type:3,required:true,autocomplete:true};
 const name={name:'name',description:command==='trainer'?'Choose a trainer':'Choose a location in the selected game',type:3,required:true,autocomplete:true};
 if(command==='place')return [game,{name:'category',description:'Choose the kind of location',type:3,required:true,choices:[{name:'Cities and towns',value:'towns'},{name:'Routes',value:'routes'},{name:'Landmarks and other locations',value:'landmarks'}]},name];
 if(command==='trainer')return [name];
 if(geography.includes(command))return [game,name];
 if(command==='game')return [game];
 return [{name:'pokemon',description:'Choose a Pokémon',type:3,required:true,autocomplete:true},game];
}
export function nativeChoices(command,options=[],directory){
 const focused=options.find(o=>o.focused);if(!focused)return [];
 const value=name=>options.find(o=>o.name===name)?.value;
 const pokemon=value('pokemon');
 if(focused.name==='pokemon'&&['location','events'].includes(command))return choices(command==='events'?eventPokemon():allPokemon,focused.value);
 if(focused.name==='game'){
  const query=clean(focused.value);
  const pokemonLookup=['location','events'].includes(command);
  const recorded=pokemonLookup&&pokemon?gamesForPokemon(pokemon,command==='events'):null;
  const bundles=(recorded?mapBundlesForVersions(recorded):command==='trainer'?trainerGameBundles:mapGameBundles)
   .filter(bundle=>[bundle.name,bundle.key,...bundle.editions.map(trainerReleaseName)].some(name=>clean(name).includes(query)))
   .map(({id,name})=>({name,value:id}));
  if(command==='game'){
   const stadium=Object.entries(stadiumGames)
    .filter(([key,{name}])=>[key,name].some(value=>clean(value).includes(query)))
    .map(([value,{name}])=>({name,value}));
   return [...bundles,...stadium].slice(0,25);
  }
  return command==='events'&&(!recorded||recorded.length)&&clean('All recorded games').includes(query)
   ?[{name:'All recorded games',value:'all'},...bundles]:bundles;
 }
 if(command==='trainer'&&['battle','starter'].includes(focused.name)){
  let game;try{game=trainerGameSelection(value('game'));}catch{return [];}
  if(!game||!value('name'))return [];
  let records;try{records=focused.name==='battle'?trainerRecords(value('name'),game):selectedTrainerRecords(value('name'),game,value('battle'));}catch{return [];}
  if(focused.name==='battle'){
   const distinct=new Map(records.map(r=>[r.battle,r.choiceLabel||r.battleLabel]));
   const q=clean(focused.value);
   return [...distinct].filter(([key,name])=>key.length<=100&&(!q||clean(name).includes(q))).slice(0,25).map(([value,name])=>({name:name.slice(0,100),value}));
  }
  const starters=unique(records.filter(r=>r.t.starter).map(r=>normalize(r.t.starter)));
  return choices(starters,focused.value);
 }
 if(focused.name==='name'&&geography.includes(command)){
  const selectGame=command==='trainer'?trainerGameSelection:mapGameSelection;
  let game;try{game=selectGame(value('game'));}catch{return [];}
  const category=value('category');
  if(command==='trainer'){
   if(!game)return trainerDirectoryChoices(directory??(trainerDirectory??=trainerDirectoryFromRows(buildTrainerDirectoryRows())),focused.value);
   const versions=trainerBundleFor(game)?.versions??selectionVersions(game);
   const labels=curatedTrainerLabels(versions);
   return trainerChoices(namesFor(command,game),focused.value,key=>trainerTitle(key,versions,labels.get(key)),game);
  }
  const locationLabel=command==='map'?key=>{
   const edition=mapLocationEditionLabel(key,game);
   return placeName(key)+(edition?' ('+edition+')':'');
  }:command==='encounters'?key=>modernEncounterAreaName(key)??placeName(key):placeName;
  if(game&&command==='map')return mapNameChoices(game,focused.value,locationLabel);
  return game?choices(namesFor(command,game).filter(key=>command!=='place'||!category||placeCategory(key)===category),focused.value,locationLabel):[];
 }
 return [];
}
