import {pretty} from './pokeapi.js';
import {gameVersions,gameName} from './game-versions.js';
import {mapGameBundles,mapBundleFor,mapGameSelection,releaseName,selectionName} from './map-game-bundles.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {addEncounterSlot,encounterSlotText,newSlotTotal} from './encounter-slots.js';
import {gameSquare,gameTags} from './discord-game-tags.js';
export {gameVersions,gameName,gameChoices,encounterGame} from './game-versions.js';

const levelText=r=>String(r.minLevel)+(r.minLevel===r.maxLevel?'':'–'+r.maxLevel);
const locationName=s=>pretty(s).replace(/ Area$/,'');
const methodName=s=>({walk:'Walking','poke-radar':'Poké Radar','old-rod':'Old Rod','good-rod':'Good Rod','super-rod':'Super Rod'}[s]||pretty(s));
export function groupedEncounterFields(rows,selectedGame,{combined=false}={}){
 const groups=new Map();
 for(const r of rows){
  const key=JSON.stringify([r.game,r.location]);
  if(!groups.has(key))groups.set(key,{game:r.game,location:r.location,records:new Map()});
  const conditions=[...new Set(r.conditions)].sort();
  const recordKey=JSON.stringify([r.method,conditions,combined?null:r.chance]);
  const {records}=groups.get(key);
  if(!records.has(recordKey))records.set(recordKey,{method:r.method,chance:r.chance,conditions,levels:new Map(),total:combined?newSlotTotal():null});
  const record=records.get(recordKey);
  if(combined)addEncounterSlot(record.total,r.minLevel,r.maxLevel,r.chance);
  else{
   const level=levelText(r);
   record.levels.set(level,(record.levels.get(level)||0)+1);
  }
 }
 const fields=[];
 for(const g of groups.values()){
  const area=locationName(g.location);
  const edition=releaseName(g.game);
  const name=combined?[gameSquare(g.game),edition,'·',area].filter(Boolean).join(' '):
   [(selectedGame&&!mapBundleFor(selectedGame)?'':edition+' • ')+area,gameTags([g.game])].filter(Boolean).join(' ');
  let lines=[];
  for(const r of g.records.values()){
   if(combined){
    lines.push([methodName(r.method),encounterSlotText(r.total),...r.conditions.map(pretty)].join(' · '));
    continue;
   }
   // Keep per-slot chances and conditions intact; duplicate slots are counted, not added.
   const prefix=methodName(r.method)+' • '+r.chance+'% per slot'+(r.conditions.length?' • '+r.conditions.map(pretty).join(', '):'');
   let levels=[];
   for(const [level,count] of r.levels){
    const part=level+(count>1?' (×'+count+' slots)':'');
    if(levels.length&&(prefix.length+levels.join(', ').length+part.length+10>850)){lines.push(prefix+' • Lv. '+levels.join(', '));levels=[];}
    levels.push(part);
   }
   if(levels.length)lines.push(prefix+' • Lv. '+levels.join(', '));
  }
  let chunk='';
  for(const line of lines){
   if(chunk&&chunk.length+line.length+1>950){fields.push({name:name.slice(0,256),value:chunk});chunk='';}
   chunk+=(chunk?'\n':'')+line;
  }
  if(chunk)fields.push({name:name.slice(0,256),value:chunk});
 }
 return fields;
}
export function locationEmbed(p,origin,eventOnly=false,page=1,options){
 const q=new URLSearchParams({pokemon:p.name,tab:eventOnly?'events':'all'});if(p.game&&!mapBundleFor(p.game))q.set('game',p.game);
 const records=eventOnly?p.events.flatMap(e=>{
  const editions=[e.games.map(releaseName).join(' / '),gameTags(e.games)].filter(Boolean).join(' ');
  const title=(editions+' — '+e.title).slice(0,256);
  const body=e.status+' • '+e.location+'\n'+e.details;
  const out=[];for(let i=0;i<body.length;i+=900)out.push({name:title,value:body.slice(i,i+900)});return out;
 }):groupedEncounterFields(p.locations,p.game,options);
 const {fields,index,total}=fieldPage(records,page,5);
 const description=(p.game?selectionName(p.game):'All games')+' • '+(eventOnly?p.events.length+' recorded events':new Set(p.locations.map(r=>JSON.stringify([r.game,r.location]))).size+' game/location combinations')+(records.length?'\nPage '+index+' of '+total:'\nNo records in the selected data.');
 const embed={title:p.displayName+' — '+(eventOnly?'Events':'Locations'),url:origin+'/?'+q,description,color:0x27C7E8,fields,footer:{text:'RotoDex • Partial coverage; missing records do not mean unavailable.'}};
 if(p.artwork)embed.thumbnail={url:p.artwork};
 return {embed,index,total};
}

export function locationMessage(p,origin,eventOnly=false,page=1,owner=null){
 const {embed,index,total}=locationEmbed(p,origin,eventOnly,page);
 return {embeds:[embed],allowed_mentions:{parse:[]},...(owner&&p.id?{components:gameControls(p,eventOnly,owner,index,total)}:{})};
}

export function recordedGames(p,eventOnly=false){const found=new Set(eventOnly?(p.events||[]).flatMap(e=>e.games):(p.locations||[]).map(r=>r.game));return gameVersions.filter(v=>found.has(v));}
const controlId=(action,eventOnly,id,owner,game='all',page=1)=>['rdloc',action,eventOnly?'e':'l',id,owner,game,page].join(':');
export function gameControls(p,eventOnly,owner,page=1,total=1,selecting=false){
 const rows=[];
 if(selecting){
  const games=recordedGames(p,eventOnly);if(!games.length)return [];
  const bundles=mapGameBundles.filter(bundle=>bundle.versions.some(version=>games.includes(version)));
  const choices=[{label:'All recorded games',value:'all'},...bundles.map(bundle=>({label:bundle.name,value:bundle.id}))];
  for(let start=0;start<choices.length;start+=25){
   rows.push({type:1,components:[{type:3,custom_id:controlId('pick'+start,eventOnly,p.id,owner),placeholder:'Select a game ('+(Math.floor(start/25)+1)+'/'+Math.ceil(choices.length/25)+')',min_values:1,max_values:1,options:choices.slice(start,start+25)}]});
  }
 }else{
  const selected=p.game||'all';
  return pageMenuRows(page,total,kind=>controlId('browse',eventOnly,p.id,owner,selected,kind==='range'?0:1));
 }
 return rows;
}
export function locationPicker(p,eventOnly,owner){
 const embed={title:p.displayName+' — '+(eventOnly?'Events':'Locations'),description:recordedGames(p,eventOnly).length?'Choose a game with documented '+(eventOnly?'events':'encounters')+', or select **All recorded games**.':'No matching '+(eventOnly?'event':'encounter')+' records are currently available. Missing records do not prove absence from a game.',color:0x27C7E8};
 if(p.artwork)embed.thumbnail={url:p.artwork};
 return {content:null,embeds:[embed],components:gameControls(p,eventOnly,owner,1,1,true),allowed_mentions:{parse:[]}};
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
 return {action,eventOnly:mode==='e',id,game:mapGameSelection(selected),page:target};
}
