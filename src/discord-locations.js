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

function giftFields(gift,emojiIds){
 if(!gift)return [];
 const label=(name,value)=>value?'**'+name+'** '+value:'';
 const stats=Object.entries(gift.baseStats??{});
 const statLabels={hp:'HP',attack:'Atk',defense:'Def','special-attack':'Sp. Atk','special-defense':'Sp. Def',speed:'Spe'};
 const formatted=stats.map(([stat,value])=>(statLabels[stat]??pretty(stat))+' **'+value+'**');
 const total=stats.reduce((sum,[,value])=>sum+value,0);
 return [
  {name:'Gift Pokémon',lines:[
   [gift.level?'**Lv. '+gift.level+'**':'',typeTags(gift.types??[],emojiIds),gift.ability].filter(Boolean).join(' · '),
   label('Tera Type',gift.teraType),
   [gift.ribbon,gift.shiny].filter(Boolean).join(' · '),
  ]},
  {name:'Starting moves',lines:[(gift.moves??[]).join(' · '),gift.moveVariation?'*'+gift.moveVariation+'*':'']},
  {name:'Base stats · '+total+' total',lines:[formatted.slice(0,3).join(' · '),formatted.slice(3).join(' · ')]},
  {name:'Gift traits',lines:[
   [label('Nature',gift.nature),label('EVs',gift.evs)].filter(Boolean).join(' · '),
   label('IVs',gift.ivs),
   [label('OT/ID',gift.originalTrainer),label('Held item',gift.heldItem===null?'None':gift.heldItem)].filter(Boolean).join(' · '),
   label('Poké Ball',gift.ball),
  ]},
 ].map(({name,lines})=>({name,value:lines.filter(Boolean).join('\n')})).filter(field=>field.value);
}

const eventDate=value=>new Date(value).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'});
function eventCard(event,emojiIds){
 const editions=[event.games.map(releaseName).join(' / '),gameTags(event.games,emojiIds)].filter(Boolean).join(' ');
 const end=Date.parse(event.endsAt);
 const deadline=event.endsOn?eventDate(event.endsOn):
  Number.isFinite(end)?'<t:'+Math.floor(end/1000)+':f>':'';
 const availability=event.status==='Upcoming'&&event.startsOn?'Starts '+eventDate(event.startsOn):
  event.status==='Available'&&deadline?(event.endsOn?'Through ':'Ends ')+deadline:deadline;
 const status=[event.status,availability].filter(Boolean).join(' · ');
 const summary=[editions,status].filter(Boolean).join('\n');
 const location=event.location===event.method+' menu'||event.location===event.method?'':event.location;
 const details=event.code?event.details?.replace(event.code,'`'+event.code+'`'):event.details;
 const distribution=[location,details].filter(Boolean).join('\n');
 const fields=giftFields(event.gift,emojiIds);
 // Measure whole events so that all of a gift’s sections stay on the same page.
 const value=[summary,event.method,distribution,...fields.map(field=>field.name+field.value)].filter(Boolean).join('\n');
 return {name:event.title,value,menuLabel:event.title,event,summary,distribution,fields};
}

function eventsEmbed(p,url,page,emojiIds){
 const {fields:cards,index,total,labels}=fieldPage(p.events.map(event=>eventCard(event,emojiIds)),page,5);
 const current=cards.length===1?cards[0]:null;
 const title=p.displayName+' — '+(current?.event.method??'Events');
 const selection=p.game?selectionName(p.game):'All recorded games';
 const count=p.events.length;
 const archive=count?count+' recorded '+(count===1?'event':'events'):'No recorded events for this selection.';
 const description=current?.summary||selection+'\n'+archive;
 const fields=cards.flatMap(card=>{
  const name=current?card.event.promotion??card.name:card.name;
  const distribution=current?card.distribution:[card.summary,card.event.method,card.distribution].filter(Boolean).join('\n');
  return [...(distribution?[{name:name.slice(0,256),value:distribution.slice(0,1024)}]:[]),...card.fields];
 });
 const artwork=current?.event.artwork??p.homeArtwork??p.artwork;
 const embed={title,url,description,color:0x27C7E8,fields,footer:{text:'RotoDex · Partial event archive'}};
 if(artwork)embed.thumbnail={url:artwork};
 return {embed,index,total,labels};
}

export function locationEmbed(p,origin,eventOnly=false,page=1,options){
 const q=new URLSearchParams({pokemon:p.name,tab:eventOnly?'events':'all'});if(p.game&&!mapBundleFor(p.game))q.set('game',p.game);
 const url=origin+'/?'+q;
 if(eventOnly)return eventsEmbed(p,url,page,options?.emojiIds);
 const records=groupedEncounterRecords(p.locations,p.game,options);
 const {fields,index,total,labels}=fieldPage(records,page,5);
 const count=new Set(p.locations.map(r=>JSON.stringify([r.game,r.location]))).size;
 const description=(p.game?selectionName(p.game):'All games')+' • '+count+' game/location combinations'+(records.length?'\nPage '+index+' of '+total:'\nNo records in the selected data.');
 const embed={title:p.displayName+' — Locations',url,description,color:0x27C7E8,fields,footer:{text:'RotoDex • Partial coverage; missing records do not mean unavailable.'}};
 if(p.artwork)embed.thumbnail={url:p.artwork};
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
