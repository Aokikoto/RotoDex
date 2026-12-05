import {encounterIndex} from './encounter-index.js';
import {gameVersions,gameName,encounterGame} from './discord-locations.js';
import {guides} from '../public/guide-registry.js';
import {mapAssets,mapLocationKeys} from '../public/map-assets.js';
import {mapMatchesSelection,mapSupportsGame,group,trainerRecords,selectedTrainerRecords} from './discord-guides.js';
import {mapGameBundles,mapGameSelection,mapLocationEditionLabel} from './map-game-bundles.js';
import {eventsFor,eventPokemon} from './events.js';
import {pretty,normalize} from './pokeapi.js';
import {extraPlaces,excludedPlace,placeCategory} from './place-catalog.js';
import {worldDirectory} from '../public/world-directory.js';
import {archiveNames,archiveTrainerTitle} from './trainer-archive.js';
import {modernArchiveNames,modernArchiveTitle} from './modern-trainer-archive.js';
import {curatedRole,titledTrainer} from './trainer-roles.js';
const geography=['place','map','encounters','trainer'];
export const nativeCommands=[...geography,'game','location','events'];
const index=(game,kind)=>encounterIndex[game]?.[kind]||[];
const unique=values=>[...new Set(values)];
const clean=value=>String(value??'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const placeName=key=>{const record=worldDirectory[key],english=record?.names.en;if(!english)return pretty(key);return /(?:^|-)route-\d+/.test(key)&&record.region?pretty(record.region)+' '+english:english;};
function choices(values,query,label=pretty){
 const q=clean(query);
 return unique(values).map(value=>({name:label(value).slice(0,100),value})).filter(c=>c.value.length<=100&&(clean(c.name).includes(q)||clean(c.value).includes(q)||Object.values(worldDirectory[c.value]?.names||{}).some(n=>clean(n).includes(q)))).sort((a,b)=>Number(clean(b.name).startsWith(q))-Number(clean(a.name).startsWith(q))||a.name.localeCompare(b.name,undefined,{numeric:true})).slice(0,25);
}
export function placesFor(game,{includeMaps=true}={}){
 const result=new Set([...index(game,'places'),...extraPlaces(game)].filter(key=>!excludedPlace(game,key)));
 for(const [key,guide] of Object.entries(guides))if(guide.games?.some(name=>{try{return encounterGame(name)===game;}catch{return false;}}))result.add(key);
 if(includeMaps)for(const a of mapAssets)if(mapSupportsGame(a,game))for(const key of mapLocationKeys(a))result.add(key);
 return [...result];
}
function trainersFor(game){
 const out=[];for(const guide of Object.values(guides))for(const v of guide.versions)if(group(game)===v.key||game===v.key)for(const a of v.areas)for(const t of a.trainers||[])out.push(normalize(t.name));
 return unique([...out,...archiveNames(game).filter(n=>n.length<=79),...modernArchiveNames(game)]);
}
export function namesFor(command,game){
 if(command==='place')return placesFor(game);
 if(command==='map')return unique(mapAssets.filter(a=>mapMatchesSelection(a,game)).flatMap(mapLocationKeys));
 if(command==='encounters')return index(game,'areas');
 if(command==='trainer')return trainersFor(game);
 return [];
}
export function gamesForPokemon(name,events=false){
 let q;try{q=normalize(name);}catch{return [];}
 return gameVersions.filter(game=>events?eventsFor(q,game).length>0:index(game,'pokemon').includes(q));
}
const allPokemon=unique(Object.values(encounterIndex).flatMap(data=>data.pokemon));
export function nativeOptions(command){
 const game={name:'game',description:'Select a Pokémon game',type:3,required:true,autocomplete:true};
 const name={name:'name',description:command==='trainer'?'Choose a trainer':'Choose a location in the selected game',type:3,required:true,autocomplete:true};
 if(command==='place')return [game,{name:'category',description:'Choose the kind of location',type:3,required:true,choices:[{name:'Cities and towns',value:'towns'},{name:'Routes',value:'routes'},{name:'Landmarks and other locations',value:'landmarks'}]},name];
 if(command==='trainer')return [game,name,{name:'battle',description:'Choose a specific documented battle (optional)',type:3,required:false,autocomplete:true},{name:'starter',description:'Choose your own starter Pokémon (optional)',type:3,required:false,autocomplete:true}];
 if(geography.includes(command))return [game,name];
 if(command==='game')return [game];
 return [{name:'pokemon',description:'Choose a Pokémon',type:3,required:true,autocomplete:true},game];
}
export function nativeChoices(command,options=[]){
 const focused=options.find(o=>o.focused);if(!focused)return [];
 const value=name=>options.find(o=>o.name===name)?.value;
 const pokemon=value('pokemon');
 if(focused.name==='pokemon'&&['location','events'].includes(command))return choices(command==='events'?eventPokemon():allPokemon,focused.value);
 if(focused.name==='game'){
  if(command==='map'){
   const query=clean(focused.value);
   return mapGameBundles.filter(bundle=>[bundle.name,bundle.key,...bundle.editions.map(gameName)].some(name=>clean(name).includes(query)))
    .map(({id,name})=>({name,value:id}));
  }
  const games=command==='game'?gameVersions:geography.includes(command)?gameVersions.filter(game=>namesFor(command,game).length):gamesForPokemon(pokemon,command==='events');
  const values=['location','events'].includes(command)&&games.length?['all',...games]:games;
  return choices(values,focused.value,v=>v==='all'?'All recorded games':'Pokémon '+gameName(v));
 }
 if(command==='trainer'&&['battle','starter'].includes(focused.name)){
  let game;try{game=encounterGame(value('game'));}catch{return [];}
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
  let game;try{game=(command==='map'?mapGameSelection:encounterGame)(value('game'));}catch{return [];}
  const category=value('category');
  if(command==='trainer'&&game){
   const labels=new Map();
   for(const guide of Object.values(guides))for(const v of guide.versions)if(group(game)===v.key||game===v.key)for(const a of v.areas)for(const t of a.trainers||[]){
    const key=normalize(t.name),role=curatedRole(t,a.name,game);
    if(!labels.has(key))labels.set(key,{name:t.name,roles:new Set()});
    if(role)labels.get(key).roles.add(role);
   }
   const trainerLabel=key=>{
    const entry=labels.get(key);
    if(entry?.roles.size>1)return entry.name+' — '+[...entry.roles].join(' / ');
    if(entry?.roles.size)return titledTrainer(entry.name,[...entry.roles][0]);
    return archiveTrainerTitle(key,game)||modernArchiveTitle(key,game)||entry?.name||placeName(key);
   };
   return choices(namesFor(command,game),focused.value,trainerLabel);
  }
  const locationLabel=command==='map'?key=>{
   const edition=mapLocationEditionLabel(key,game);
   return placeName(key)+(edition?' ('+edition+')':'');
  }:placeName;
  return game?choices(namesFor(command,game).filter(key=>command!=='place'||!category||placeCategory(key)===category),focused.value,locationLabel):[];
 }
 return [];
}
