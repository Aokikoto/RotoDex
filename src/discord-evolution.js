import {loadDiscordAsset} from './discord-catalog.js';
import {evolutionMethods} from './discord-evolution-view.js';
import {display,resultCard,separator,spriteRow} from './discord-game-picker.js';
import {gameOptionEmoji,gameTags} from './discord-game-tags.js';
import {pageMenuRows,pageSpanLabel,selectedPage} from './discord-page-menu.js';
import {mapBundleFor,mapGameBundles,releaseName} from './map-game-bundles.js';
import {LookupError,normalize} from './pokeapi.js';

const source='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/';
const artwork=([,,id,folder])=>folder?source+folder+'/'+id+'.png':null;
const pokemonLink=([key,name],origin)=>'['+name+']('+origin+'/?'+new URLSearchParams({pokemon:key})+')';

function evolutionRows(catalog,indexes,rules,bundle,origin,emojiIds){
 const branches=new Map();
 for(const index of indexes){
  const [from,to,condition]=rules[index];
  const parent=catalog.pokemon[from],target=catalog.pokemon[to];
  const key=[parent[2],target[2]].join(':');
  if(!branches.has(key))branches.set(key,{parent,target,methods:new Map()});
  const branch=branches.get(key);
  const scope=condition.editions??[];
  const scopeKey=scope.join(' ');
  if(!branch.methods.has(scopeKey))branch.methods.set(scopeKey,[]);
  branch.methods.get(scopeKey).push(condition);
 }
 return [...branches.values()].map(({parent,target,methods})=>{
  const details=[...methods].flatMap(([scope,conditions])=>{
   const releases=scope?scope.split(' '):[];
   const suffix=scope?' · **'+releases.map(releaseName).join(' / ')+'** '+gameTags(releases,emojiIds):'';
   return evolutionMethods(parent[0],target[0],conditions,{manual:bundle.key==='pla'||bundle.key==='za',emojiIds})
    .map(line=>line+suffix);
  });
  const title='**'+parent[1]+' → '+pokemonLink(target,origin)+'**';
  const text=[...new Set(details)];
  return {name:target[1],url:artwork(target),content:title+'\n'+text.map(line=>text.length>1?'• '+line:line).join('\n')};
 });
}

function pagedRows(rows){
 const pages=[];
 let group=[],length=0;
 for(const row of rows){
  if(group.length&&(group.length===8||length+row.content.length>3200)){
   pages.push(group);
   group=[];
   length=0;
  }
  group.push(row);
  length+=row.content.length;
 }
 if(group.length)pages.push(group);
 return pages;
}

export function evolutionMessage(catalog,evolutionId,origin,owner,{game,page=1,emojiIds}={}){
 const [root,games,rules]=catalog.chains[evolutionId];
 const bundles=mapGameBundles.filter(bundle=>Object.hasOwn(games,bundle.id));
 const bundle=bundles.find(choice=>choice.id===game)??bundles.findLast(choice=>games[choice.id].length)??bundles.at(-1);
 const indexes=bundle?games[bundle.id]:[];
 const base=catalog.pokemon[indexes.length?rules[indexes[0]][0]:root];
 const familyLink=origin+'/?'+new URLSearchParams({category:'evolution-chain',key:evolutionId});
 const manual=bundle&&['pla','za'].includes(bundle.key);
 const heading=['## ['+base[1]+' · Evolutions]('+familyLink+')',
  bundle&&'-# '+bundle.name,
  !indexes.length&&(bundle?'No evolution methods recorded for this family in this game.':'No game records are available for this family.'),
  bundle?.key==='lgpe'&&['eevee','pikachu'].includes(base[0])&&'-# These methods apply to regular '+base[1]+'. Your partner Pokémon stays in its original form.',
  manual&&indexes.length&&'-# Choose **Evolve** when the requirements are met.',
 ].filter(Boolean).join('\n');
 const children=[spriteRow(heading,artwork(base),base[1]+' artwork')];
 const id=action=>['rdevolution',action,evolutionId,owner,bundle?.id??'none'].join(':');
 if(indexes.length){
  const rows=evolutionRows(catalog,indexes,rules,bundle,origin,emojiIds);
  const pages=pagedRows(rows);
  const selected=Math.min(pages.length,Math.max(1,Number(page)||1));
  const labels=pages.map(group=>pageSpanLabel(group[0].name,group.at(-1).name));
  children.push(separator(),...pages[selected-1].map(row=>spriteRow(row.content,row.url,row.name+' artwork')));
  if(owner)children.push(...pageMenuRows(selected,labels,id,'Choose an evolution'));
 }
 children.push(separator(),display('-# RotoDex · PokéAPI · Bulbapedia · Serebii'));
 if(owner&&bundle)children.push({type:1,components:[{
  type:3,custom_id:id('game'),placeholder:'Choose a game bundle',min_values:1,max_values:1,
  options:bundles.map(choice=>({
   value:choice.id,label:choice.name,default:choice.id===bundle.id,...gameOptionEmoji(choice.id,emojiIds),
  })),
 }]});
 return resultCard({color:0x27C7E8},children,{parse:[]});
}

export function readEvolutionControl(data,owner){
 const [prefix,action,evolutionId,expectedOwner,game,...rest]=String(data?.custom_id??'').split(':');
 if(prefix!=='rdevolution'||rest.length||!/^\d{1,10}$/.test(evolutionId)||!/^\d{1,22}$/.test(expectedOwner)||!mapBundleFor(game))return null;
 if(owner!==expectedOwner)return {forbidden:true};
 const value=data.values?.[0];
 if(data.values?.length!==1||typeof value!=='string')return null;
 if(action==='game'&&mapBundleFor(value))return {evolutionId,game:value,page:1};
 const page=selectedPage(data);
 return (action==='page'||action==='range')&&page?{evolutionId,game,page}:null;
}

export async function evolutionResult(assets,query,origin,owner,options){
 const catalog=await loadDiscordAsset(assets,origin,'discord-evolutions.json');
 if(!catalog)throw new LookupError('The evolution catalog is temporarily unavailable.',503);
 const name=normalize(query);
 const key=/^\d+$/.test(name)?String(Number(name)):catalog.aliases[name];
 if(!Object.hasOwn(catalog.chains,key))throw new LookupError('Choose a Pokémon from the evolution suggestions.',404);
 return evolutionMessage(catalog,key,origin,owner,options);
}
