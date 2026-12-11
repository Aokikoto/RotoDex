import {facilityOpponents,facilityRosters,facilitySetData} from './trainer-facility-data.js';
import {titledTrainer} from './trainer-roles.js';
import {internationalTowerDetails,trainerTowerCardOpponents} from './sevii-trainer-tower.js';
import {hoennFrontierOpponents} from '../public/hoenn-frontier-brains.js';
import {frontierBrainOpponents} from '../public/frontier-brain-challenges.js';
import {battleMaisonOpponents} from '../public/battle-maison-challenges.js';

const slug=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const evLabels=['HP','Atk','Def','Sp. Atk','Sp. Def','Spe'];
const facilityIndex=new Map();
const reviewedFacilityOpponents=[...frontierBrainOpponents,...battleMaisonOpponents];
const reviewedOpponents=Map.groupBy(reviewedFacilityOpponents,([id])=>id);
const importedOpponents=facilityOpponents.flatMap(row=>{
 const reviewed=reviewedOpponents.get(row[0]);
 if(!reviewed)return [row];
 const otherEditions=row[1].filter(game=>!reviewed.some(([,editions])=>editions.includes(game)));
 return otherEditions.length?[[row[0],otherEditions,...row.slice(2)]]:[];
});
const opponents=[...importedOpponents,...trainerTowerCardOpponents,...hoennFrontierOpponents,...reviewedFacilityOpponents];
function entryFor(game){
 if(facilityIndex.has(game))return facilityIndex.get(game);
 const entry={names:new Set(),aliases:new Map(),rosters:0,battles:0};
 for(const opponent of opponents){
  const [,games,name,role,venue,course,,,,,fixed,,options]=opponent;
  if(!games.includes(game))continue;
  const tower=venue==='Trainer Tower'&&!course.startsWith('Japanese default');
  const titleKey=slug(titledTrainer(name,role));
  // Diamond and Pearl have a Pokémon Ranger called Cyrus in the Tower roster.
  const key=options?.lookup??(tower||name==='Cyrus'&&role==='Pokémon Ranger♂'?titleKey:slug(name));
  entry.names.add(key);
  if(fixed)entry.battles++;
  else entry.rosters++;
  const aliases=new Set([key,titleKey,...(options?.lookupAliases??[])]);
  if(fixed&&!options?.lookup&&(!tower||name.includes(' & ')))for(const member of name.split(' & '))aliases.add(slug(member));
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
 return opponentsFor(name,game).flatMap(([id,,display,role,venue,course,level,roster,source,extra,fixed,cardTeam,options])=>{
  const battleLabel=fixed?course+' — '+venue:venue+' roster'+(course?' · '+course:'');
  const battle='facility:'+id;
  const base={key:options?.locationKey??slug(venue),v:{key:game,name:game},battleLabel,choiceLabel:battleLabel,verified:true};
  const opponent={name:display,role,source,encounterLocation:venue,roster:!fixed};
  if(cardTeam){
   const {portrait,extraSources,battleAliases,variableLevels,rentalParty,variableParty}=options??{};
   return [{...base,battle,...(battleAliases?{battleAliases}:{}),t:{...opponent,team:cardTeam,condition:extra,
    ...(portrait?{portrait}:{}),...(extraSources?{extraSources}:{}),...(variableLevels?{variableLevels}:{}),
    ...(rentalParty?{rentalParty}:{}),...(variableParty?{variableParty}:{})}}];
  }
  const sets=facilityRosters[roster];
  const condition=fixed?extra:[sets.length+' possible Pokémon sets',extra].filter(Boolean).join(' · ');
  const size=6;
  return Array.from({length:Math.ceil(sets.length/size)},(_,page)=>{
   const team=sets.slice(page*size,(page+1)*size).map(index=>{
    const [name,id,ability,heldItem,types,moves,nature,evs,dvs,statExp]=JSON.parse(facilitySetData[index]);
    return {name,id,level,ability,heldItem,types,moves:moves.map(name=>({name})),nature,
     effortValues:evs?.flatMap((points,index)=>points?[evLabels[index]+' '+points]:[]),dvs,statExp};
   });
   const detailed=venue==='Trainer Tower'?internationalTowerDetails(display,role,course,team):null;
   const lineup=detailed?team.map((member,index)=>({...member,ability:detailed.team[index].ability,moves:detailed.team[index].moves})):team;
   return {...base,battle:fixed?battle:'pool:'+id,t:{...opponent,team:lineup,condition,
    ...(detailed?{extraSources:[detailed.source]}:{})}};
  });
 });
}
