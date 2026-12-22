import {gameVersions,gameName,encounterGame} from './discord-locations.js';
import {versionGroupVersions} from './game-versions.js';
import {normalize,LookupError,pretty} from './pokeapi.js';
import {mapMessage,guideMessage,encounterMessage,trainerMessage,mapsForGame,mapAssetEditions,mapSupportsGame,group} from './discord-guides.js';
import {mapBundleFor,mapEditionName,mapGameBundles,mapGameSelection,mapLocationEditionLabel,mapOptionTitle,releaseName,selectionName,selectionVersions} from './map-game-bundles.js';
import {guideFor,guides} from '../public/guide-registry.js';
import {archiveNames} from './trainer-archive.js';
import {modernArchiveNames} from './modern-trainer-archive.js';
import {referenceTrainerBattles} from './trainer-references.js';
import {hasFacilityTrainer} from './trainer-facilities.js';
import {isContextLocator,mapsFor} from '../public/map-assets.js';
import {mapImageKind} from '../public/map-gallery.js';
import {worldDirectory} from '../public/world-directory.js';
import {areaRows} from '../public/encounter-view.js';
import {encounterIndex} from './encounter-index.js';
import {extraPlaces,excludedPlace} from './place-catalog.js';
import {pageMenuRows,pageSpanLabel,selectedPage} from './discord-page-menu.js';
import {gameOptionEmoji} from './discord-game-tags.js';
import {trainerPickerResult} from './discord-trainer-picker.js';
import {trainerBundleFor,trainerGameBundles,trainerGameSelection,trainerGameVersions,trainerReleaseName} from './trainer-games.js';
import {trainerChoiceKey,trainerLookupKey} from './trainer-roles.js';
import {terariumTrainerFromLegacyBattle} from '../public/terarium-trainer-profiles.js';
export const guideCommands=['map','place','encounters','trainer','game'];
const regions=[
 ['kanto','red blue yellow red-japan green-japan blue-japan firered leafgreen lets-go-pikachu lets-go-eevee'],
 ['johto','gold silver crystal heartgold soulsilver'],
 ['hoenn','ruby sapphire emerald omega-ruby alpha-sapphire'],
 ['sinnoh','diamond pearl platinum brilliant-diamond shining-pearl'],
 ['unova','black white black-2 white-2'],
 ['kalos','x y legends-za mega-dimension'],
 ['alola','sun moon ultra-sun ultra-moon'],
 ['galar','sword shield the-isle-of-armor-sword the-isle-of-armor-shield the-crown-tundra-sword the-crown-tundra-shield'],
 ['hisui','legends-arceus'],
 ['paldea','scarlet violet the-teal-mask-scarlet the-teal-mask-violet the-indigo-disk-scarlet the-indigo-disk-violet']
];
export function regionForGame(game){
 const edition=mapBundleFor(game)?.editions[0]??game;
 return regions.find(([,games])=>games.split(' ').includes(edition))?.[0];
}
export async function resolvePlace(dex,category,name,game){
 const q=normalize(name),region=regionForGame(game),numbered=/^route-\d+(?:-[a-z0-9-]+)?$/.test(q);
 if(numbered&&!region)throw new LookupError('Choose a specific game to identify which region this route belongs to.',400);
 const route=numbered?region+'-'+q:q;
 const keys=category==='location-area'?(route.endsWith('-area')?[route]:[route,route+'-area']):numbered?[route]:[q,...(region?[region+'-'+q]:[])];
 for(const key of [...new Set(keys)]){
  try{return await dex.lookup(category,key);}catch(e){if(e.status!==404)throw e;}
 }
 if(category==='location-area'){
  try{
   const parent=await resolvePlace(dex,'location',name,game),areas=parent.data.areas||[];
   if(areas.length===1)return await dex.lookup(category,areas[0].name);
   if(areas.length>1)throw new LookupError('Multiple encounter areas: '+areas.map(a=>pretty(a.name)).join(', ')+'. Enter an area name in /encounters.',400);
  }catch(e){if(e.status!==404)throw e;}
 }
 throw new LookupError('No matching '+(category==='location-area'?'encounter area':'location')+' found for '+pretty(q)+(game?' in '+selectionName(game):'')+'.',404);
}
// Keep query state in a bot-authored title link (legacy embed or trainer container), leaving custom IDs below Discord's 100-character limit.
const trainerConditions=[
 ['edition','trainerEdition','rdtraineredition','Choose an edition'],
 ['mode','trainerMode','rdmode','Choose a mode'],
 ['season','trainerSeason','rdseason','Choose a season'],
 ['day','trainerDay','rdday','Choose a day'],
];
function stateUrl(origin,cmd,name,game,page,base,filters={}){
 const u=new URL(base||origin+'/',origin);
 if(cmd==='trainer'){
  for(const [key,value] of [['rdbattle',filters.battle],['rdstarter',filters.starter],['rdtrainer',filters.trainerBattle],['rdencounter',filters.trainerEncounterKey]]){
   if(value)u.searchParams.set(key,value);
   else u.searchParams.delete(key);
  }
  for(const [,filter,key] of trainerConditions){
   if(filters[filter])u.searchParams.set(key,filters[filter]);
   else u.searchParams.delete(key);
  }
 }
 if(filters.edition)u.searchParams.set('rdedition',filters.edition);
 if(filters.method)u.searchParams.set('rdmethod',filters.method);
 u.searchParams.set('rdcmd',cmd);u.searchParams.set('rdname',name);u.searchParams.set('rdgame',game||'all');u.searchParams.set('rdpage',String(page));
 return u.href;
}
const cid=(cmd,owner,action,page=1)=>['rdguide',cmd,owner,action,page].join(':');
export const display=content=>({type:10,content});
export const separator=()=>({type:14,divider:true,spacing:1});
export const spriteRow=(content,url,description)=>url?{
 type:9,components:[display(content)],accessory:{type:11,media:{url},...(description?{description}:{})},
}:display(content);
export const resultCard=(embed,children,allowed_mentions)=>({
 flags:32768,content:null,embeds:null,components:[{type:17,accent_color:embed.color,components:children}],allowed_mentions,
});
function spriteRows(embeds){
 return embeds.flatMap((mon,index)=>{
  const details=mon.description||'';
  const row=spriteRow('**'+mon.title+'**'+(details?'\n'+details:''),mon.thumbnail?.url);
  return index?[separator(),row]:[row];
 });
}
function mapControlRows(maps,page,owner,location,game,emojiIds){
 // Discord allows 25 options per select and five action rows per message.
 const menuSize=25,needsRangePicker=maps.length>menuSize*5;
 const visibleMaps=needsRangePicker?menuSize*4:menuSize*5;
 const start=Math.floor((page-1)/visibleMaps)*visibleMaps;
 const end=Math.min(start+visibleMaps,maps.length);
 const rows=[];
 if(needsRangePicker){
  const rangeCount=Math.ceil(maps.length/visibleMaps);
  const firstRange=Math.max(0,Math.min(start/visibleMaps-Math.floor(menuSize/2),rangeCount-menuSize));
  const options=Array.from({length:Math.min(menuSize,rangeCount)},(_,index)=>{
   const offset=(firstRange+index)*visibleMaps;
   const last=Math.min(offset+visibleMaps,maps.length)-1;
   return {
    label:pageSpanLabel(mapOptionTitle(maps[offset]),mapOptionTitle(maps[last])),
    value:maps[offset].id,default:offset===start,
   };
  });
  rows.push({type:1,components:[{
   type:3,custom_id:cid('map',owner,'map',0),min_values:1,max_values:1,options,placeholder:'Choose a map range',
  }]});
 }
 const clipOption=value=>value.length>100?value.slice(0,99)+'…':value;
 const exclusiveLocation=mapLocationEditionLabel(location,game);
 for(let offset=start;offset<end;offset+=menuSize){
  const last=Math.min(offset+menuSize,end);
  const options=maps.slice(offset,last).map((asset,index)=>{
   const editions=exclusiveLocation?[]:mapAssetEditions(asset,game);
   const edition=editions.map(mapEditionName).join(' / ');
   const detail=[edition,isContextLocator(asset,location)?'Nearby area on the in-game map':mapImageKind(asset,location)].filter(Boolean).join(' · ');
   return {
    label:clipOption(mapOptionTitle(asset)),
    value:asset.id,default:offset+index+1===page,
    ...(detail?{description:clipOption(detail)}:{}),
    ...(editions.length===1?gameOptionEmoji(editions[0],emojiIds):{}),
   };
  });
  rows.push({type:1,components:[{
   type:3,custom_id:cid('map',owner,'map',offset+1),min_values:1,max_values:1,options,
   placeholder:maps.length>menuSize?pageSpanLabel(options[0].label,options.at(-1).label):'Choose a map',
  }]});
 }
 return rows;
}
export function guidePicker(cmd,name,owner,origin,versions=[],emojiIds){
 const choices=versions.map(value=>({label:cmd==='trainer'?trainerBundleFor(value)?.name??trainerReleaseName(value)
  :mapBundleFor(value)?.name??gameName(value),value,...gameOptionEmoji(value,emojiIds)}));
 const components=[];
 for(let start=0;start<choices.length;start+=25){
  const options=choices.slice(start,start+25);
  const placeholder=choices.length>25?pageSpanLabel(options[0].label,options.at(-1).label):'Select a game';
  components.push({type:1,components:[{type:3,custom_id:cid(cmd,owner,'pick'+start),placeholder,min_values:1,max_values:1,options}]});
 }
 return {content:null,embeds:[{title:cmd==='game'?'Game encyclopedia':pretty(name),description:choices.length?'Choose a game with matching documented data.':'No matching game records are currently available. Missing data does not prove absence.',url:stateUrl(origin,cmd,name,null,1),color:0x27C7E8}],components,allowed_mentions:{parse:[]}};
}
export function readGuideControl(data,owner,message,origin){
 const parts=String(data?.custom_id||'').split(':');
 if(parts.length!==5||parts[0]!=='rdguide')return null;
 const [,cmd,expectedOwner,action,page]=parts;
 if(!guideCommands.includes(cmd)||!/^\d{1,22}$/.test(expectedOwner))return null;
 const trainerAction=cmd==='trainer'&&(['trainer-game','trainer-battle','trainer-starter'].includes(action)||
  trainerConditions.some(([key])=>action==='trainer-'+key));
 if(!(/^(menu|prev|next|pick\d+)$/.test(action)||cmd!=='map'&&action==='browse'||cmd==='map'&&action==='map'||cmd==='encounters'&&action==='method'||['place','game'].includes(cmd)&&action==='edition'||trainerAction))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const container=message?.components?.find(c=>c.type===17);
 const header=container?.components?.[0];
 const heading=header?.type===9?header.components?.[0]?.content||'':header?.content||'';
 const containerUrl=heading.match(/^## \[[^\n]*?\]\((https?:\/\/[^\s)]+)\)/)?.[1];
 const url=new URL(message?.embeds?.[0]?.url||containerUrl||'/',origin);
 if(url.origin!==origin||url.searchParams.get('rdcmd')!==cmd)return null;
 let name=cmd==='trainer'?trainerLookupKey(url.searchParams.get('rdname')):normalize(url.searchParams.get('rdname'));
 const pickingGame=action.startsWith('pick')||action==='trainer-game';
 const selectGame=cmd==='trainer'?trainerGameSelection:mapGameSelection;
 const game=selectGame(pickingGame?data.values?.[0]:url.searchParams.get('rdgame'));
 // Cards published before these identity splits still carry the bare name.
 if(cmd==='trainer'&&trainerBundleFor(game)){
  const previousBattle=url.searchParams.get('rdencounter')??url.searchParams.get('rdbattle');
  const terariumTrainer=game==='bundle-sv'?terariumTrainerFromLegacyBattle(previousBattle):undefined;
  name=terariumTrainer??trainerChoiceKey(name,game);
 }
 if(pickingGame&&!data.values?.[0])return null;
 const filters={};
 if(cmd==='trainer'){
  const browsing=url.searchParams.has('rdtrainer');
  if(trainerAction&&(!browsing||data.values?.length!==1||!trainerBundleFor(game)))return null;
  const starter=action==='trainer-starter'?data.values[0]:url.searchParams.get('rdstarter');
  if(action==='trainer-starter'&&!/^[a-z0-9-]{1,79}$/.test(starter??''))return null;
  if(browsing){
   filters.trainerBattle=['trainer-game','trainer-edition'].includes(action)?1:action==='trainer-battle'?selectedPage(data):Number(url.searchParams.get('rdtrainer'))||1;
   if(filters.trainerBattle===null)return null;
  }else{
   const battle=url.searchParams.get('rdbattle');
   if(battle)filters.battle=battle;
  }
  if(starter&&action!=='trainer-game')filters.starter=starter;
  for(const [key,filter,param] of trainerConditions){
   const selecting=action==='trainer-'+key;
   const value=selecting?data.values?.[0]:url.searchParams.get(param);
   if(selecting&&!/^[a-z0-9-]{1,79}$/.test(value??''))return null;
   if(value&&action!=='trainer-game')filters[filter]=value;
  }
  if(trainerConditions.some(([key])=>action==='trainer-'+key)){
   const encounter=url.searchParams.get('rdencounter');
   if(encounter&&encounter.length<=128)filters.trainerEncounterKey=encounter;
  }
 }
 if(action==='map'){
  const mapId=data.values?.[0];
  if(data.values?.length!==1||typeof mapId!=='string'||mapId.length===0||mapId.length>100)return null;
  filters.mapId=mapId;
 }
 if(cmd==='encounters'){
  const method=action==='method'?data.values?.[0]:url.searchParams.get('rdmethod');
  if(action==='method'&&(data.values?.length!==1||!/^[a-z0-9-]{1,80}$/.test(method??'')))return null;
  if(method)filters.method=method;
 }
 if(cmd==='place'||cmd==='game'){
  const edition=action==='edition'?data.values?.[0]:url.searchParams.get('rdedition');
  if(action==='edition'&&(data.values?.length!==1||!edition))return null;
  if(edition){
   if(!mapBundleFor(game)?.versions.includes(edition))return null;
   filters.edition=edition;
  }
 }
 const target=action==='browse'?selectedPage(data):action==='prev'||action==='next'?Math.max(1,Math.min(10000,Number(page)||1)):1;
 if(target===null)return null;
 return {cmd,name,action,game,page:target,...(Object.keys(filters).length?{filters}:{})};
}

function trainerControlRows(selection,owner,emojiIds){
 const {game,games,battle,battles,starter,starters,rosterOnly}=selection;
 const select=(action,placeholder,options)=>({type:1,components:[{
  type:3,custom_id:cid('trainer',owner,action),placeholder,min_values:1,max_values:1,options,
 }]});
 const rows=[select('trainer-game','Choose a game',games.map(value=>({
  value,label:trainerBundleFor(value).name,default:value===game,...gameOptionEmoji(value,emojiIds),
 })))];
 const addCondition=([key,,,placeholder])=>{
  const options=selection[key==='day'?'days':key+'s'];
  if(options?.length>1)rows.push(select('trainer-'+key,placeholder,options.map(option=>({
   ...option,default:option.value===selection[key],
   ...(key==='edition'&&option.value!=='all'?gameOptionEmoji(option.value,emojiIds):{}),
  }))));
 };
 trainerConditions.slice(0,2).forEach(addCondition);
 if(battles.length>1){
  // Reserve two slots for navigation in the same Discord select menu.
  const size=battles.length>25?23:25;
  const start=Math.floor((battle-1)/size)*size;
  const end=Math.min(start+size,battles.length);
  const options=battles.slice(start,end).map((label,i)=>({
   label:label.length>100?label.slice(0,99)+'…':label,value:String(start+i+1),default:start+i+1===battle,
  }));
  if(start>0)options.unshift({label:rosterOnly?'Earlier sets':'Earlier battles',value:String(start-size+1)});
  if(end<battles.length)options.push({label:rosterOnly?'More sets':'More battles',value:String(end+1)});
  rows.push(select('trainer-battle',rosterOnly?'Choose Pokémon sets':'Choose a battle',options));
 }
 trainerConditions.slice(2).forEach(addCondition);
 if(starters.length)rows.push(select('trainer-starter','Choose your starter',starters.map(option=>({...option,default:option.value===starter}))));
 return rows;
}

export function withGuideControls(payload,cmd,name,game,owner,origin,filters={}){
 const {editionOptions,selectedEdition,encounterOptions,encounterMethod,encounterRows=[],placeRows=[],trainerRoster,trainerSelection,pageLabels=[],...message}=payload;
 const embed=message.embeds[0],match=embed.description?.match(/(?:Map|Guide page|Battle|Page)\s+(\d+)\s*(?:of|\/)\s*(\d+)/i),page=Number(match?.[1]||1),total=Number(match?.[2]||1);
 if(trainerSelection){
  game=trainerSelection.game;
  filters={...filters,battle:undefined,trainerBattle:trainerSelection.battle,starter:trainerSelection.starter,
   trainerEncounterKey:trainerSelection.encounterKey};
  for(const [key,filter] of trainerConditions)filters[filter]=trainerSelection[key];
 }
 embed.url=stateUrl(origin,cmd,name,game,page,embed.url,{...filters,edition:selectedEdition??filters.edition,method:encounterMethod});
 if(cmd==='map'){
  const location=new URL(embed.url).searchParams.get('key');
  const components=total>1?mapControlRows(mapsForGame(location,game),page,owner,location,game,filters.emojiIds):[];
  return {...payload,content:null,components};
 }
 const pageUnit=cmd==='trainer'&&!trainerRoster?(trainerSelection?'Team':'Battle'):'Page';
 const pagePrompt=cmd==='trainer'?(trainerRoster?'Choose Pokémon sets':trainerSelection?'Choose a team':'Choose a battle'):cmd==='encounters'?'Choose Pokémon':'Choose a section';
 const pageRows=trainerSelection?[]:pageMenuRows(page,pageLabels,kind=>cid(cmd,owner,'browse',kind==='range'?0:1),pagePrompt);
 const components=[];
 if(editionOptions?.length>1)components.push({type:1,components:[{
  type:3,custom_id:cid(cmd,owner,'edition'),min_values:1,max_values:1,placeholder:'Choose an edition',
  options:editionOptions.map(value=>({value,label:releaseName(value),default:value===selectedEdition,...gameOptionEmoji(value,filters.emojiIds)})),
 }]});
 for(let start=0;start<(encounterOptions?.length??0);start+=25){
  components.push({type:1,components:[{
   type:3,custom_id:cid(cmd,owner,'method',start),min_values:1,max_values:1,placeholder:'Choose an encounter type',
   options:encounterOptions.slice(start,start+25),
  }]});
 }
 if(cmd==='place'){
  const description=embed.description.replace(/\n\nPage \d+ of \d+$/,'');
  const children=[display('## ['+embed.title+']('+embed.url+')\n'+description)];
  if(embed.fields?.length)children.push(separator(),...embed.fields.map(field=>display('**'+field.name+'**\n'+field.value)));
  if(embed.image)children.push({type:12,items:[{media:{url:embed.image.url},description:embed.title+' map'}]});
  const rows=spriteRows(placeRows);
  if(rows.length)children.push(separator(),...rows);
  children.push(separator(),display('-# '+embed.footer.text),...components,...pageRows);
  return resultCard(embed,children,payload.allowed_mentions);
 }
 if(cmd==='encounters'){
  const [selection,method]=embed.description.split('\n');
  const caption=encounterMethod?'-# '+selection+' · '+method:'-# '+selection+'\n'+method;
  const children=[display('## ['+embed.title+']('+embed.url+')\n'+caption)];
  if(encounterRows.length){
   children.push(separator());
   for(const {name,details,sprite} of encounterRows)children.push(spriteRow('**'+name+'**\n'+details,sprite,name+' sprite'));
  }
  children.push(separator(),display('-# '+embed.footer.text+(total>1?' · Page '+page+' of '+total:'')),...components,...pageRows);
  return resultCard(embed,children,payload.allowed_mentions);
 }
 if(cmd==='trainer'){
  const [location,battle,...metadata]=embed.description.split('\n');
  // Avoid repeating the area when it already appears in the location heading.
  const namedBattle=battle?.match(/^\*\*(.+?) — (.+)\*\*$/);
  const area=namedBattle?.[2];
  const place=location.split(' • ').at(-1);
  const shortBattle=area&&(place===area||place.endsWith(' '+area))?'**'+namedBattle[1]+'**':battle;
  const reward=metadata.find(line=>line.startsWith('Prize money: '));
  const conditions=metadata.filter(line=>line!==reward&&!/^(?:Battle|Page) \d+ of \d+$/.test(line));
  const summary=[shortBattle,reward?.replace('Prize money: ','**Prize:** ')].filter(Boolean).join(' · ');
  const heading=['## ['+embed.title+']('+embed.url+')','-# '+location,summary,...conditions].filter(Boolean).join('\n');
  const children=[spriteRow(heading,embed.thumbnail?.url,embed.title+' trainer sprite')];
  if(trainerSelection)children.push(...trainerControlRows(trainerSelection,owner,filters.emojiIds));
  const team=spriteRows(message.embeds.slice(1));
  if(team.length)children.push(separator(),...team);
  children.push(separator(),display('-# '+(embed.footer?.text||'RotoDex • Trainer battles')+(total>1?' · '+pageUnit+' '+page+' of '+total:'')));
  children.push(...pageRows);
  return resultCard(embed,children,payload.allowed_mentions);
 }
 components.push(...pageRows);
 return {...message,content:null,components};
}
export async function guideResult(api,cmd,name,game,origin,page=1,filters={}){
 if(cmd==='trainer')return !game||filters.trainerBattle?trainerPickerResult(name,game,origin,filters):trainerMessage(name,game,origin,page,filters);
 const category=cmd==='encounters'?'location-area':'location';
 let entry;
 if(game){
  const entries=await matchingEntries(api,cmd,name);
  const versions=selectionVersions(game);
  const matches=entries.filter(e=>{
   if(cmd==='map')return mapsForGame(e.key,game).length>0;
   const documented=entryGames(e,cmd);
   return versions.some(version=>documented.has(version));
  });
  if(matches.length>1){
   entry=matches.find(e=>e.key.startsWith(regionForGame(game)+'-'));
   if(!entry)throw new LookupError('Multiple matching locations. Include the region in the name.',400);
  }else entry=matches[0];
  if(!entry)throw new LookupError('No matching documented data for this game.',404);
 }else entry=await resolvePlace(api.dex,category,name,game);
 if(cmd==='map')return mapMessage(entry,game,origin,page,filters.mapId,filters.emojiIds);
 if(cmd==='encounters')return encounterMessage(entry,game,origin,page,filters.method,filters.emojiIds);
 const bundle=mapBundleFor(game);
 if(!bundle)return guideMessage(entry,game,origin,page,filters.emojiIds);
 const documented=entryGames(entry,cmd);
 const editionOptions=bundle.versions.filter(version=>documented.has(version));
 const selectedEdition=editionOptions.includes(filters.edition)?filters.edition:editionOptions[0];
 return {...guideMessage(entry,selectedEdition,origin,page,filters.emojiIds),editionOptions,selectedEdition};
}

const sortedGames=found=>gameVersions.filter(v=>found.has(v));
function placeVersions(entry){
 const found=new Set((entry.data.version_groups||[]).flatMap(v=>versionGroupVersions[v.name]||[]));
 for(const game of gameVersions)if((encounterIndex[game]?.places.includes(entry.key)||extraPlaces(game).includes(entry.key))&&!excludedPlace(game,entry.key))found.add(game);
 for(const name of guideFor(entry.key)?.games||[]){try{const v=encounterGame(name);if(v)found.add(v);}catch{}}
 for(const v of gameVersions)if(mapsFor(entry.key).some(a=>mapSupportsGame(a,v)))found.add(v);
 for(const game of found)if(excludedPlace(game,entry.key))found.delete(game);
 return found;
}
function candidateLocations(name){
 const q=normalize(name),numbered=/^route-\d+(?:-[a-z0-9-]+)?$/.test(q);
 return numbered?regions.map(([r])=>r+'-'+q):[q];
}
async function candidates(dex,category,name){
 let keys=candidateLocations(name);
 if(category==='location-area')keys=keys.flatMap(k=>k.endsWith('-area')?[k]:[k,k+'-area']);
 const result=[];
 for(let i=0;i<keys.length;i+=5)await Promise.all(keys.slice(i,i+5).map(async k=>{try{result.push(await dex.lookup(category,k));}catch(e){if(e.status!==404)throw e;}}));
 return result;
}
function entryGames(entry,cmd){
 if(cmd==='encounters')return new Set(areaRows(entry.data).map(r=>r.game));
 if(cmd==='map')return new Set(gameVersions.filter(game=>mapsFor(entry.key).some(a=>mapSupportsGame(a,game))));
 return placeVersions(entry);
}
async function matchingEntries(api,cmd,name){
 if(cmd==='map'){
  const mapped=candidateLocations(name).filter(key=>mapsFor(key).length>0);
  if(mapped.length)return mapped.map(key=>({
   category:'location',key,name:worldDirectory[key]?.names.en??pretty(key),data:{name:key},
  }));
 }
 const entries=await candidates(api.dex,cmd==='encounters'?'location-area':'location',name);
 if(cmd==='encounters'&&!entries.length){
  const parents=await candidates(api.dex,'location',name);
  for(const parent of parents){const areas=parent.data.areas||[];if(areas.length===1)entries.push(await api.dex.lookup('location-area',areas[0].name));}
 }
 return entries;
}
export async function availableGuideGames(api,cmd,name){
 if(cmd==='game')return [...gameVersions];
 const found=new Set(),q=normalize(name);
 if(cmd==='trainer'){
  for(const guide of Object.values(guides))for(const v of guide.versions)if(v.areas.some(a=>(a.trainers||[]).some(t=>normalize(t.name)===q)))for(const game of gameVersions)if(group(game)===v.key||game===v.key)found.add(game);
  for(const game of gameVersions)if(archiveNames(game).includes(q)||modernArchiveNames(game).includes(q)||referenceTrainerBattles(q,game).length||hasFacilityTrainer(q,game))found.add(game);
  const stadium=trainerGameVersions.filter(game=>!gameVersions.includes(game)&&trainerRecords(name,game).length);
  return [...sortedGames(found),...stadium];
 }
 for(const entry of await matchingEntries(api,cmd,name))for(const game of entryGames(entry,cmd))found.add(game);
 return sortedGames(found);
}
export async function filteredGuidePicker(api,cmd,name,owner,origin,emojiIds){
 const games=await availableGuideGames(api,cmd,name);
 const bundles=cmd==='trainer'?trainerGameBundles:mapGameBundles;
 const values=bundles.filter(bundle=>bundle.versions.some(version=>games.includes(version))).map(bundle=>bundle.id);
 return guidePicker(cmd,name,owner,origin,values,emojiIds);
}
