import {label} from '../public/catalog.js';
import {loadDiscordAsset} from './discord-catalog.js';
import {versionGroupVersions} from './game-versions.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {abilityFieldEffect,battleEffectOverride} from './ability-effects.js';
import {clipTypeText,typeReferences} from './discord-type-tags.js';

const views={details:'Details',regular:'Regular Ability',hidden:'Hidden Ability'};
const generations=['rbg-jp rby','gsc','rs emerald frlg','dp platinum hgss','bw b2w2','xy oras','sm usum lgpe','swsh bdsp pla','sv za'];
const inactive=new Set(['lgpe','pla','za']);
const roman=['i','ii','iii','iv','v','vi','vii','viii','ix'];
const releaseOrder=Object.keys(versionGroupVersions).filter(group=>!['red-green','blue'].includes(group));
const english=entries=>(entries??[]).find(entry=>entry.language?.name==='en');
const clip=(text,max)=>text.length>max?text.slice(0,max-1)+'…':text;
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});

function groupsFor(bundle){
 return releaseOrder.filter(group=>versionGroupVersions[group].some(edition=>bundle.versions.includes(edition)));
}

function generationOf(bundle){
 return generations.findIndex(keys=>keys.split(' ').includes(bundle.key))+1;
}

function groupName(group){
 return versionGroupVersions[group].map(releaseName).join(' / ');
}

function battleEffect(data,key,group,generation){
 const override=battleEffectOverride(key,generation);
 if(override)return override;
 const order=releaseOrder.indexOf(group);
 const historical=(data.effect_changes??[]).map(change=>[
  releaseOrder.indexOf(change.version_group?.name),english(change.effect_entries),
 ]).filter(([index,entry])=>index>order&&entry?.effect).sort(([a],[b])=>a-b)[0]?.[1];
 const current=english(data.effect_entries);
 const text=historical?.effect??current?.effect??current?.short_effect??'Battle mechanics have not been documented for this Ability.';
 return text.split(/\b(?:Overworld|Outside (?:of )?battle):/i)[0].replace(/\s+/g,' ').trim();
}

function unavailable(bundle,generation,introduced,key){
 if(generation<3)return 'These games predate Abilities.';
 if(inactive.has(bundle.key)){
  if(bundle.key==='pla'&&key==='slow-start')return 'Abilities are generally inactive in this game. Regigigas still experiences Slow Start for the first five turns after entering battle.';
  return 'Abilities are inactive in these games.';
 }
 if(generation<introduced)return 'This Ability was introduced in '+label('generation-'+roman[introduced-1])+'.';
 return '';
}

function holderRows(catalog,records,groups,kind,emojiIds){
 const byPokemon=new Map();
 const groupRecords=groups.filter(group=>records[group]);
 for(const group of groupRecords)for(const id of records[group][kind]??[]){
  if(!byPokemon.has(id))byPokemon.set(id,[]);
  byPokemon.get(id).push(group);
 }
 return [...byPokemon].map(([id,groups])=>({
  name:catalog?.pokemon?.[id]??'#'+id,
  value:groups.length===groupRecords.length?'':groups.map(groupName).join(' / ')+' '+gameTags(groups.flatMap(group=>versionGroupVersions[group]),emojiIds),
 })).sort((a,b)=>a.name.localeCompare(b.name,'en'));
}

export function abilityMessage(entry,catalog,origin,owner,{view='details',game=null,page=1,emojiIds}={}){
 const data=entry.data,id=data.id;
 const title=english(data.names)?.name??entry.name;
 const records=catalog?.abilities?.[id]??{};
 const descriptions=new Map((data.flavor_text_entries??[]).filter(row=>row.language?.name==='en'&&row.flavor_text?.trim()).map(row=>[
  row.version_group?.name,row.flavor_text.replace(/\s+/g,' ').trim(),
 ]));
 const introduced=roman.indexOf(data.generation?.name?.replace('generation-',''))+1;
 const bundle=mapBundleFor(game)??mapGameBundles.findLast(bundle=>!inactive.has(bundle.key)&&groupsFor(bundle).some(group=>records[group]||descriptions.has(group)))??mapBundleFor('bundle-sv');
 const groups=groupsFor(bundle),generation=generationOf(bundle);
 const state=unavailable(bundle,generation,introduced,entry.key);
 const controlId=action=>['rdability',action,id,owner,bundle.id,view].join(':');
 const interactive=owner&&/^\d{1,10}$/.test(String(id));
 const embed={title:clip(title+(view==='details'?'':' — '+views[view]),256),description:bundle.name,
  color:0x27C7E8,url:origin+'/?'+new URLSearchParams({category:'ability',key:entry.key}),
  footer:{text:'RotoDex · PokéAPI · Bulbapedia'}};
 const components=interactive?[
  select(controlId('view'),'Choose an ability view',Object.entries(views).map(([value,label])=>({value,label,default:value===view}))),
  select(controlId('game'),'Choose a game bundle',mapGameBundles.map(choice=>({
   value:choice.id,label:choice.name,default:choice.id===bundle.id,...gameOptionEmoji(choice.id,emojiIds),
  }))),
 ]:[];
 if(state){
  embed.description+='\n\n'+state;
 }else if(view==='details'){
  const descriptionRows=new Map();
  for(const group of groups.filter(group=>descriptions.has(group))){
   const description=descriptions.get(group);
   if(!descriptionRows.has(description))descriptionRows.set(description,[]);
   descriptionRows.get(description).push(groupName(group));
  }
  const inGame=Array.from(descriptionRows,([text,releases])=>'**'+releases.join(' / ')+'**\n'+text).join('\n\n');
  embed.description+='\n\n'+(inGame||'English in-game description unavailable.');
  const group=groups.find(group=>descriptions.has(group)||records[group])??groups[0];
  const documented=groups.some(group=>descriptions.has(group)||records[group]);
  embed.fields=[
   {name:'In Battle',value:clipTypeText(documented?typeReferences(battleEffect(data,entry.key,group,generation),emojiIds):'No battle effect documented for this game bundle.',1024)},
   {name:'Outside Battle',value:clipTypeText(documented?typeReferences(abilityFieldEffect(entry.key,bundle.key,generation),emojiIds):'No field effect documented for this game bundle.',1024)},
  ];
 }else{
  const rows=holderRows(catalog,records,groups,view==='hidden'?1:0,emojiIds);
  const result=fieldPage(rows,page,20);
  embed.description+='\n\n'+(rows.length?rows.length+' recorded Pokémon and forms\n\n'+result.fields.map(row=>'**'+row.name+'**'+(row.value?' · '+row.value:'')).join('\n'):'No documented Pokémon with this Ability in this slot.');
  if(interactive)components.push(...pageMenuRows(result.index,result.labels,controlId,'Choose a Pokémon range'));
 }
 embed.description=clip(embed.description,3500);
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readAbilityControl(data,owner){
 const [prefix,action,abilityId,expectedOwner,game,view,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdability'||rest.length||!/^\d{1,10}$/.test(abilityId)||!/^\d{1,22}$/.test(expectedOwner)||!mapBundleFor(game)||!Object.hasOwn(views,view))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={abilityId,view,game,page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 if(action==='game'&&mapBundleFor(value))return {...state,game:value};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&view!=='details'&&page)return {...state,page};
 return null;
}

export async function abilityResult(api,assets,query,origin,owner,options){
 const [entry,catalog]=await Promise.all([api.dex.lookup('ability',query),loadDiscordAsset(assets,origin,'discord-abilities.json')]);
 return abilityMessage(entry,catalog,origin,owner,options);
}
