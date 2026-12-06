import {areaRows} from '../public/encounter-view.js';
import {label} from '../public/catalog.js';
import {pokemonSprite,ROTOM_ORANGE} from './discord-place-view.js';
import {mapBundleFor,mapExpansions,releaseName,selectionName,selectionVersions} from './map-game-bundles.js';
import {combineEncounterRows,encounterConditionText,encounterSlotText} from '../public/encounter-slots.js';
import {gameTags} from './discord-game-tags.js';
import {pageSpanLabel} from './discord-page-menu.js';

const methods={
 walk:'Regular',surf:'Surf','old-rod':'Old Rod','good-rod':'Good Rod','super-rod':'Super Rod',
 'poke-radar':'Poké Radar','radio-sinnoh':'Sinnoh Sounds','radio-hoenn':'Hoenn Sounds',
 'swarm':'Swarm','mass-outbreak':'Mass Outbreak','massive-mass-outbreak':'Massive Mass Outbreak','gba-insertion':'GBA Cartridge',
 starter:'Starter',gift:'Gift','gift-egg':'Gift Egg','in-game-trade':'In-game trade',
};
const methodLabel=method=>Object.hasOwn(methods,method)?methods[method]:label(method);
const methodHeaders={
 'radio-hoenn':'Hoenn Sounds · Wednesdays',
 'radio-sinnoh':'Sinnoh Sounds · Thursdays',
 swarm:'Swarm · Active outbreak only',
};
const exclusiveConditions={
 'radio-hoenn':'radio-hoenn','radio-sinnoh':'radio-sinnoh','radar-on':'poke-radar','swarm-yes':'swarm',
};
const classify=row=>{
 const special=row.conditions.find(condition=>Object.hasOwn(exclusiveConditions,condition));
 if(special)return exclusiveConditions[special];
 if(row.method==='walk'&&row.conditions.some(condition=>condition.startsWith('slot2-')&&condition!=='slot2-none'))return 'gba-insertion';
 return row.method;
};
const conditionLabel=condition=>encounterConditionText(condition,value=>
 value.startsWith('slot2-')?label(value.slice(6))+' in the GBA slot':label(value));

function buildEncounterRows(rows,game,method,emojiIds){
 const species=new Map();
 const versions=selectionVersions(game);
 const baseEdition=version=>mapExpansions[version]?.[0]??version;
 const bundle=mapBundleFor(game);
 const recordedEditions=new Set(rows.map(row=>baseEdition(row.game)));
 const canCompare=bundle?.editions.length>1&&bundle.editions.every(edition=>recordedEditions.has(edition));
 for(const row of combineEncounterRows(rows,['pokemon','pokemonId','game'])){
  const key=row.pokemonId??row.pokemon;
  if(!species.has(key))species.set(key,{name:row.pokemon,id:row.pokemonId,variants:new Map()});
  const {variants}=species.get(key);
  const signature=JSON.stringify([row.method,row.conditions,row.levels,row.rate]);
  if(!variants.has(signature))variants.set(signature,{row,editions:new Set()});
  variants.get(signature).editions.add(row.game);
 }
 const entries=[];
 for(const mon of [...species.values()].sort((a,b)=>a.name.localeCompare(b.name))){
  let lines=[];
  let length=0;
  const url=pokemonSprite(mon.name,mon.id);
  const editions=new Set([...mon.variants.values()].flatMap(record=>[...record.editions]));
  const onlyEdition=canCompare&&editions.size===1?[...editions][0]:null;
  if(onlyEdition){
   const note=['Recorded only in '+releaseName(onlyEdition)+' for this method.',gameTags([onlyEdition],emojiIds)].filter(Boolean).join(' ');
   lines.push(note);
   length=note.length+1;
  }
  for(const {row,editions:matchingVersions} of mon.variants.values()){
   const parts=[encounterSlotText(row),...row.conditions.filter(condition=>exclusiveConditions[condition]!==method).map(conditionLabel)];
   if(!onlyEdition){
    const ordered=game?versions.filter(version=>matchingVersions.has(version)):[...matchingVersions];
    const names=ordered.map(releaseName).join(' / ');
    const specificEditions=!game||canCompare&&new Set(ordered.map(baseEdition)).size<bundle.editions.length;
    const tags=specificEditions?gameTags(ordered,emojiIds):'';
    parts.unshift([`**${names}**`,tags].filter(Boolean).join(' '));
   }
   const rawLine=parts.filter(Boolean).join(' · ');
   const line=rawLine.length>960?rawLine.slice(0,959)+'…':rawLine;
   if(length+line.length+1>1000&&lines.length){
    entries.push(encounterRow(mon.name,lines,url));
    lines=[];
    length=0;
   }
   lines.push(line);
   length+=line.length+1;
  }
  if(lines.length)entries.push(encounterRow(mon.name,lines,url));
 }
 return entries;
}

function encounterRow(name,lines,sprite){
 return {name:label(name).slice(0,100),details:lines.join('\n'),sprite};
}

export function encounterMessage(entry,game,origin,page=1,selectedMethod,emojiIds){
 const versions=new Set(selectionVersions(game));
 const groups=new Map();
 for(const row of areaRows(entry.data,entry.data.name??entry.key)){
  if(game&&!versions.has(row.game))continue;
  const type=classify(row);
  if(!groups.has(type))groups.set(type,[]);
  groups.get(type).push(row);
 }
 const options=[...Object.keys(methods).filter(method=>groups.has(method)),
  ...[...groups.keys()].filter(method=>!Object.hasOwn(methods,method)).sort()];
 const method=groups.has(selectedMethod)?selectedMethod:options[0];
 const rows=buildEncounterRows(groups.get(method)??[],game,method,emojiIds);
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
  method?(methodHeaders[method]??methodLabel(method)):'No recorded encounters for this selection.',
  rows.length?'Page '+index+' of '+total:'',
 ].filter(Boolean).join('\n');
 return {
  embeds:[{
   title:(entry.name+' — Encounters').slice(0,256),description:summary,color:ROTOM_ORANGE,
   url:origin+'/?'+new URLSearchParams({category:'location-area',key:entry.key}),
   footer:{text:'RotoDex • '+(entry.source?.includes('Serebii')?'PokéAPI and Serebii':'PokéAPI')+' encounter records · Rates use default settings unless shown · Coverage varies by edition'},
  }],
  allowed_mentions:{parse:[]},
  encounterRows:pages[index-1]??[],
  pageLabels:pages.map(group=>pageSpanLabel(group[0].name,group.at(-1).name)),
  encounterOptions:options.map(value=>({value,label:methodLabel(value),default:value===method})),
  encounterMethod:method,
 };
}
