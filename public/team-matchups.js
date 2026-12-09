import {formatName} from './team-model.js';

// These attacks deal set or reflected damage instead of applying a type multiplier.
const fixedDamage=new Set([
 'bide','comeuppance','counter','dragon-rage','endeavor','final-gambit','fissure','guardian-of-alola',
 'guillotine','horn-drill','metal-burst','mirror-coat','natures-madness','night-shade','psywave','ruination',
 'seismic-toss','sheer-cold','sonic-boom','super-fang',
]);
const variableType=new Set(['hidden-power','judgment','multi-attack','natural-gift','revelation-dance','techno-blast','terrain-pulse','weather-ball']);

export function teamMatchups(slots,catalog,game){
 const release=catalog.games[game];
 const generation=release?.[0]??9;
 const types=Object.entries(catalog.types).filter(([, [id,introduced]])=>id<=18&&introduced<=generation);
 const typeIds=new Map(types.map(([name,[id]])=>[name,id]));
 const chart=new Map(catalog.charts[generation===1?1:generation<=5?5:9].map(([attack,defense,percent])=>[attack*100+defense,percent/100]));
 const factor=(attack,defense)=>chart.get(attack*100+defense)??1;
 const profile=([id,type,category])=>{
  const [name,key]=catalog.moves[id];
  return [key,{name,key,type,category}];
 };
 const profiles=new Map(release?release[2].map(profile):Object.entries(catalog.moves).map(([id,[,,type,category]])=>profile([id,type,category])));
 const team=slots.flatMap(({pokemon,moves},index)=>pokemon?[{
  name:formatName(pokemon.name),slot:index+1,types:(pokemon.types??[]).map(({type})=>typeIds.get(type.name)).filter(Boolean),
  moves:[...new Set(moves)].map(move=>profiles.get(move)).filter(move=>move&&move.category>1&&
   move.type>=1&&move.type<=18&&!fixedDamage.has(move.key)&&!variableType.has(move.key)),
 }]:[]);
 const rows=types.map(([type,[id]])=>{
  const attacks=[],weak=[],resist=[],immune=[];
  for(const member of team){
   const {name,slot}=member;
   for(const move of member.moves){
    const multiplier=move.key==='freeze-dry'&&type==='water'?2:factor(move.type,id)*
     (move.key==='flying-press'?factor(typeIds.get('flying'),id):1);
    if(multiplier>1)attacks.push({name,slot,move:move.name,multiplier});
   }
   if(!member.types.length)continue;
   const multiplier=member.types.reduce((result,defense)=>result*factor(id,defense),1);
   const matchup={name,slot,multiplier};
   if(multiplier===0)immune.push(matchup);
   else if(multiplier<1)resist.push(matchup);
   else if(multiplier>1)weak.push(matchup);
  }
  return {type,attacks,weak,resist,immune};
 }).sort((a,b)=>a.type.localeCompare(b.type));
 return {size:team.length,rows,covered:rows.filter(row=>row.attacks.length).length,
  sharedWeaknesses:rows.filter(row=>row.weak.length>=2).sort((a,b)=>b.weak.length-a.weak.length),
  uncoveredWeaknesses:rows.filter(row=>row.weak.length&&!row.resist.length&&!row.immune.length).sort((a,b)=>b.weak.length-a.weak.length),
 };
}
