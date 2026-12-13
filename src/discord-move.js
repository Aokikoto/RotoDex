import {label} from '../public/catalog.js';
import {summary} from './encyclopedia.js';
import {versionGroupVersions} from './game-versions.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {typeTag} from './discord-type-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {moveDamageClass,moveStats} from './move-mechanics.js';
import {moveAnimations} from './move-animation-data.js';

const views={details:'Details',learners:'Who Can Learn It',machines:'TM Locations'};
const methods={1:'Level up',2:'Egg move',3:'Move tutor',4:'TM, HM or TR',6:'Light Ball Egg',10:'Form change',11:'Zygarde Cube',13:'Move reminder'};
const enhancements={'legends-arceus':'Mastery Lv.','legends-za':'+ Move Lv.'};
const expansions={'the-isle-of-armor':'The Isle of Armor','the-crown-tundra':'The Crown Tundra','the-teal-mask':'The Teal Mask','the-indigo-disk':'The Indigo Disk','mega-dimension':'Mega Dimension'};
const releaseOrder=Object.keys(versionGroupVersions).filter(group=>!['red-green','blue'].includes(group));
const clip=(text,max)=>text.length>max?text.slice(0,max-1)+'…':text;
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});
const gameFor=group=>versionGroupVersions[group]??[];

export function groupName(group){
 return expansions[group]??gameFor(group).map(releaseName).join(' / ');
}

function describes(entry){
 return (entry.flavor_text_entries??[]).filter(row=>row.language?.name==='en'&&row.flavor_text?.trim()&&gameFor(row.version_group?.name).length).map(row=>[
  row.version_group.name,row.flavor_text.replace(/\s+/g,' ').trim(),
 ]);
}

function describeMove(entry,bundle,groups,flavor,records,emojiIds){
 const data=entry.data;
 if(!bundle){
  const details=summary(entry);
  return {description:clip(details.description||'No recorded game descriptions.',3500),fields:details.fields.map(field=>({
   ...field,value:field.name==='Type'&&data.type?.name?typeTag(data.type.name,emojiIds):field.value,inline:true,
  }))};
 }
 const byText=new Map();
 const descriptionGroups=groups.filter(group=>flavor.has(group)||!expansions[group]);
 for(const group of descriptionGroups.length?descriptionGroups:groups){
  const text=flavor.get(group)??'English in-game description unavailable.';
  if(!byText.has(text))byText.set(text,[]);
  byText.get(text).push(groupName(group));
 }
 const description=[bundle.name,...Array.from(byText,([text,releases])=>'**'+releases.join(' / ')+'**\n'+text)].join('\n\n');
 const base=groups[0];
 const stats=moveStats(data,base);
 const type=stats.type?.name;
 const category=moveDamageClass(type,data.damage_class?.name,bundle.key,entry.key);
 const isAction=bundle.key==='za'||bundle.key==='pla';
 const actionStats=bundle.key==='za'?groups.flatMap(group=>records[group]?.[0]??[]).find(row=>row[2])?.[2]:null;
 const status={name:'Type',value:type?typeTag(type,emojiIds):'—',inline:true};
 const kind={name:'Category',value:category?label(category):'—',inline:true};
 const generation=data.generation?.name;
 const editionTags=bundle.editions.length>1&&groups.length===1?gameTags(gameFor(base),emojiIds):'';
 const fields=[status,kind];
 if(!isAction||actionStats){
  const power=actionStats?actionStats[1]:stats.power;
  fields.push({name:'Power',value:power==null?'—':String(power),inline:true});
  if(actionStats)fields.push({name:'Cooldown',value:actionStats[0]+' s',inline:true});
  else fields.push(
   {name:'Accuracy',value:stats.accuracy==null?'—':stats.accuracy+'%',inline:true},
   {name:'PP',value:stats.pp==null?'—':String(stats.pp),inline:true},
   {name:'Priority',value:stats.priority==null?'—':String(stats.priority),inline:true},
  );
  if(!isAction&&stats.effect_chance>0)fields.push({name:'Additional effect chance',value:stats.effect_chance+'%',inline:true});
 }
 if(generation)fields.push({name:'Introduced',value:label(generation),inline:true});
 return {description:clip([description,editionTags].filter(Boolean).join('\n\n'),3500),fields};
}

export function machineRows(groups,records,emojiIds){
 const codes=new Map();
 for(const group of groups)for(const [code,locations] of records[group]?.[0]??[]){
  if(!codes.has(code))codes.set(code,{groups:[],locations:new Map()});
  const entry=codes.get(code);
  entry.groups.push(group);
  for(const location of locations){
   if(!entry.locations.has(location))entry.locations.set(location,[]);
   entry.locations.get(location).push(group);
  }
 }
 return [...codes].map(([code,entry])=>{
  const groupLabel=entry.groups.join()===groups.join()?'':' · '+entry.groups.map(groupName).join(' / ');
  const documented=new Set([...entry.locations.values()].flat());
  const lines=[...entry.locations].map(([location,releases])=>'- '+location+
   (releases.length===documented.size?'':' · '+releases.map(groupName).join(' / ')+' '+gameTags(releases.flatMap(gameFor),emojiIds)));
  return {name:code+groupLabel,value:clip(lines.join('\n')||'Acquisition location has not been documented.',1024)};
 });
}

function levelText(method,level,enhancement,group,codes){
 if(method===4)return codes.map(([code])=>code).join(' / ')||methods[method];
 if(method!==1)return methods[method];
 const learned=level===0?'On evolution':'Lv. '+level;
 return enhancement&&enhancements[group]?learned+' ('+enhancements[group]+' '+enhancement+')':learned;
}

export function learnRows(groups,records,names,method,emojiIds){
 const learners=new Map();
 const machines=groups.flatMap(group=>records[group]?.[0]??[]);
 for(const group of groups){
  const [codes=[],rows=[]]=records[group]??[];
  for(const [id,how,level,enhancement] of rows){
   if(how!==method)continue;
   if(!learners.has(id))learners.set(id,new Map());
   const details=learners.get(id);
   const text=levelText(how,level,enhancement,group,codes.length?codes:machines);
   if(!details.has(text))details.set(text,new Set());
   details.get(text).add(group);
  }
 }
 return Array.from(learners,([id,details])=>({
  name:names[id]??'#'+id,
  value:clip(Array.from(details,([text,releases])=>{
   if(releases.size===groups.length)return text;
   const editions=[...releases];
   return text+' ('+editions.map(groupName).join(' / ')+') '+gameTags(editions.flatMap(gameFor),emojiIds);
  }).join(' · '),200),
 })).sort((a,b)=>a.name.localeCompare(b.name,'en'));
}

export function moveMessage(entry,origin,owner,catalog,{view='details',game=null,method=null,page=1,emojiIds}={}){
 const data=entry.data,id=data.id;
 const name=data.names?.find(row=>row.language?.name==='en')?.name??entry.name;
 const records=catalog?.moves?.[id]??{};
 const flavor=new Map(describes(data));
 const known=new Set([...flavor.keys(),...Object.keys(records)]);
 const previews=moveAnimations[id]??[];
 const previewGames=new Set(previews.flatMap(([,games])=>games));
 const bundles=mapGameBundles.map(bundle=>({
  ...bundle,groups:releaseOrder.filter(group=>gameFor(group).some(edition=>
   bundle.versions.includes(edition)&&(known.has(group)||previewGames.has(edition)))),
 })).filter(bundle=>bundle.groups.length);
 const bundle=bundles.find(bundle=>bundle.id===game)??bundles.at(-1);
 const groups=bundle?.groups??[];
 const availableMethods=[...new Set(groups.flatMap(group=>(records[group]?.[1]??[]).map(row=>row[1])))].filter(value=>methods[value]).sort((a,b)=>a-b);
 const selectedMethod=availableMethods.includes(method)?method:availableMethods[0];
 const machineKinds=[...new Set(groups.flatMap(group=>(records[group]?.[0]??[]).map(([code])=>code.slice(0,2))))];
 const machineTitle=machineKinds.join(' / ')+' Locations';
 if(view==='machines'&&!machineKinds.length)view='details';
 const viewLabels={...views,machines:machineTitle};
 const interactive=owner&&/^\d{1,10}$/.test(String(id));
 const controlId=action=>['rdmove',action,id,owner,bundle?.id??'none',view,selectedMethod??0].join(':');
 const embed={title:clip(name+(view==='details'?'':' — '+viewLabels[view]),256),
  url:origin+'/?'+new URLSearchParams({category:'move',key:entry.key}),
  color:0x27C7E8,footer:{text:'RotoDex · PokéAPI'+(view==='machines'?' · Serebii · Bulbapedia':'')}};
 const components=[];
 if(interactive&&bundle){
  components.push(
   select(controlId('view'),'Choose a move view',Object.entries(viewLabels).filter(([value])=>value!=='machines'||machineKinds.length).map(([value,label])=>({value,label,default:value===view}))),
   select(controlId('game'),'Choose a game bundle',bundles.map(choice=>({value:choice.id,label:choice.name,default:bundle.id===choice.id,...gameOptionEmoji(choice.id,emojiIds)}))),
  );
 }
 if(view==='learners'){
  const learners=learnRows(groups,records,catalog?.pokemon??{},selectedMethod,emojiIds);
  const result=fieldPage(learners,page,16);
  const header=[bundle?.name,methods[selectedMethod]&&'**'+methods[selectedMethod]+'**',learners.length?learners.length+' recorded Pokémon':'No documented learnset records in this game bundle.'].filter(Boolean);
  const lines=result.fields.map(row=>'**'+row.name+'** · '+row.value);
  embed.description=clip([header.join(' · '),lines.join('\n')].filter(Boolean).join('\n\n'),4000);
  if(interactive&&availableMethods.length){
   components.push(select(controlId('method'),'Choose how the move is learned',availableMethods.map(value=>({value:String(value),label:methods[value],default:value===selectedMethod}))));
   components.push(...pageMenuRows(result.index,result.labels,controlId,'Choose a Pokémon range'));
  }
 }else if(view==='machines'){
  embed.description=bundle.name;
  embed.fields=machineRows(groups,records,emojiIds);
 }else{
  Object.assign(embed,describeMove(entry,bundle,groups,flavor,records,emojiIds));
  if(bundle){
   const preview=previews.find(([,games])=>games.some(game=>bundle.editions.includes(game)));
   if(preview){
    const [file,games,source,original]=preview;
    const editions=bundle.editions.filter(game=>games.includes(game));
    if(file)embed.image={url:new URL('/move-animations/'+file,origin).href};
    embed.footer.text+=' · Bulbagarden Archives';
    const credit=file?'[Battle animation source]('+source+')':'[Open battle animation]('+original+')';
    embed.description+='\n\n'+(editions.length<bundle.editions.length?editions.map(releaseName).join(' / ')+' · ':'')+credit;
   }
  }
 }
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readMoveControl(data,owner){
 const [prefix,action,moveId,expectedOwner,game,view,method,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdmove'||rest.length||!/^\d{1,10}$/.test(moveId)||!/^\d{1,22}$/.test(expectedOwner)||
  !mapBundleFor(game)||!Object.hasOwn(views,view)||!/^\d{1,2}$/.test(method))return null;
 if(expectedOwner!==owner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={moveId,game,view,method:Number(method),page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 if(action==='game'&&mapBundleFor(value))return {...state,game:value};
 if(action==='method'&&Object.hasOwn(methods,value))return {...state,method:Number(value)};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&view==='learners'&&page)return {...state,page};
 return null;
}

export async function moveResult(api,assets,query,origin,owner,options){
 const entry=await api.dex.lookup('move',query);
 const id=Number(entry.data.id);
 let catalog=null;
 if(assets&&Number.isSafeInteger(id)){
  try{
   const asset=await assets.fetch(new Request(origin+'/move-data/'+(id%16)+'.json'));
   if(asset.ok)catalog=await asset.json();
  }catch(error){console.warn('Move data asset unavailable',error.name);}
 }
 return moveMessage(entry,origin,owner,catalog,options);
}
