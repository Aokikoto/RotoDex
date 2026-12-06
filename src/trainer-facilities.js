import {facilityOpponents,facilitySets} from './trainer-facility-data.js';
import {titledTrainer} from './trainer-roles.js';

const slug=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const evLabels=['HP','Atk','Def','Sp. Atk','Sp. Def','Spe'];
const facilityIndex=new Map();
for(const opponent of facilityOpponents){
 const [,games,name,role]=opponent;
 for(const game of games){
  if(!facilityIndex.has(game))facilityIndex.set(game,{names:new Set(),aliases:new Map(),count:0});
  const entry=facilityIndex.get(game);
  const key=slug(name);
  entry.names.add(key);
  entry.count++;
  for(const alias of new Set([key,slug(titledTrainer(name,role))])){
   if(!entry.aliases.has(alias))entry.aliases.set(alias,[]);
   entry.aliases.get(alias).push(opponent);
  }
 }
}

export const facilityTrainerNames=game=>[...(facilityIndex.get(game)?.names??[])];
export const facilityTrainerCount=game=>facilityIndex.get(game)?.count??0;
const opponentsFor=(name,game)=>facilityIndex.get(game)?.aliases.get(slug(name))??[];
export const hasFacilityTrainer=(name,game)=>opponentsFor(name,game).length>0;
export function facilityTrainerTitle(name,game){
 const match=opponentsFor(name,game)[0];
 return match?titledTrainer(match[2],match[3]):null;
}

export function facilityTrainerBattles(name,game){
 return opponentsFor(name,game).flatMap(([id,,display,role,venue,course,level,sets,source,extra])=>{
  const battleLabel=venue+' roster'+(course?' · '+course:'');
  const condition=[sets.length+' possible Pokémon sets',extra].filter(Boolean).join(' · ');
  const size=6;
  return Array.from({length:Math.ceil(sets.length/size)},(_,page)=>{
   const team=sets.slice(page*size,(page+1)*size).map(index=>{
    const [name,id,ability,heldItem,types,moves,nature,evs]=facilitySets[index];
    return {name,id,level,ability,heldItem,types,moves:moves.map(name=>({name})),nature,
     effortValues:evs?.flatMap((points,index)=>points?[evLabels[index]+' '+points]:[])};
   });
   return {key:slug(venue),v:{key:game,name:game},battle:'pool:'+id,battleLabel,choiceLabel:battleLabel,verified:true,
    t:{name:display,role,team,condition,source,encounterLocation:venue,roster:true}};
  });
 });
}
