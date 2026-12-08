import {berrySelection,loadDiscordAsset,lookupGameBundle} from './discord-catalog.js';
import {itemArtwork} from './discord-item.js';
import {berryEffects} from './berry-effects.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {clipTypeText,typeReferences} from './discord-type-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {mapBundleFor,mapExpansions,mapGameBundles,releaseName} from './map-game-bundles.js';
import {LookupError} from './pokeapi.js';

const views={details:'Details',locations:'Where to Obtain',contest:'Contest Use'};
const clip=(text,max)=>text.length>max?text.slice(0,max-1)+'…':text;
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});
const validKey=value=>/^[a-z0-9][a-z0-9-]{0,39}$/.test(value);
const editionsOf=value=>value.split(' ').filter(Boolean);
const sourceName=editions=>editions.map(releaseName).join(' / ');
const flavorStats=[['spic','Coolness'],['dry','Beauty'],['sweet','Cuteness'],['bitter','Cleverness'],['sour','Toughness']];
const blockColors={red:'Coolness',blue:'Beauty',pink:'Cuteness',green:'Cleverness',yellow:'Toughness'};

function recordScope(value,bundle,emojiIds){
 const editions=editionsOf(value);
 const expansions=[...new Set(editions.map(edition=>mapExpansions[edition]?.[1]).filter(Boolean))];
 const base=editions.filter(edition=>bundle.editions.includes(edition));
 if(expansions.length)return expansions.join(' / ');
 if(!base.length||base.length===bundle.editions.length)return '';
 return [sourceName(base),gameTags(base,emojiIds)].filter(Boolean).join(' ');
}

function itemDescription(details){
 const text=(details.description??[]).map(([description,editions])=>{
  const names=sourceName(editionsOf(editions));
  return '**Bag description'+(names?' · '+names:'')+'**\n'+description;
 }).join('\n\n');
 return text||'No in-game bag description documented for this bundle.';
}

function detailsFields(record,bundle,details,emojiIds){
 const effects=berryEffects(record.key,bundle.key);
 const outside=[effects.field,...(details.field??[]).map(([[name,text],scope])=>{
  const game=recordScope(scope,bundle,emojiIds);
  return '**'+name+'** · '+text+(game?' · '+game:'');
 })].filter(Boolean);
 const fields=[
  {name:'In Battle',value:typeReferences(effects.battle,emojiIds)},
  {name:'Outside Battle',value:clipTypeText(typeReferences(outside.join('\n\n'),emojiIds)||'No documented field effect for this Berry.',1024)},
 ];
 if(details.growth){
  const [time,yieldText,cycle]=details.growth;
  fields.push({name:'Growth and Harvest',value:(cycle?time+' per growth cycle':'Ready after '+time)+(yieldText?' · '+yieldText+' per plant':'')});
 }
 return fields;
}

function contestField([name,text],scope,bundle,emojiIds){
 const game=recordScope(scope,bundle,emojiIds);
 const color=text.match(/\b(red|blue|pink|green|yellow) berr/i)?.[1]?.toLowerCase();
 const stats=flavorStats.filter(([flavor])=>text.toLowerCase().includes(flavor)).map(([,stat])=>stat);
 if(bundle.key==='oras'&&color)stats.push(blockColors[color]);
 const conditions=stats.map(stat=>stat==='Cleverness'&&['rs','emerald','dp','platinum'].includes(bundle.key)?'Smartness':stat);
 const condition=conditions.length?'Raises '+[...new Set(conditions)].join(' and ')+'.':'';
 return {name,value:clip([text,condition,game].filter(Boolean).join('\n'),1024)};
}

export function berryMessage(record,bundle,origin,owner,{view='details',page=1,emojiIds}={}){
 const details=record.games[bundle.key];
 if(view==='contest'&&!details.contest?.length)view='details';
 const embed={title:clip(record.name+(view==='details'?'':' — '+views[view]),256),description:bundle.name,
  color:0x27C7E8,footer:{text:'RotoDex · Bulbapedia · Serebii'}};
 if(record.item)embed.url=origin+'/?'+new URLSearchParams({category:'item',key:record.item});
 const art=itemArtwork({key:record.key,data:{}});
 if(art)embed.thumbnail={url:art.url};
 const id=action=>['rdberry',action,record.key,owner,bundle.id,view].join(':');
 const components=[];
 if(owner){
  components.push(select(id('view'),'Choose a Berry view',Object.entries(views)
   .filter(([value])=>value!=='contest'||details.contest?.length)
   .map(([value,label])=>({value,label,default:value===view}))));
  const available=mapGameBundles.filter(choice=>record.games[choice.key]);
  if(available.length>1)components.push(select(id('game'),'Choose a game bundle',available.map(choice=>({
   value:choice.id,label:choice.name,default:choice.id===bundle.id,...gameOptionEmoji(choice.id,emojiIds),
  }))));
 }
 if(view==='details'){
  embed.description+='\n\n'+itemDescription(details);
  embed.fields=detailsFields(record,bundle,details,emojiIds);
 }else if(view==='locations'){
  const locations=(details.locations??[]).map(([[method,location],editions])=>({
   name:clip(location,256),menuLabel:location,
   value:clip([location.length>256?location:null,method,recordScope(editions,bundle,emojiIds)].filter(Boolean).join(' · '),1024),
  }));
  const result=fieldPage(locations,page,8);
  embed.fields=result.fields;
  if(!locations.length)embed.description+='\nNo documented acquisition locations for this bundle.';
  if(owner)components.push(...pageMenuRows(result.index,result.labels,id,'Choose a location range'));
 }else{
  embed.fields=details.contest.map(([recipe,editions])=>contestField(recipe,editions,bundle,emojiIds));
 }
 embed.description=clip(embed.description,3500);
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readBerryControl(data,owner){
 const [prefix,action,berryKey,expectedOwner,game,view,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdberry'||rest.length||!validKey(berryKey)||!/^\d{1,22}$/.test(expectedOwner)||!mapBundleFor(game)||!Object.hasOwn(views,view))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={berryKey,game,view,page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 if(action==='game'&&mapBundleFor(value))return {...state,game:value};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&view==='locations'&&page)return {...state,page};
 return null;
}

export async function berryResult(assets,query,origin,owner,{game,...options}={}){
 const catalog=await loadDiscordAsset(assets,origin,'discord-berries.json');
 if(!catalog)throw new LookupError('The Berry catalog is temporarily unavailable.',503);
 const record=berrySelection(catalog,query);
 if(!record)throw new LookupError('Choose a Berry from the suggestions.',404);
 const bundle=game?lookupGameBundle(game):mapGameBundles.findLast(choice=>record.games[choice.key]);
 if(!bundle)throw new LookupError('Choose a game bundle from the suggestions.',400);
 if(!record.games[bundle.key])throw new LookupError(record.name+' is not documented for '+bundle.name+'.',404);
 return berryMessage(record,bundle,origin,owner,options);
}
