import {aliases,categories,label,unnamed} from '../public/catalog.js';
import {supplementalPlaces} from '../public/location-supplement.js';
import {characters} from './characters.js';
import {categoryOf,outsideReleaseScope} from './encyclopedia.js';
import {modernEncounterAreaKeys,modernEncounterAreaName} from './modern-encounters.js';
import {versionGroupVersions} from './game-versions.js';
import {mapExpansions,mapGameBundles,releaseName} from './map-game-bundles.js';

export const shortcuts={move:'move',ability:'ability',item:'item',berry:'berry',area:'location-area',region:'region',game:'version',nature:'nature',type:'type',character:'character',species:'pokemon-species',form:'pokemon-form',breeding:'egg-group',tm:'machine',evolution:'evolution-chain'};

const searchable=[...categories.filter(category=>!unnamed.has(category)),'character'];
const fold=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/♀/g,'f').replace(/♂/g,'m').replace(/[^\p{L}\p{N}]/gu,'');
const title=key=>label(key).replace(/^Pokemon\b/,'Pokémon');
const choicesLimit=25;

export async function loadDiscordAsset(assets,origin,file){
 if(!assets)return null;
 try{
  const asset=await assets.fetch(new Request(origin+'/'+file,{signal:AbortSignal.timeout(1800)}));
  return asset.ok?await asset.json():null;
 }catch{return null;}
}

function rankedChoices(rows,query){
 const results=[];
 const seen=new Set();
 for(const {name,value,keys=[]} of rows){
  if(!value||value.length>80)continue;
  const matches=[name,value,...keys].map(fold).filter(Boolean);
  const rank=!query?0:matches.some(key=>key===query)?0:matches.some(key=>key.startsWith(query))?1:matches.some(key=>key.includes(query))?2:3;
  if(rank<3)results.push({name:name.slice(0,100),value,rank});
 }
 return results.sort((a,b)=>a.rank-b.rank).filter(row=>{
  if(seen.has(row.value))return false;
  seen.add(row.value);
  return true;
 }).slice(0,choicesLimit).map(({name,value})=>({name,value}));
}

function describeMachine([code,move,group]){
 const versions=versionGroupVersions[group];
 const bundle=mapGameBundles.find(candidate=>versions?.some(version=>candidate.versions.includes(version)));
 const expansion=mapExpansions[versions?.[0]]?.[1];
 const game=bundle?.name.replace(/^Pokémon /,'')??versions?.map(releaseName).join(' / ')??title(group);
 return {name:code+' · '+move+' · '+game+(expansion?' · '+expansion:''),keys:[code,move,game]};
}

function namedRows(catalog,category){
 const local=new Map();
 if(category==='character')for(const character of characters)local.set(character.name,title(character.name));
 if(category==='location')for(const [key,place] of Object.entries(supplementalPlaces))local.set(key,place.names.en);
 if(category==='location-area')for(const key of modernEncounterAreaKeys())local.set(key,modernEncounterAreaName(key));
 if(category==='item')local.set('pokegear','Pokégear');
 const records=Array.from(local,([value,name])=>({value,name:name??title(value)}));
 for(const [value,id,display,more] of catalog?.[category]??[]){
  if(local.has(value)||outsideReleaseScope(category,value))continue;
  if(category==='machine'&&Array.isArray(display)){
   records.push({value,...describeMachine(display)});continue;
  }
  const name=display??(unnamed.has(category)?title(category)+' #'+value:title(value));
  records.push({value,name,keys:[id,...(more?[...more.split(' '),more]:[])]});
 }
 return records;
}

export async function lookupChoices(command,options,assets,origin){
 const focused=options?.find(option=>option.focused);
 if(!focused)return [];
 const query=fold(focused.value);
 if(command==='lookup'&&focused.name==='category'){
  return rankedChoices([...searchable,...unnamed].map(value=>({
   value,name:title(value),keys:Object.keys(aliases).filter(alias=>aliases[alias]===value),
  })),query);
 }
 if(command==='search'&&focused.name==='query'){
  if(!query)return [];
  const catalog=await loadDiscordAsset(assets,origin,'discord-catalog.json');
  return rankedChoices(searchable.flatMap(category=>namedRows(catalog,category).map(row=>({...row,name:row.name+' · '+title(category)}))),query);
 }
 let category=Object.hasOwn(shortcuts,command)?shortcuts[command]:null;
 if(command==='pokemon')category='pokemon';
 if(command==='lookup'){
  try{category=categoryOf(options.find(option=>option.name==='category')?.value?.toLowerCase().trim());}catch{return [];}
 }
 if(!category||command==='game'||focused.name!=='name')return [];
 const catalog=category==='character'?null:await loadDiscordAsset(assets,origin,'discord-catalog.json');
 return rankedChoices(namedRows(catalog,category),query);
}
