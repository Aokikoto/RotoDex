import {areaRows} from '../public/encounter-view.js';
import {label} from '../public/catalog.js';
import {pokemonSprite,ROTOM_ORANGE} from './discord-place-view.js';
import {mapBundleFor,mapExpansions,releaseName,selectionName,selectionVersions} from './map-game-bundles.js';

const methods={
 walk:'Regular',surf:'Surf','old-rod':'Old Rod','good-rod':'Good Rod','super-rod':'Super Rod',
 'poke-radar':'Poké Radar','radio-sinnoh':'Sinnoh Sounds','radio-hoenn':'Hoenn Sounds',
 'swarm':'Swarm','gba-insertion':'GBA Cartridge',
};
const methodLabel=method=>Object.hasOwn(methods,method)?methods[method]:label(method);
const exclusiveConditions={
 'radio-hoenn':'radio-hoenn','radio-sinnoh':'radio-sinnoh','radar-on':'poke-radar','swarm-yes':'swarm',
};
const classify=row=>{
 const special=row.conditions.find(condition=>Object.hasOwn(exclusiveConditions,condition));
 if(special)return exclusiveConditions[special];
 if(row.method==='walk'&&row.conditions.some(condition=>condition.startsWith('slot2-')&&condition!=='slot2-none'))return 'gba-insertion';
 return row.method;
};
const conditionLabels={
 'radio-off':'Radio off','radar-off':'Poké Radar off','swarm-no':'Outside a swarm',
 'slot2-none':'No GBA cartridge','time-day':'Day','time-morning':'Morning','time-night':'Night',
};
const conditionLabel=condition=>conditionLabels[condition]??(condition.startsWith('slot2-')?label(condition.slice(6))+' in the GBA slot':label(condition));

function buildEncounterRows(rows,game,method){
 const species=new Map();
 const versions=selectionVersions(game);
 const baseEdition=version=>mapExpansions[version]?.[0]??version;
 const bundle=mapBundleFor(game);
 const recordedEditions=new Set(rows.map(row=>baseEdition(row.game)));
 const canCompare=bundle?.editions.length>1&&bundle.editions.every(edition=>recordedEditions.has(edition));
 for(const row of rows){
  const key=row.pokemonId??row.pokemon;
  if(!species.has(key))species.set(key,{name:row.pokemon,id:row.pokemonId,variants:new Map()});
  const {variants}=species.get(key);
  const conditions=[...row.conditions].sort();
  const signature=JSON.stringify([row.method,row.min,row.max,row.chance,conditions]);
  if(!variants.has(signature))variants.set(signature,{...row,conditions,counts:new Map()});
  const {counts}=variants.get(signature);
  counts.set(row.game,(counts.get(row.game)??0)+1);
 }
 const entries=[];
 for(const mon of [...species.values()].sort((a,b)=>a.name.localeCompare(b.name))){
  let lines=[];
  let length=0;
  const url=pokemonSprite(mon.name,mon.id);
  if(canCompare){
   const editions=new Set([...mon.variants.values()].flatMap(record=>[...record.counts.keys()].map(baseEdition)));
   if(editions.size===1){
    const note='Recorded only in '+releaseName([...editions][0])+' for this method.';
    lines.push(note);
    length=note.length+1;
   }
  }
  for(const record of mon.variants.values()){
   const bySlots=new Map();
   for(const [version,count] of record.counts){
    if(!bySlots.has(count))bySlots.set(count,[]);
    bySlots.get(count).push(version);
   }
   const levels=record.min==null?'':record.min===record.max?'Lv. '+record.min:'Lv. '+record.min+'–'+record.max;
   const conditions=record.conditions.filter(condition=>exclusiveConditions[condition]!==method).map(conditionLabel);
   for(const [slots,matchingVersions] of bySlots){
    const ordered=versions.filter(version=>matchingVersions.includes(version));
    const editions=(ordered.length?ordered:matchingVersions).map(releaseName).join(' / ');
    const chance=record.chance==null?'':record.chance+'% per slot'+(slots>1?' (×'+slots+' slots)':'');
    const rawLine=[editions?'**'+editions+'**':'',levels,chance,...conditions].filter(Boolean).join(' · ');
    const line=rawLine.length>960?rawLine.slice(0,959)+'…':rawLine;
    if(length+line.length+1>1000&&lines.length){
     entries.push(encounterRow(mon.name,lines,url));
     lines=[];
     length=0;
    }
    lines.push(line);
    length+=line.length+1;
   }
  }
  if(lines.length)entries.push(encounterRow(mon.name,lines,url));
 }
 return entries;
}

function encounterRow(name,lines,sprite){
 return {name:label(name).slice(0,100),details:lines.join('\n'),sprite};
}

export function encounterMessage(entry,game,origin,page=1,selectedMethod){
 const versions=new Set(selectionVersions(game));
 const groups=new Map();
 for(const row of areaRows(entry.data)){
  if(game&&!versions.has(row.game))continue;
  const type=classify(row);
  if(!groups.has(type))groups.set(type,[]);
  groups.get(type).push(row);
 }
 const options=[...Object.keys(methods).filter(method=>groups.has(method)),
  ...[...groups.keys()].filter(method=>!Object.hasOwn(methods,method)).sort()];
 const method=groups.has(selectedMethod)?selectedMethod:options[0];
 const rows=buildEncounterRows(groups.get(method)??[],game,method);
 // Reserve room for the title, link, and footer within Discord's 4,000 text characters.
 // Eight sprite rows also leave room for the dropdowns under the component limit.
 const pages=[];
 let current=[],length=0;
 for(const row of rows){
  const size=row.name.length+row.details.length+5;
  if(current.length&&(current.length>=8||length+size>3200)){
   pages.push(current);
   current=[];
   length=0;
  }
  current.push(row);
  length+=size;
 }
 if(current.length)pages.push(current);
 const total=Math.max(1,pages.length);
 const index=Math.min(total,Math.max(1,Math.floor(Number(page)||1)));
 const summary=[
  game?selectionName(game):'All recorded games',
  method?methodLabel(method):'No recorded encounters for this selection.',
  rows.length?'Page '+index+' of '+total:'',
 ].filter(Boolean).join('\n');
 return {
  embeds:[{
   title:(entry.name+' — Encounters').slice(0,256),description:summary,color:ROTOM_ORANGE,
   url:origin+'/?'+new URLSearchParams({category:'location-area',key:entry.key}),
   footer:{text:'RotoDex • PokéAPI encounter records · Coverage varies by edition'},
  }],
  allowed_mentions:{parse:[]},
  encounterRows:pages[index-1]??[],
  encounterOptions:options.map(value=>({value,label:methodLabel(value),default:value===method})),
  encounterMethod:method,
 };
}
