import {loadDiscordAsset} from './discord-catalog.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {typeBadge,typeName,typeTag,typeTags} from './discord-type-tags.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {versionGroupVersions} from './game-versions.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {moveDamageClass} from './move-mechanics.js';
import {LookupError} from './pokeapi.js';

const views={matchups:'Matchups',pokemon:'Pokémon',moves:'Moves'};
const filters={all:'All Moves',physical:'Physical',special:'Special',status:'Status'};
const classes={1:'status',2:'physical',3:'special'};
const select=(custom_id,placeholder,options)=>({type:1,components:[{type:3,custom_id,placeholder,min_values:1,max_values:1,options}]});
const byName=(a,b)=>a.name.localeCompare(b.name,'en',{numeric:true});

function gameHasType(bundle,key,generation,introduced){
 if(key==='stellar')return bundle.key==='sv';
 if(key==='unknown')return generation>=2&&generation<=4;
 return generation>=introduced;
}

function matchups(type,key,chart,typeKeys,available,emojiIds){
 if(key==='stellar')return [
  {name:'Attacking',value:'**2×** against Terastallized targets\n**1×** against other targets'},
  {name:'Defending',value:'A Stellar Tera Pokémon keeps the defenses of its original type(s) and also takes **2×** damage from Stellar moves.'},
 ];
 if(key==='unknown')return [{name:'Battle Effect',value:'Curse used the ??? type through Generation IV. Its effect depends on whether the user is a '+typeTag('ghost',emojiIds)+'-type Pokémon.'}];

 const hasBadge=Boolean(typeBadge(key,emojiIds));
 const directions=hasBadge?['Attacking','Defending']:['Attacking with '+typeName(key)+' moves','Defending · '+typeName(key)+' Pokémon'];
 return directions.flatMap((name,direction)=>{
  const rows=chart.filter(row=>row[direction]===type&&available.has(row[1-direction]));
  const lines=[[200,'Super effective','Weak to'],[50,'Resisted by','Resists'],[0,'Has no effect on','Immune to']].flatMap(([factor,attacking,defending])=>{
   const types=rows.filter(row=>row[2]===factor).map(row=>typeKeys[row[1-direction]]).sort((a,b)=>typeName(a).localeCompare(typeName(b)));
   const multiplier={200:'2×',50:'½×',0:'0×'}[factor];
   const heading='**'+(direction?defending:attacking)+' · '+multiplier+'** ';
   const tags=types.map(type=>typeTag(type,emojiIds));
   if(!tags.length)return [heading+'None'];
   // Leave room for the heading and keep all three tiles of each badge together.
   const batches=[];
   for(let offset=0;offset<tags.length;offset+=7)batches.push(tags.slice(offset,offset+7).join(', '));
   return [heading+batches[0],...batches.slice(1)];
  });
  const fields=[];
  let value='';
  for(const line of lines){
   if(value&&value.length+line.length+1>1024){fields.push({name:fields.length?'\u200b':name,value});value='';}
   value+=(value?'\n':'')+line;
  }
  return [...fields,{name:fields.length?'\u200b':name,value}];
 });
}

function pokemonRows(records,type,catalog,typeKeys,origin,emojiIds){
 return records.filter(([, ...types])=>types.includes(type)).map(([id,...types])=>{
  const [name,key]=catalog.pokemon[id];
  const url=origin+'/?'+new URLSearchParams({pokemon:key});
  return {name,value:'['+name+']('+url+') · '+typeTags(types.map(id=>typeKeys[id]),emojiIds)};
 }).sort(byName);
}

function moveCategory(slug,type,category,beforeSplit,bundle){
 if(beforeSplit&&['hidden-power','weather-ball'].includes(slug))return {categories:['physical','special'],note:'depends on its resulting type'};
 if(beforeSplit&&slug==='beat-up')return {categories:['physical'],note:'uses base Attack and Defense'};
 if((slug.endsWith('--physical')||slug.startsWith('g-max-')||slug.startsWith('max-')&&slug!=='max-guard')&&category!=='status'){
  return {categories:['physical','special'],note:'follows the base move'};
 }
 const changing={
  'tera-blast':'when Terastallized, uses the higher offensive stat',
  'photon-geyser':'uses the higher offensive stat',
  'light-that-burns-the-sky':'uses the higher offensive stat',
  'shell-side-arm':'uses the category that is calculated to deal more damage',
 };
 if(changing[slug]&&bundle.key!=='za')return {categories:['physical','special'],note:changing[slug]};
 return {categories:[moveDamageClass(type,category,bundle.key,slug)]};
}

function moveRows(records,type,typeKey,catalog,typeKeys,origin,bundle,generation,filter,emojiIds){
 const selected=typeKey==='stellar'?records.filter(([id])=>id===851||id===906):records.filter(([,id])=>id===type);
 return selected.flatMap(([id,typeId,category,groups])=>{
  const [name,key]=catalog.moves[id];
  const {categories,note}=moveCategory(key,typeKeys[typeId],classes[category],generation<4,bundle);
  if(filter!=='all'&&!categories.includes(filter))return [];
  const url=origin+'/?'+new URLSearchParams({category:'move',key});
  const versions=groups?.flatMap(group=>versionGroupVersions[group]??[])??[];
  const editions=versions.length?versions.map(releaseName).join(' / ')+' '+gameTags(versions,emojiIds):'';
  // A combined game list can contain a move with different definitions across its releases.
  const qualifier=versions.length?' ('+versions.map(releaseName).join(' / ')+')':'';
  const categoryLabel=categories.map(category=>filters[category]).join(' / ');
  return [{name,menuLabel:name+qualifier,value:[
   '['+name+']('+url+')',categoryLabel+(note?' ('+note+')':''),editions,
  ].filter(Boolean).join(' · ')}];
 }).sort(byName);
}

export function typeMessage(catalog,typeKey,origin,owner,{game,view='matchups',filter='all',page=1,emojiIds}={}){
 const [type,introduced]=catalog.types[typeKey];
 const bundles=mapGameBundles.filter(bundle=>catalog.games[bundle.id]&&gameHasType(bundle,typeKey,catalog.games[bundle.id][0],introduced));
 const bundle=bundles.find(choice=>choice.id===game)??bundles.at(-1);
 if(!bundle)throw new LookupError('No game data is available for this type.',404);
 const [generation,pokemon,moves]=catalog.games[bundle.id];
 const names=Object.fromEntries(Object.entries(catalog.types).map(([key,[id]])=>[id,key]));
 const badge=typeBadge(typeKey,emojiIds);
 const header=[badge,bundle.name].filter(Boolean).join(' ');
 const title=badge?(view==='matchups'?'Type Matchups':views[view]+' by Type'):
  typeName(typeKey)+' Type'+(view==='matchups'?'':' — '+views[view]);
 const id=action=>['rdtype',action,typeKey,owner,bundle.id,view,filter].join(':');
 const embed={
  title,
  url:origin+'/?'+new URLSearchParams({category:'type',key:typeKey}),
  description:header,color:0x27C7E8,footer:{text:'RotoDex · PokéAPI · Bulbapedia · Serebii'},
 };
 const components=owner?[
  select(id('view'),'Choose a type view',Object.entries(views).map(([value,label])=>({value,label,default:value===view}))),
  select(id('game'),'Choose a game bundle',bundles.map(choice=>({
   value:choice.id,label:choice.name,default:choice.id===bundle.id,...gameOptionEmoji(choice.id,emojiIds),
  }))),
 ]:[];

 if(view==='matchups'){
  const chart=catalog.charts[generation===1?1:generation<=5?5:9];
  const active=new Set(Object.values(catalog.types).filter(([id,introduced])=>id<=18&&introduced<=generation).map(([id])=>id));
  embed.fields=matchups(type,typeKey,chart,names,active,emojiIds);
 }else{
  const entries=view==='pokemon'?pokemonRows(pokemon,type,catalog,names,origin,emojiIds):
   moveRows(moves,type,typeKey,catalog,names,origin,bundle,generation,filter,emojiIds);
  const result=fieldPage(entries,page,14,3800);
  const notes=view==='pokemon'&&typeKey==='stellar'?'Stellar is a Tera Type. Terapagos always has Stellar as its Tera Type.':
   view==='moves'&&typeKey==='stellar'?'Tera Blast becomes Stellar when the user has the Stellar Tera Type and Terastallizes. Tera Starstorm becomes Stellar when used by Stellar Form Terapagos.':
    view==='moves'&&generation<4?'A damaging move’s type usually determines whether it is Physical or Special in this game.':'';
  const total=view==='pokemon'?entries.length+' recorded Pokémon and forms':entries.length+' '+(filter==='all'?'recorded moves':filters[filter].toLowerCase()+' moves');
  const lines=result.fields.map(row=>row.value).join('\n')||
   (view==='pokemon'?'No Pokémon have this type in their regular typing in this bundle.':'No recorded moves for this selection.');
  embed.description=[header,total,notes,lines].filter(Boolean).join('\n\n');
  if(owner&&view==='moves')components.push(select(id('category'),'Choose a move category',Object.entries(filters).map(([value,label])=>({value,label,default:value===filter}))));
  if(owner)components.push(...pageMenuRows(result.index,result.labels,id,view==='pokemon'?'Choose a Pokémon range':'Choose a move range'));
 }
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readTypeControl(data,owner){
 const [prefix,action,typeKey,expectedOwner,game,view,filter,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdtype'||rest.length||!/^[a-z]+$/.test(typeKey)||!/^\d{1,22}$/.test(expectedOwner)||
  !mapBundleFor(game)||!Object.hasOwn(views,view)||!Object.hasOwn(filters,filter))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const state={typeKey,game,view,filter,page:1};
 if(action==='view'&&Object.hasOwn(views,value))return {...state,view:value};
 if(action==='game'&&mapBundleFor(value))return {...state,game:value};
 if(action==='category'&&view==='moves'&&Object.hasOwn(filters,value))return {...state,filter:value};
 const page=selectedPage(data);
 if((action==='page'||action==='range')&&view!=='matchups'&&page)return {...state,page};
 return null;
}

export async function typeResult(assets,query,origin,owner,options){
 const catalog=await loadDiscordAsset(assets,origin,'discord-types.json');
 if(!catalog)throw new LookupError('The type catalog is temporarily unavailable.',503);
 const input=String(query??'').trim().toLowerCase().replace(/\s+type$/,'');
 const key=input==='???'?'unknown':/^\d+$/.test(input)?
  Object.keys(catalog.types).find(key=>catalog.types[key][0]===Number(input)):input;
 if(!Object.hasOwn(catalog.types,key))throw new LookupError('Choose a main-series type from the suggestions.',404);
 return typeMessage(catalog,key,origin,owner,options);
}
