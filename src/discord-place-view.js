import {label} from '../public/catalog.js';
import {iconSpec} from '../public/item-art.js';
import {worldDirectory} from '../public/world-directory.js';
import {worldEncounters} from './world-encounters.js';
import {encounterIndex} from './encounter-index.js';
import {gameName} from './discord-locations.js';
import {gameTag} from './discord-game-tags.js';
import {clipTypeText,typeTag,typeTags} from './discord-type-tags.js';
import {pageSpanLabel} from './discord-page-menu.js';
import {mapOptionTitle} from './map-game-bundles.js';
import {mapDisplayTitle,mapImageCredit} from '../public/map-gallery.js';
import {battlePokemonId,battlePokemonTypes} from './pokemon-battle-typing.js';
import {trainerMoves} from './trainer-team-moves.js';
export const ROTOM_ORANGE=0xF08030;
const clip=(value,max)=>String(value??'').length>max?String(value).slice(0,max-1)+'…':String(value??'');
const field=(name,value,inline=false)=>({name:clip(name,256),value:clip(value,1024),inline});
const chunks=(array,size)=>Array.from({length:Math.ceil(array.length/size)},(_,i)=>array.slice(i*size,(i+1)*size));
export const pokemonSprite=(name,id)=>{
 const nationalId=battlePokemonId(name,id);
 const variant=nationalId===668&&/female/i.test(name)?'female/':'';
 return nationalId?'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+variant+nationalId+'.png':null;
};
const mini=(title,description,thumbnail,limit=600)=>({title:clip(title,256),description:clipTypeText(description,limit),color:ROTOM_ORANGE,...(thumbnail?{thumbnail:{url:thumbnail}}:{})});
const page=(section,description,{rows=[],fields=[],image,menuLabel=section}={})=>({section,description,rows,fields,image,menuLabel});
function monDetails(p,emojiIds,game){
 const types=battlePokemonTypes(p,game);
 const moves=trainerMoves(p);
 const moveList=entries=>entries.map(move=>'• '+label(move.name)+(move.type?' · '+typeTag(move.type,emojiIds):'')).join('\n');
 return [
  p.trainer?'**Trainer:** '+p.trainer:'',
  types.length?'**Type:** '+typeTags(types,emojiIds):'',
  p.possibleLevels?.length?'**Possible levels** · '+p.possibleLevels.join(', '):'',
  p.ability?'**Ability:** '+label(p.ability):p.possibleAbilities?.length?'**Possible abilities:** '+p.possibleAbilities.map(label).join(' / '):'',
  p.heldItem?'**Held item:** '+label(p.heldItem):'',
  p.nature?'**Nature:** '+label(p.nature):'',
  p.effortValues?.length?'**EVs:** '+p.effortValues.join(' · '):'',
  p.dvs?.length?'**DVs:** '+p.dvs.map((value,index)=>['Atk','Def','Spe','Special'][index]+' '+value).join(' · '):'',
  p.statExp?.length?'**Stat Exp.:** '+p.statExp.map((value,index)=>['HP','Atk','Def','Spe','Special'][index]+' '+value.toLocaleString('en-US')).join(' · '):'',
  p.teraType?'**Tera type:** '+typeTag(p.teraType,emojiIds):'',
  moves.length?'**Moves**\n'+moveList(moves):'**Moves:** Unrecorded',
  p.alternateMoves?.length?'**Alternate moves**\n'+moveList(p.alternateMoves):'',
 ].filter(Boolean).join('\n');
}
export function trainerTeamEmbeds(team,emojiIds,game){
 return team.slice(0,6).map(p=>{
  const card=mini(p.name+(p.level==null?'':' • Lv. '+p.level),monDetails(p,emojiIds,game),p.sprite??pokemonSprite(p.name,p.id),980);
  if(!card.description)delete card.description;
  return card;
 });
}
export function buildPlacePages(entry,game,guide,version,maps=[],emojiIds){
 const key=entry.data.name||entry.key,record=worldDirectory[key],regions=entry.data.region?.name||record?.region;
 const areas=version?.areas||[],known=new Set(encounterIndex[game]?.areas||[]),encAreas=(entry.data.areas||[]).filter(a=>!game||known.has(a.name));
 const encounters=Object.entries(worldEncounters[game]?.[key]||{}).sort(([a],[b])=>a.localeCompare(b));
 const battles=areas.flatMap(a=>(a.trainers||[]).filter(t=>t.team?.length).map(t=>({area:a.name,trainer:t})));
 const items=areas.flatMap(a=>(a.items||[]).filter(i=>i.name&&i.detail).map(i=>({...i,area:a.name})));
 const shops=areas.flatMap(a=>(a.shops||[]).filter(s=>s.items?.length).map(s=>({...s,area:a.name})));
 const summary=[];
 if(regions)summary.push(field('Region',label(regions),true));
 if(encounters.length)summary.push(field('Recorded Pokémon',String(encounters.length),true));
 if(battles.length)summary.push(field('Documented battles',String(battles.length),true));
 if(items.length)summary.push(field('Obtainable item entries',String(items.length),true));
 if(shops.length)summary.push(field('Documented shops',String(shops.length),true));
 if(maps.length)summary.push(field('Available maps',String(maps.length),true));
 if(guide?.routes?.length)summary.push(field('Connections',guide.routes.map(([dir,name])=>'**'+dir+'** — '+name).join('\n')));
 if(encAreas.length)summary.push(field('Recorded encounter areas',encAreas.map(a=>label(a.name)).join('\n')));
 const description=[version?.description,guide?.description].filter(Boolean).filter((v,i,arr)=>arr.indexOf(v)===i).join('\n\n');
 const overview=description||'Location directory record.';
 const pages=[page('Overview',overview,{fields:summary})];
 for(const {area,trainer:t} of battles){
  for(const [i,team] of chunks(t.team,6).entries()){
   const condition=t.condition?.split(' • ').find(note=>/^(?:before |after |daily rematch |rematch )/i.test(note));
   const detail=t.starter?t.starter+' starter':condition;
   const menuLabel=[t.menuLabel??t.name,area,detail,t.team.length>6?pageSpanLabel(team[0].name,team.at(-1).name):null].filter(Boolean).join(' · ');
   const description=['**'+area+'**',t.reward!=null?'Prize money: ₽'+Number(t.reward).toLocaleString('en-US'):'',t.condition||t.requirements||'',t.team.length>6?'Team part '+(i+1):''].filter(Boolean).join('\n');
   pages.push(page('Battle: '+t.name,description,{rows:trainerTeamEmbeds(team,emojiIds,game??version?.key),menuLabel}));
  }
 }
 for(const group of chunks(encounters,6)){
  const menuLabel='Wild Pokémon · '+pageSpanLabel(label(group[0][0]),label(group.at(-1)[0]));
  const rows=group.map(([name,[lo,hi]])=>mini(label(name),'**Level:** '+lo+(lo===hi?'':'–'+hi),pokemonSprite(name)));
  pages.push(page('Pokémon encounters','Observed level ranges across recorded methods and areas. Use /encounters for rates and conditions.',{rows,menuLabel}));
 }
 for(const group of chunks(items,5)){
  const menuLabel='Items · '+pageSpanLabel(group[0].name,group.at(-1).name);
  const rows=group.map(i=>{
   const details=['**'+i.area+'**',i.detail,i.type&&'**Move type:** '+typeTag(i.type,emojiIds)];
   return mini(i.name,details.filter(Boolean).join('\n'),i.key?iconSpec(i.key,i.type).url:null);
  });
  pages.push(page('Obtainable items','Recorded item locations and acquisition methods.',{rows,menuLabel}));
 }
 for(const shop of shops)for(const group of chunks(shop.items,8)){
  const menuLabel=shop.name+' · '+pageSpanLabel(group[0].name,group.at(-1).name);
  pages.push(page('Shop: '+shop.name,'**'+shop.area+'**',{fields:group.map(i=>field(i.name,i.detail||'Listed for sale',true)),menuLabel}));
 }
 for(const a of maps)pages.push(page('Map: '+mapDisplayTitle(a),a.note+'\n\nGame imagery: Pokémon / respective rights holders · '+mapImageCredit(a),{image:a.src,menuLabel:mapOptionTitle(a)}));
 return pages;
}
export function renderPlace(entry,game,origin,pageNumber,guide,version,maps,emojiIds){
 const key=entry.data.name||entry.key,pages=buildPlacePages(entry,game,guide,version,maps,emojiIds);
 const index=Math.max(0,Math.min(pages.length-1,Math.floor(Number(pageNumber)||1)-1)),p=pages[index];
 const title=worldDirectory[key]?.names.en||entry.name;
 const description=[game?['**Pokémon '+gameName(game)+'**',gameTag(game,emojiIds)].filter(Boolean).join(' '):'','**'+p.section+'**',p.description,'Page '+(index+1)+' of '+pages.length].filter(Boolean).join('\n\n');
 const header={title:clip(title,256),url:origin+'/?'+new URLSearchParams({category:'location',key,...(game?{game}:{})}),description:clip(description,2400),color:ROTOM_ORANGE,footer:{text:'RotoDex • '+p.section+' • Documented data'},...(p.fields.length?{fields:p.fields}:{}),...(p.image?{image:{url:p.image}}:{})};
 return {embeds:[header],placeRows:p.rows,pageLabels:pages.map(p=>p.menuLabel),allowed_mentions:{parse:[]}};
}
