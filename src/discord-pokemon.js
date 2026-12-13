import {pretty} from './pokeapi.js';
import {mapBundleFor,mapBundlesForVersions,mapGameBundles,releaseName} from './map-game-bundles.js';
import {locationEmbed} from './discord-locations.js';
import {fieldPage,pageMenuRows,selectedPage} from './discord-page-menu.js';
import {evolutionFields} from './discord-evolution-view.js';
import {gameOptionEmoji,gameTag,gameTags} from './discord-game-tags.js';
import {typeTags} from './discord-type-tags.js';
import {versionGroupVersions} from './game-versions.js';
import {groupName,moveLevelText} from './discord-move.js';
import {loadDiscordAsset} from './discord-catalog.js';

const views={stats:'Stats',locations:'Locations',evolutions:'Evolutions',moves:'Level-up Moves'};
const versionOrder=new Map(mapGameBundles.flatMap(bundle=>bundle.versions).map((version,index)=>[version,index]));
const locationOrder=new Intl.Collator('en',{numeric:true});
const color=0x27C7E8;
const controlId=(action,id,owner,game)=>['rdpokemon',action,id,owner,game??'all'].join(':');
const selectRow=(custom_id,placeholder,options)=>({type:1,components:[{
 type:3,custom_id,placeholder,min_values:1,max_values:1,options,
}]});
const pokemonUrl=(p,origin)=>origin+'/?'+new URLSearchParams({pokemon:p.name});
const pokemonTitle=p=>'#'+String(p.speciesId).padStart(4,'0')+' — '+p.displayName;
const statLabels={hp:'HP','special-attack':'Sp. Atk','special-defense':'Sp. Def'};

function statsEmbed(p,origin,emojiIds){
 const stats=p.stats.map(({name,value})=>`**${statLabels[name]??pretty(name)}** ${value}`);
 const normal=p.abilities.filter(a=>!a.hidden).map(a=>pretty(a.name));
 const hidden=p.abilities.filter(a=>a.hidden).map(a=>pretty(a.name));
 const description=[p.genus?'*'+p.genus+'*':'',p.description,
  p.descriptionVersion?['*Pokédex entry from '+releaseName(p.descriptionVersion)+'*',gameTag(p.descriptionVersion,emojiIds)].filter(Boolean).join(' '):'',
 ].filter(Boolean).join('\n\n');
 return {
  title:pokemonTitle(p),url:pokemonUrl(p,origin),description:description||'Main-series Pokémon',color,
  fields:[
   {name:'Types',value:typeTags(p.types,emojiIds)||'Unknown',inline:true},
   {name:'Size',value:p.heightM+' m · '+p.weightKg+' kg',inline:true},
   {name:'Abilities',value:[normal.join(', '),hidden.length?'**Hidden** '+hidden.join(', '):''].filter(Boolean).join('\n')||'Unknown'},
   {name:'Base stats · '+p.baseStatTotal+' total',value:[stats.slice(0,3).join(' · '),stats.slice(3).join(' · ')].filter(Boolean).join('\n')||'Unknown'},
  ],
  footer:{text:'RotoDex · PokéAPI'+(p.homeArtwork?' · Pokémon HOME artwork':'')},
 };
}

function evolutionsEmbed(p,origin,page,emojiIds){
 const entries=evolutionFields(p.evolution,emojiIds);
 const {fields,index,total,labels}=fieldPage(entries,page,8);
 const description=entries.length?'Evolution family starts with **'+pretty(p.evolution.name)+'**.':
  p.evolution?'No evolutions recorded.':'Evolution information is unavailable.';
 const embed={title:pokemonTitle(p)+' — Evolutions',url:pokemonUrl(p,origin),
  description:description+(total>1?'\nPage '+index+' of '+total:''),color,fields,
  footer:{text:'RotoDex · PokéAPI · Methods can vary by game and form'},
 };
 return {embed,index,labels};
}

function levelUpEmbed(p,bundle,origin,page,emojiIds,moveNames){
 const groups=new Set(),moves=new Map();
 const versionGroupFits=group=>versionGroupVersions[group]?.some(version=>bundle?.versions.includes(version));
 for(const {move,group,level,enhancement} of p.levelUpMoves??[]){
  if(!versionGroupFits(group))continue;
  groups.add(group);
  const value=moveLevelText(level,enhancement,group);
  const key=JSON.stringify([move,value]);
  if(!moves.has(key))moves.set(key,{level,name:moveNames?.get(move)??pretty(move),value,releases:new Set()});
  moves.get(key).releases.add(group);
 }
 const rows=[...moves.values()].sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,'en'))
  .map(({level,name,value,releases})=>{
   const editions=[...new Set([...releases].flatMap(group=>versionGroupVersions[group]))];
   const shared=releases.size===groups.size&&bundle.editions.every(edition=>editions.includes(edition));
   const editionsLabel=shared?'':[[...releases].map(groupName).join(' / '),gameTags(editions,emojiIds)].filter(Boolean).join(' ');
   return {name,value:[value,editionsLabel].filter(Boolean).join(' · '),menuLabel:moveLevelText(level)+' · '+name};
  });
 const {fields,index,labels}=fieldPage(rows,page,16,3500);
 const description=rows.length?[bundle.name,fields.map(({name,value})=>'**'+name+'** · '+value).join('\n')].join('\n\n'):
  'No recorded level-up moves for this Pokémon.';
 return {embed:{title:pokemonTitle(p)+' — Level-up Moves',url:pokemonUrl(p,origin),description,color,
  footer:{text:'RotoDex · PokéAPI'}},index,labels};
}

export function pokemonMessage(p,origin,owner,{view='stats',game=null,page=1,emojiIds,moveNames}={}){
 const bundles=view==='locations'?mapBundlesForVersions(p.locations.map(row=>row.game)):
  view==='moves'?mapBundlesForVersions((p.levelUpMoves??[]).flatMap(row=>versionGroupVersions[row.group]??[])):[];
 const bundle=bundles.find(option=>option.id===game)??(view==='moves'?bundles.at(-1):bundles[0]);
 const selectedGame=bundle?.id??(view==='locations'||view==='moves'?null:game);
 const id=action=>controlId(action,p.id,owner,selectedGame);
 const components=owner?[selectRow(id('view'),'Choose a Pokémon view',Object.entries(views).map(([value,label])=>({
  label,value,default:view===value,
 })))]:[];
 if(owner&&bundle){
  const options=bundles.map(bundle=>({
   label:bundle.name,value:bundle.id,default:bundle.id===selectedGame,
   ...gameOptionEmoji(bundle.id,emojiIds),
  }));
  components.push(selectRow(id(view==='moves'?'moves-game':'game'),'Choose a game bundle',options));
 }
 let embed;
 if(view==='locations'){
  const versions=new Set(bundle?.versions);
  const locations=p.locations.filter(row=>versions.has(row.game)).sort((a,b)=>
   versionOrder.get(a.game)-versionOrder.get(b.game)||locationOrder.compare(a.location,b.location));
  const result=locationEmbed({...p,locations,game:selectedGame},origin,false,selectedGame===game?page:1,{fullEditionNames:true,emojiIds});
  embed=result.embed;
  if(!bundle)embed.description='No recorded locations for this Pokémon.';
  if(owner&&bundle)components.push(...pageMenuRows(result.index,result.labels,kind=>id('locations-'+kind),'Choose a location'));
 }else if(view==='evolutions'){
  const result=evolutionsEmbed(p,origin,page,emojiIds);
  embed=result.embed;
  if(owner)components.push(...pageMenuRows(result.index,result.labels,kind=>id('evolutions-'+kind),'Choose an evolution'));
 }else if(view==='moves'){
  const result=levelUpEmbed(p,bundle,origin,selectedGame===game?page:1,emojiIds,moveNames);
  embed=result.embed;
  if(owner)components.push(...pageMenuRows(result.index,result.labels,kind=>id('moves-'+kind),'Choose a move range'));
 }else embed=statsEmbed(p,origin,emojiIds);
 const artwork=p.homeArtwork??p.artwork;
 if(artwork)embed.thumbnail={url:artwork};
 return {content:null,embeds:[embed],components,allowed_mentions:{parse:[]}};
}

export function readPokemonControl(data,owner){
 const parts=String(data?.custom_id??'').split(':');
 if(parts.length!==5||parts[0]!=='rdpokemon')return null;
 const [,action,id,expectedOwner,game]=parts;
 if(!/^\d{1,10}$/.test(id)||!/^\d{1,22}$/.test(expectedOwner))return null;
 if(game!=='all'&&!mapBundleFor(game))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 const selectedGame=game==='all'?null:game;
 if(action==='view'&&Object.hasOwn(views,value))return {id,view:value,game:selectedGame,page:1};
 // Old messages can still select “All”. Reopen on a documented bundle.
 if(action==='game'&&(value==='all'||mapBundleFor(value)))return {id,view:'locations',game:value==='all'?null:value,page:1};
 if(action==='moves-game'&&mapBundleFor(value))return {id,view:'moves',game:value,page:1};
 const match=action.match(/^(locations|evolutions|moves)-(page|range)$/);
 const page=selectedPage(data);
 return match&&page?{id,view:match[1],game:selectedGame,page}:null;
}

export async function pokemonResult(api,name,origin,owner,{assets,...options}={}){
 const {view}=options;
 const [p,catalog]=await Promise.all([
  view==='locations'?api.locations(name):api.pokemon(name,{includeEvolution:view==='evolutions',includeLevelUpMoves:view==='moves'}),
  view==='moves'?loadDiscordAsset(assets,origin,'discord-catalog.json'):null,
 ]);
 const moveNames=catalog?new Map((catalog.move??[]).map(([name,,display])=>[name,display])):null;
 return pokemonMessage(p,origin,owner,{...options,moveNames});
}
