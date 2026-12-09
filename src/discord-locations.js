import {pretty} from './pokeapi.js';
import {gameVersions,gameName} from './game-versions.js';
import {mapBundlesForVersions,mapBundleFor,mapGameSelection,releaseName,selectionName} from './map-game-bundles.js';
import {fieldPage,pageMenuRows,pageSpanLabel,selectedPage} from './discord-page-menu.js';
import {combineEncounterRows,encounterConditionText,encounterSlotText} from '../public/encounter-slots.js';
import {gameOptionEmoji,gameSquare,gameTags} from './discord-game-tags.js';
import {typeTags} from './discord-type-tags.js';
export {gameVersions,gameName,gameChoices,encounterGame} from './game-versions.js';

const locationName=s=>pretty(s).replace(/ Area$/,'');
const methodName=s=>({walk:'Walking','poke-radar':'Poké Radar','old-rod':'Old Rod','good-rod':'Good Rod','super-rod':'Super Rod','in-game-trade':'In-game trade'}[s]||pretty(s));
function groupedEncounterRecords(rows,selectedGame,{fullEditionNames=false,emojiIds}={}){
 const groups=new Map();
 for(const row of combineEncounterRows(rows,['game','location','locationName'])){
  const key=JSON.stringify([row.game,row.location]);
  if(!groups.has(key))groups.set(key,{game:row.game,location:row.location,locationName:row.locationName,records:[]});
  groups.get(key).records.push(row);
 }
 const fields=[];
 for(const g of groups.values()){
  const area=g.locationName??locationName(g.location);
  const edition=releaseName(g.game);
  const name=fullEditionNames?[gameSquare(g.game,emojiIds),edition,'·',area].filter(Boolean).join(' '):
   [(selectedGame&&!mapBundleFor(selectedGame)?'':edition+' • ')+area,gameTags([g.game],emojiIds)].filter(Boolean).join(' ');
  const menuLabel=selectedGame&&!mapBundleFor(selectedGame)?area:area+' ('+edition+')';
  let chunk='';
  for(const row of g.records){
   const line=[methodName(row.method),encounterSlotText(row),...row.conditions.map(condition=>encounterConditionText(condition,pretty))].filter(Boolean).join(' · ');
   if(chunk&&chunk.length+line.length+1>950){fields.push({name:name.slice(0,256),value:chunk,menuLabel});chunk='';}
   chunk+=(chunk?'\n':'')+line;
  }
  if(chunk)fields.push({name:name.slice(0,256),value:chunk,menuLabel});
 }
 return fields;
}
export function groupedEncounterFields(rows,selectedGame,options){
 return groupedEncounterRecords(rows,selectedGame,options).map(({menuLabel,...field})=>field);
}

function giftLines(gift,emojiIds){
 if(!gift)return [];
 const label=(name,value)=>value?'**'+name+'** '+value:'';
 const moves=[...(gift.moves??[]),gift.moveVariation].filter(Boolean).join(' · ');
 const stats=Object.entries(gift.baseStats??{});
 const statLabels={hp:'HP','special-attack':'Sp. Atk','special-defense':'Sp. Def'};
 const formatted=stats.map(([stat,value])=>label(statLabels[stat]??pretty(stat),value));
 const total=stats.reduce((sum,[,value])=>sum+value,0);
 return [
  [gift.level?'**Lv. '+gift.level+'**':'',typeTags(gift.types??[],emojiIds),label('Ability',gift.ability)].filter(Boolean).join(' · '),
  label('Tera Type',gift.teraType),
  label('Moves',moves),
  [label('Nature',gift.nature),label('EVs',gift.evs)].filter(Boolean).join(' · '),
  label('IVs',gift.ivs),
  [label('OT/ID',gift.originalTrainer),label('Held item',gift.heldItem===null?'None':gift.heldItem)].filter(Boolean).join(' · '),
  [gift.ribbon,gift.shiny].filter(Boolean).join(' · '),
  stats.length?'**Base stats · '+total+' total**':'',
  formatted.slice(0,3).join(' · '),
  formatted.slice(3).join(' · '),
 ].filter(Boolean);
}

function eventFields(event,emojiIds){
 const editions=[event.games.map(releaseName).join(' / '),gameTags(event.games,emojiIds)].filter(Boolean).join(' ');
 const name=(editions+' — '+event.title).slice(0,256);
 const end=Date.parse(event.endsAt);
 const lines=[
  [...new Set([event.method,event.location])].filter(Boolean).join(' · '),
  [event.status,Number.isFinite(end)?'<t:'+Math.floor(end/1000)+':F>':''].filter(Boolean).join(' · '),
  event.details,
  ...giftLines(event.gift,emojiIds),
 ];
 const body=lines.filter(Boolean).join('\n');
 const fields=[];
 for(let i=0;i<body.length;i+=900)fields.push({name,value:body.slice(i,i+900),menuLabel:event.title});
 return fields;
}

export function locationEmbed(p,origin,eventOnly=false,page=1,options){
 const q=new URLSearchParams({pokemon:p.name,tab:eventOnly?'events':'all'});if(p.game&&!mapBundleFor(p.game))q.set('game',p.game);
 const records=eventOnly?p.events.flatMap(event=>eventFields(event,options?.emojiIds)):groupedEncounterRecords(p.locations,p.game,options);
 const {fields,index,total,labels}=fieldPage(records,page,5);
 const description=(p.game?selectionName(p.game):'All games')+' • '+(eventOnly?p.events.length+' recorded events':new Set(p.locations.map(r=>JSON.stringify([r.game,r.location]))).size+' game/location combinations')+(records.length?'\nPage '+index+' of '+total:'\nNo records in the selected data.');
 const embed={title:p.displayName+' — '+(eventOnly?'Events':'Locations'),url:origin+'/?'+q,description,color:0x27C7E8,fields,footer:{text:'RotoDex • Partial coverage; missing records do not mean unavailable.'}};
 const artwork=eventOnly?p.homeArtwork??p.artwork:p.artwork;
 if(artwork)embed.thumbnail={url:artwork};
 return {embed,index,total,labels};
}

export function locationMessage(p,origin,eventOnly=false,page=1,owner=null,emojiIds){
 const {embed,index,labels}=locationEmbed(p,origin,eventOnly,page,{emojiIds});
 return {embeds:[embed],allowed_mentions:{parse:[]},...(owner&&p.id?{components:gameControls(p,eventOnly,owner,{page:index,labels})}:{})};
}

export function recordedGames(p,eventOnly=false){const found=new Set(eventOnly?(p.events||[]).flatMap(e=>e.games):(p.locations||[]).map(r=>r.game));return gameVersions.filter(v=>found.has(v));}
const controlId=(action,eventOnly,id,owner,game='all',page=1)=>['rdloc',action,eventOnly?'e':'l',id,owner,game,page].join(':');
export function gameControls(p,eventOnly,owner,{page=1,labels=[],selecting=false,emojiIds}={}){
 const rows=[];
 if(selecting){
  const bundles=mapBundlesForVersions(recordedGames(p,eventOnly));if(!bundles.length)return [];
  const choices=bundles.map(bundle=>({label:bundle.name,value:bundle.id,...gameOptionEmoji(bundle.id,emojiIds)}));
  if(eventOnly)choices.unshift({label:'All recorded games',value:'all'});
  for(let start=0;start<choices.length;start+=25){
   const options=choices.slice(start,start+25);
   const placeholder=choices.length>25?pageSpanLabel(options[0].label,options.at(-1).label):'Select a game';
   rows.push({type:1,components:[{type:3,custom_id:controlId('pick'+start,eventOnly,p.id,owner),placeholder,min_values:1,max_values:1,options}]});
  }
 }else{
  const selected=p.game||'all';
  return pageMenuRows(page,labels,kind=>controlId('browse',eventOnly,p.id,owner,selected,kind==='range'?0:1),eventOnly?'Choose an event':'Choose a location');
 }
 return rows;
}
export function locationPicker(p,eventOnly,owner,emojiIds){
 const embed={title:p.displayName+' — '+(eventOnly?'Events':'Locations'),description:recordedGames(p,eventOnly).length?(eventOnly?'Choose a game with documented events, or select **All recorded games**.':'Choose a game bundle with documented encounters.'):'No matching '+(eventOnly?'event':'encounter')+' records are currently available. Missing records do not prove absence from a game.',color:0x27C7E8};
 if(p.artwork)embed.thumbnail={url:p.artwork};
 return {content:null,embeds:[embed],components:gameControls(p,eventOnly,owner,{selecting:true,emojiIds}),allowed_mentions:{parse:[]}};
}
export function readLocationControl(data,owner){
 const parts=String(data?.custom_id||'').split(':');
 if(parts.length!==7||parts[0]!=='rdloc')return null;
 const [,action,mode,id,expectedOwner,version,page]=parts;
 if(!/^(l|e)$/.test(mode)||!/^\d{1,10}$/.test(id)||!/^\d{1,22}$/.test(expectedOwner)||!(/^(menu|page|browse|pick\d+)$/.test(action)))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const selected=action.startsWith('pick')?data.values?.[0]:version;
 if(!selected)return null;
 const target=action==='browse'?selectedPage(data):action==='page'?Math.max(1,Math.min(10000,Number(page)||1)):1;
 if(target===null)return null;
 const game=mapGameSelection(selected);
 const eventOnly=mode==='e';
 return {action:!eventOnly&&!game?'menu':action,eventOnly,id,game,page:target};
}
