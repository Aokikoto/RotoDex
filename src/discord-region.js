import {gameOptionEmoji,gameTag} from './discord-game-tags.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {LookupError} from './pokeapi.js';
import {gameReleaseSource,regionIdKeys,regions} from './region-data.js';
import {regionMaps} from './region-maps.js';
import {regionReleases} from './region-releases.js';

const roleNames={
 professor:'Professor',starters:'Starters',champion:'Champion',villains:'Regional Villains',
 gyms:'Gym Leaders',league:'Elite Four',frontier:'Frontier Brains',
};
const overviewRoles=['professor','starters','champion','villains'];
const normal=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const regionEntries=Object.entries(regions);
const dateFormat=new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'});
const renderDateRange=range=>range.split('/').map(date=>dateFormat.format(new Date(date))).join(' – ');
const playableIn=(region,bundle)=>region.games[bundle.key]?.releases??bundle.editions;
const bundlesFor=region=>mapGameBundles.filter(bundle=>Object.hasOwn(region.games,bundle.key));
function mapViews(key,bundle,release){
 const images=regionMaps[key]?.[release]??regionMaps[key]?.[bundle.key];
 return Array.isArray(images)?images:(images?[images]:[]);
}
const unique=values=>[...new Set(values.filter(Boolean))];
const field=(name,value,inline=false)=>({name,value,inline});

function regionKey(query){
 const key=normal(query);
 if(/^\d+$/.test(key))return regionIdKeys[Number(key)-1];
 return regionEntries.find(([id,region])=>[id,normal(region.name),...region.aliases].includes(key))?.[0];
}

export function regionChoices(query){
 const prefix=normal(query);
 const numeric=regionKey(query);
 return regionEntries.filter(([id,region])=>/^\d+$/.test(prefix)?id===numeric
  :[id,normal(region.name),...region.aliases].some(value=>value.includes(prefix)))
  .map(([value,region])=>({name:region.name,value}));
}

export function readRegionControl(data,owner){
 const match=/^rdregion:([a-z-]+):(\d{1,22}):(game|release|map)(?::(bundle-[a-z0-9-]+))?(?::([a-z0-9-]+))?$/.exec(data?.custom_id??'');
 if(!match)return null;
 const [,key,expectedOwner,action,bundleId,state]=match;
 if(owner!==expectedOwner)return {forbidden:true};
 if(!Object.hasOwn(regions,key)||data.values?.length!==1)return null;
 const region=regions[key];
 const selected=data.values[0];
 if(typeof selected!=='string')return null;
 if(action==='game'){
  if(!bundleId&&!state&&(selected==='overview'||bundlesFor(region).some(bundle=>bundle.id===selected))){
   return {regionKey:key,regionBundle:selected};
  }
  return null;
 }
 const bundle=mapBundleFor(bundleId);
 if(!bundle||!Object.hasOwn(region.games,bundle.key))return null;
 const editions=playableIn(region,bundle);
 if(action==='release'){
  if(!editions.includes(selected))return null;
  if(state&&!mapViews(key,bundle,selected).some(map=>map.id===state))return null;
  return {regionKey:key,regionBundle:bundle.id,regionRelease:selected,...(state?{regionMap:state}:{})};
 }
 if(editions.includes(state)&&mapViews(key,bundle,state).some(map=>map.id===selected)){
  return {regionKey:key,regionBundle:bundle.id,regionRelease:state,regionMap:selected};
 }
 return null;
}

function menu(customId,placeholder,options,selection){
 return {type:1,components:[{type:3,custom_id:customId,placeholder,min_values:1,max_values:1,
  options:options.map(option=>({...option,default:option.value===selection})),
 }]};
}

function overviewFields(region,bundles){
 const profiles=bundles.flatMap(bundle=>playableIn(region,bundle).map(release=>{
  const profile=region.games[bundle.key];
  return {...profile,...profile.editions?.[release]};
 }));
 return [
  field('Generations',unique(bundles.flatMap(bundle=>playableIn(region,bundle)
   .map(release=>'Generation '+regionReleases[release].generation))).join(' · ')),
  field('Games',bundles.map(bundle=>bundle.name).join('\n')),
  ...overviewRoles.flatMap(role=>{
   const values=unique(profiles.map(profile=>profile[role]));
   return values.length?[field(roleNames[role],values.join('\n'))]:[];
  }),
 ];
}

function releaseFields(profile,release,map){
 const {generation,platform,launch,source}=regionReleases[release];
 const roles={...profile,...profile.editions?.[release]};
 return [
  field('Generation',String(generation),true),
  field('Platform',platform,true),
  field('Original Release',launch.map(([territory,date])=>'**'+territory+'** · '+renderDateRange(date)).join('\n')),
  ...Object.entries(roleNames).flatMap(([key,label])=>roles[key]?[field(label,roles[key])]:[]),
  ...Object.entries(roles.other??{}).map(([label,value])=>field(label,value)),
  field('Sources',[
   '[Release dates]('+(source??gameReleaseSource)+')',
   map?'['+map.title+']('+map.source+')':null,
  ].filter(Boolean).join(' · ')),
 ];
}

export function regionResult(query,owner,{regionBundle='overview',regionRelease,regionMap,emojiIds}={}){
 const key=regionKey(query);
 if(!key)throw new LookupError('Choose a main-series region or expansion area.',404);
 const region=regions[key];
 const bundles=bundlesFor(region);
 const bundle=bundles.find(entry=>entry.id===regionBundle);
 const editions=bundle?playableIn(region,bundle):[];
 const release=editions.includes(regionRelease)?regionRelease:editions[0];
 const profile=bundle?region.games[bundle.key]:null;
 const details=release?regionReleases[release]:null;
 const maps=release?mapViews(key,bundle,release):[];
 const map=(regionMap&&maps.find(image=>image.id===regionMap))||maps[0];
 const embed={
  title:region.name,
  url:region.source,
  description:release?[releaseName(release)+' '+gameTag(release,emojiIds),profile.setting].filter(Boolean).join('\n'):undefined,
  fields:release?releaseFields(profile,release,map):overviewFields(region,bundles),
  thumbnail:details?.cover?{url:details.cover}:undefined,
  image:map?{url:map.url}:undefined,
  color:0x27C7E8,
  footer:{text:release?'RotoDex · Bulbapedia · Bulbagarden Archives':'RotoDex · Bulbapedia'},
 };
 const components=[];
 if(/^\d{1,22}$/.test(owner??'')){
  const id='rdregion:'+key+':'+owner;
  components.push(menu(id+':game','Choose a game',[
   {value:'overview',label:'Region overview'},
   ...bundles.map(entry=>({value:entry.id,label:entry.name,...gameOptionEmoji(entry.id,emojiIds)})),
  ],bundle?.id??'overview'));
  if(editions.length>1)components.push(menu(id+':release:'+bundle.id+(map?.id?':'+map.id:''),'Choose a release',editions.map(value=>({
   value,label:releaseName(value),...gameOptionEmoji(value,emojiIds),
  })),release));
  if(maps.length>1)components.push(menu(id+':map:'+bundle.id+':'+release,'Choose a Town Map',maps.map(({id:value,label,description})=>({
   value,label,...(description?{description}:{}),
  })),map.id));
 }
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}
