import {aliases,categories,label,unnamed} from '../public/catalog.js';
import {supplementalPlaces} from '../public/location-supplement.js';
import {characters} from './characters.js';
import {eggGroups} from './egg-groups.js';
import {categoryOf,outsideReleaseScope} from './encyclopedia.js';
import {modernEncounterAreaKeys,modernEncounterAreaName} from './modern-encounters.js';
import {gameName,versionGroupVersions} from './game-versions.js';
import {mapBundleFor,mapExpansions,mapGameBundles,releaseName} from './map-game-bundles.js';

export const shortcuts={move:'move',ability:'ability',item:'item',berry:'berry',area:'location-area',region:'region',game:'version',nature:'nature',type:'type',character:'character',species:'pokemon-species',form:'pokemon-form',breeding:'egg-group',tm:'machine',evolution:'evolution-chain'};

const searchable=[...categories.filter(category=>!unnamed.has(category)),'character'];
const fold=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/♀/g,'f').replace(/♂/g,'m').replace(/[^\p{L}\p{N}]/gu,'');
const title=key=>label(key).replace(/^Pokemon\b/,'Pokémon');
const choicesLimit=25;

const gameFirstOptions=description=>[
 {name:'game',description:'Choose a Pokémon game bundle',type:3,required:true,autocomplete:true},
 {name:'name',description,type:3,required:true,autocomplete:true},
];
export const machineOptions=gameFirstOptions('Choose a TM, HM or TR by number or move name');
export const berryOptions=gameFirstOptions('Choose a Berry by name');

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

export function lookupGameBundle(value){
 const key=fold(value);
 if(!key)return null;
 return mapBundleFor(value)??mapGameBundles.find(bundle=>[
  bundle.key,bundle.name,bundle.name.replace(/^Pokémon /,''),...bundle.versions,...bundle.versions.map(gameName),
 ].some(name=>fold(name)===key))??null;
}

function bundleChoices(bundles,query){
 return rankedChoices(bundles.map(bundle=>({name:bundle.name,value:bundle.id,keys:[bundle.key,...bundle.editions.map(gameName)]})),query);
}

export function berrySelection(catalog,value){
 const query=fold(value);
 if(!query)return null;
 const match=Object.entries(catalog??{}).find(([key,record])=>
  query===fold(key)||query===fold(key).replace(/berry$/,'')||query===record.id);
 return match?{key:match[0],...match[1]}:null;
}

function berryChoices(catalog,options,focused,query){
 if(focused.name==='game'){
  const available=new Set(Object.values(catalog??{}).flatMap(record=>Object.keys(record.games)));
  return bundleChoices(mapGameBundles.filter(bundle=>available.has(bundle.key)),query);
 }
 const bundle=lookupGameBundle(options.find(option=>option.name==='game')?.value);
 if(!bundle||focused.name!=='name')return [];
 return rankedChoices(Object.entries(catalog??{}).filter(([,record])=>record.games[bundle.key])
  .map(([value,record])=>({value,name:record.name,keys:[value.replace(/-berry$/,''),record.id]})),query);
}

export function machineEntries(catalog,bundle){
 return (catalog?.machine??[]).flatMap(([id,,[code,move,group,moveId,itemId]])=>
  !bundle||versionGroupVersions[group]?.some(version=>bundle.versions.includes(version))?[{id,code,move,group,moveId,itemId}]:[]);
}

export function machineSelection(entries,value){
 const query=fold(value);
 if(!query)return undefined;
 if(/^\d+$/.test(query))return entries.find(entry=>entry.id===query);
 const codeKey=code=>fold(code).replace(/^(tm|hm|tr)0+(?=\d)/,'$1');
 const code=codeKey(query);
 return entries.find(entry=>codeKey(entry.code)===code||fold(entry.move)===query);
}

function machineChoices(catalog,options,focused,query){
 if(focused.name==='game'){
  const available=new Set(machineEntries(catalog).flatMap(({group})=>versionGroupVersions[group]??[]));
  return bundleChoices(mapGameBundles.filter(bundle=>bundle.versions.some(version=>available.has(version))),query);
 }
 const bundle=lookupGameBundle(options.find(option=>option.name==='game')?.value);
 if(!bundle||focused.name!=='name')return [];
 const byMachine=new Map();
 for(const {id,code,move,group} of machineEntries(catalog,bundle)){
  const name=code+' · '+move;
  const existing=byMachine.get(name);
  if(existing){existing.keys.push(id);continue;}
  const [version]=versionGroupVersions[group];
  const expansion=mapExpansions[version]?.[1];
  const number=String(Number(code.slice(2)));
  byMachine.set(name,{name:name+(expansion?' · '+expansion:''),value:id,keys:[code,code.slice(0,2)+number,move,number]});
 }
 return rankedChoices([...byMachine.values()].sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true})),query);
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
 if(command==='tm')return machineChoices(await loadDiscordAsset(assets,origin,'discord-catalog.json'),options,focused,query);
 if(command==='berry')return berryChoices(await loadDiscordAsset(assets,origin,'discord-berries.json'),options,focused,query);
 if(command==='breeding'&&focused.name==='name')return rankedChoices(eggGroups.map(group=>({
  name:group.name,value:group.key,keys:[group.id,...group.aliases,group.name+' Egg Group'],
 })),query);
 if(command==='form'&&focused.name==='name'){
  const catalog=await loadDiscordAsset(assets,origin,'discord-forms.json');
  const forms=Object.entries(catalog?.forms??{}).filter(([, [,,,,games]])=>games.length);
  const countBySpecies=new Map();
  for(const [, [,,species]] of forms)countBySpecies.set(species,(countBySpecies.get(species)??0)+1);
  const choices=forms.filter(([, [,,species]])=>countBySpecies.get(species)>1)
   .map(([value,[id,,,,,,name]])=>({value,name:name||title(value),keys:[id]}));
  return rankedChoices(choices,query);
 }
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
 const rows=namedRows(catalog,category);
 return rankedChoices(command==='type'?rows.filter(row=>row.value!=='shadow'):rows,query);
}
