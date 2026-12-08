import {machineSprite} from '../public/item-art.js';
import {loadDiscordAsset,lookupGameBundle,machineEntries,machineSelection} from './discord-catalog.js';
import {groupName,learnRows,machineRows} from './discord-move.js';
import {gameTags} from './discord-game-tags.js';
import {typeTag} from './discord-type-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {mapBundleFor,mapExpansions,mapGameBundles} from './map-game-bundles.js';
import {versionGroupVersions} from './game-versions.js';
import {moveStats} from './move-mechanics.js';
import {LookupError} from './pokeapi.js';

const views={details:'Details',learners:'Who Can Learn It'};
const clip=(text,max)=>text.length>max?text.slice(0,max-1)+'…':text;
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});
const versions=group=>versionGroupVersions[group]??[];

function descriptionEntries(resource,field){
 return new Map((resource?.flavor_text_entries??[]).flatMap(row=>{
  const text=row[field]?.replace(/\s+/g,' ').trim();
  const group=row.version_group?.name;
  if(row.language?.name!=='en'||!group||!text||/^(?:n\/?a|(?:-\s*)+)$/i.test(text))return [];
  return [[group,text]];
 }));
}

function machineDescriptions(groups,baseGroup,item,move){
 const bag=descriptionEntries(item,'text');
 const flavor=descriptionEntries(move,'flavor_text');
 const results=new Map();
 const generationTwo=baseGroup==='gold-silver'||baseGroup==='crystal';
 for(const group of groups){
  let release=group;
  const bagText=bag.get(group);
  let text=bagText??flavor.get(group);
  const label=bagText||generationTwo?'Bag description':'Move description';
  if(!text&&mapExpansions[versions(group)[0]]){
   release=baseGroup;
   text=flavor.get(baseGroup);
  }
  if(!text)continue;
  const key=label+'|'+text;
  if(!results.has(key))results.set(key,{label,text,releases:new Set()});
  results.get(key).releases.add(groupName(release));
 }
 return [...results.values()].map(({label,text,releases})=>'**'+label+' · '+[...releases].join(' / ')+'**\n'+text).join('\n\n');
}

function scopedRecords(records,groups,code){
 return Object.fromEntries(groups.map(group=>[
  group,[(records[group]?.[0]??[]).filter(machine=>machine[0]===code),records[group]?.[1]??[]],
 ]));
}

export function machineMessage(machine,groups,bundle,item,move,catalog,origin,owner,{view='details',page=1,emojiIds}={}){
 const {id,code,move:moveName,moveId}=machine;
 const records=catalog?.moves?.[moveId]??{};
 const scoped=scopedRecords(records,groups,code);
 const baseGroup=Object.keys(versionGroupVersions).find(group=>versions(group).some(version=>bundle.editions.includes(version)));
 const compatibleGroups=groups.filter(group=>records[group]?.[1]?.length);
 const hasExpansion=groups.some(group=>mapExpansions[versions(group)[0]]);
 const fallback=compatibleGroups.length===0&&hasExpansion&&records[baseGroup]?.[1]?.length;
 const learnerGroups=fallback?[baseGroup]:compatibleGroups;
 const embed={title:clip(code+' — '+moveName+(view==='learners'?' — '+views.learners:''),256),
  url:origin+'/?'+new URLSearchParams({category:'machine',key:id}),
  description:bundle.name,color:0x27C7E8,footer:{text:'RotoDex · PokéAPI'+(view==='details'?' · Serebii · Bulbapedia':'')}};
 const listedEditions=bundle.editions.filter(edition=>groups.some(group=>versions(group).includes(edition)));
 const tags=listedEditions.length<bundle.editions.length?gameTags(listedEditions,emojiIds):'';
 const expansion=groups.length===1?mapExpansions[versions(groups[0])[0]]?.[1]:null;
 if(expansion)embed.description+=' · '+expansion;
 if(tags)embed.description+=' '+tags;
 const interactive=owner&&/^\d{1,10}$/.test(id);
 const controlId=action=>['rdtm',action,id,owner,bundle.id,view].join(':');
 const components=interactive?[select(controlId('view'),'Choose a machine view',Object.entries(views).map(([value,label])=>({
  value,label,default:value===view,
 })))]:[];
 if(view==='learners'){
  const learns=Object.fromEntries(learnerGroups.map(group=>[group,[[[code]],records[group][1]]]));
  const learners=learnRows(learnerGroups,learns,catalog?.pokemon??{},4,emojiIds);
  const result=fieldPage(learners,page,18);
  if(fallback)embed.description+='\nLearnset source · '+groupName(baseGroup);
  embed.description+='\n\n'+(learners.length?
   learners.length+' compatible Pokémon and forms recorded\n\n'+result.fields.map(row=>'**'+row.name+'**'+(row.value===code?'':' · '+row.value)).join('\n'):
   'No documented compatibility for this machine in this game bundle.');
  if(interactive)components.push(...pageMenuRows(result.index,result.labels,controlId,'Choose a Pokémon range'));
 }else{
  const text=machineDescriptions(groups,baseGroup,item,move);
  embed.description+='\n\n'+(text||'English in-game description unavailable.');
  const type=move&&moveStats(move,groups[0]).type?.name;
  const artwork=machineSprite(code,type)??item?.sprites?.default;
  if(artwork)embed.thumbnail={url:artwork};
  embed.fields=[{name:'Where to Get It',value:machineRows(groups,scoped,emojiIds)[0]?.value??'Acquisition location has not been documented.'}];
  if(type)embed.fields.push({name:'Move Type',value:typeTag(type,emojiIds),inline:true});
 }
 embed.description=clip(embed.description,4000);
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readMachineControl(data,owner){
 const [prefix,action,id,expectedOwner,game,view,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdtm'||rest.length||!/^\d{1,10}$/.test(id)||!/^\d{1,22}$/.test(expectedOwner)||!mapBundleFor(game)||!Object.hasOwn(views,view))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={machineId:id,game,view,page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&view==='learners'&&page)return {...state,page};
 return null;
}

export async function machineResult(api,assets,query,origin,owner,{game,view='details',...options}={}){
 const catalog=await loadDiscordAsset(assets,origin,'discord-catalog.json');
 if(!catalog)throw new LookupError('The machine catalog is temporarily unavailable.',503);
 let bundle=lookupGameBundle(game);
 if(!bundle&&game)throw new LookupError('Choose a game bundle from the suggestions.',400);
 if(!bundle&&/^\d{1,10}$/.test(query)){
  const legacy=machineEntries(catalog).find(entry=>entry.id===query);
  bundle=mapGameBundles.find(candidate=>versions(legacy?.group).some(version=>candidate.versions.includes(version)));
 }
 if(!bundle)throw new LookupError('Choose a game bundle first, then select a TM, HM or TR.',400);
 const entries=machineEntries(catalog,bundle);
 if(!entries.length)throw new LookupError('No machines are documented for this game bundle.',404);
 const machine=machineSelection(entries,query);
 if(!machine)throw new LookupError('Choose a TM, HM or TR documented for '+bundle.name+'.',404);
 const groups=[...new Set(entries.filter(entry=>entry.code===machine.code&&entry.moveId===machine.moveId).map(entry=>entry.group))];
 const get=async path=>{try{return await api.get(path);}catch{return null;}};
 const [learnsets,item,move]=await Promise.all([
  loadDiscordAsset(assets,origin,'move-data/'+(machine.moveId%16)+'.json'),
  view==='details'?get('item/'+machine.itemId+'/'):null,
  view==='details'?get('move/'+machine.moveId+'/'):null,
 ]);
 return machineMessage(machine,groups,bundle,item,move,learnsets,origin,owner,{...options,view});
}
