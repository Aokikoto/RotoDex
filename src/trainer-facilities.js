import {facilityOpponents,facilityRosters,facilitySetData} from './trainer-facility-data.js';
import {titledTrainer} from './trainer-roles.js';

const slug=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const evLabels=['HP','Atk','Def','Sp. Atk','Sp. Def','Spe'];
const facilityIndex=new Map();
function entryFor(game){
 if(facilityIndex.has(game))return facilityIndex.get(game);
 const entry={names:new Set(),aliases:new Map(),rosters:0,battles:0};
 for(const opponent of facilityOpponents){
  const [,games,name,role,,,,,,,fixed]=opponent;
  if(!games.includes(game))continue;
  // Diamond and Pearl have a Pokémon Ranger called Cyrus in the Tower roster.
  const key=name==='Cyrus'&&role==='Pokémon Ranger♂'?'pokemon-ranger-cyrus':slug(name);
  entry.names.add(key);
  if(fixed)entry.battles++;
  else entry.rosters++;
  const aliases=new Set([key,slug(titledTrainer(name,role))]);
  if(fixed)for(const member of name.split(' & '))aliases.add(slug(member));
  for(const alias of aliases){
   if(!entry.aliases.has(alias))entry.aliases.set(alias,[]);
   entry.aliases.get(alias).push(opponent);
  }
 }
 facilityIndex.set(game,entry);
 return entry;
}

export const facilityTrainerNames=game=>[...entryFor(game).names];
export const facilityTrainerCount=game=>entryFor(game).rosters;
export const facilityBattleCount=game=>entryFor(game).battles;
const opponentsFor=(name,game)=>entryFor(game).aliases.get(slug(name))??[];
export const hasFacilityTrainer=(name,game)=>opponentsFor(name,game).length>0;
export function facilityTrainerTitle(name,game){
 const match=opponentsFor(name,game)[0];
 return match?titledTrainer(match[2],match[3]):null;
}

export function facilityTrainerBattles(name,game){
 return opponentsFor(name,game).flatMap(([id,,display,role,venue,course,level,roster,source,extra,fixed])=>{
  const sets=facilityRosters[roster];
  const battleLabel=fixed?course+' — '+venue:venue+' roster'+(course?' · '+course:'');
  const condition=fixed?extra:[sets.length+' possible Pokémon sets',extra].filter(Boolean).join(' · ');
  const size=6;
  return Array.from({length:Math.ceil(sets.length/size)},(_,page)=>{
   const team=sets.slice(page*size,(page+1)*size).map(index=>{
    const [name,id,ability,heldItem,types,moves,nature,evs,dvs,statExp]=JSON.parse(facilitySetData[index]);
    return {name,id,level,ability,heldItem,types,moves:moves.map(name=>({name})),nature,
     effortValues:evs?.flatMap((points,index)=>points?[evLabels[index]+' '+points]:[]),dvs,statExp};
   });
   return {key:slug(venue),v:{key:game,name:game},battle:(fixed?'facility:':'pool:')+id,battleLabel,choiceLabel:battleLabel,verified:true,
    t:{name:display,role,team,condition,source,encounterLocation:venue,roster:!fixed}};
  });
 });
}
