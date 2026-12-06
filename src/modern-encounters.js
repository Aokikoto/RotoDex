import {catalog,encounterAreas} from './modern-encounter-data.js';

const root='https://www.serebii.net';
const byArea=Object.entries(encounterAreas);
const idByName=new Map(Object.entries(catalog.pokemon).map(([id,[name]])=>[name,Number(id)]));
const gameMasks=new Map(catalog.games.map((game,index)=>[game,1<<index]));
const special=new Set(['starter','gift','gift-egg','in-game-trade','static','roaming']);
const editionNames=mask=>catalog.games.filter(game=>(mask&gameMasks.get(game))!==0);
const sourceUrl=index=>new URL(catalog.sources[index],root).href;

function recordsForPokemon(id){
 return (catalog.byPokemon[id]??[]).flatMap(index=>{
  const [key,[name,,rows]]=byArea[index];
  return rows.filter(([mon])=>mon===id||catalog.pokemon[mon][1]===id).map(record=>({key,name,record}));
 });
}

export function modernEncounterLocations(id){
 return recordsForPokemon(Number(id)).flatMap(({key,name,record:[mon,mask,method,minLevel,maxLevel,chance,conditions,source]})=>{
  const matches=mon===Number(id)?conditions:[...conditions,catalog.pokemon[mon][0]+'-form'];
  return editionNames(mask).map(game=>({
   location:key,locationName:name,locationId:null,game,method,minLevel,maxLevel,chance,conditions:matches,
   category:special.has(method)?'special':'wild',source:sourceUrl(source),
  }));
 });
}

export const modernEncounterPokemon=()=>[...idByName.keys()];
export function modernEncounterGames(name){
 const id=idByName.get(name)??Number(name);
 const mask=recordsForPokemon(id).reduce((games,{record})=>games|record[1],0);
 return editionNames(mask);
}

export const modernEncounterAreaName=key=>Object.hasOwn(encounterAreas,key)?encounterAreas[key][0]:null;
export function modernEncounterAreaKeys(game){
 if(!game)return byArea.map(([key])=>key);
 const version=gameMasks.get(game);
 return version?byArea.filter(([, [,mask]])=>mask&version).map(([key])=>key):[];
}

export function modernEncounterArea(key,upstream){
 if(!Object.hasOwn(encounterAreas,key))return null;
 const [name,,rows]=encounterAreas[key];
 const existing=upstream?.pokemon_encounters??[];
 const documented=new Set(existing.flatMap(mon=>(mon.version_details??[]).flatMap(v=>
  (v.encounter_details??[]).map(e=>JSON.stringify([mon.pokemon.name,v.version.name,e.method.name])))));
 const species=new Map();
 for(const [id,mask,method,min_level,max_level,chance,conditions,source] of rows){
  const [pokemon]=catalog.pokemon[id];
  for(const game of editionNames(mask)){
   if(documented.has(JSON.stringify([pokemon,game,method])))continue;
   if(!species.has(id))species.set(id,new Map());
   const versions=species.get(id);
   if(!versions.has(game))versions.set(game,[]);
   versions.get(game).push({method:{name:method},min_level,max_level,chance,condition_values:conditions.map(name=>({name})),source:sourceUrl(source)});
  }
 }
 const supplemental=[...species].map(([id,versions])=>({
  pokemon:{name:catalog.pokemon[id][0],url:'https://pokeapi.co/api/v2/pokemon/'+id+'/'},
  version_details:[...versions].map(([name,encounter_details])=>({version:{name},encounter_details})),
 }));
 return {category:'location-area',key,name,data:{...upstream,name:key,pokemon_encounters:[...existing,...supplemental]},
  source:'Serebii Pokéarth and PokéAPI',coverage:'Recorded encounters only. Open-world rates and some special encounters are still incomplete.'};
}
