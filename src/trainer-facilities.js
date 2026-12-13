import {facilityOpponents,facilityRosters,facilitySetData} from './trainer-facility-data.js';
import {titledTrainer} from './trainer-roles.js';
import {internationalTowerDetails,trainerTowerCardOpponents} from './sevii-trainer-tower.js';
import {hoennFrontierOpponents} from '../public/hoenn-frontier-brains.js';
import {frontierBrainOpponents} from '../public/frontier-brain-challenges.js';
import {battleMaisonOpponents,hoennMaisonAccess,hoennMaisonSource,hoennMaisonVenue,kalosMaisonAccess,maisonTrainerCatalog,unlockMaisonSuperCourse} from '../public/battle-maison-challenges.js';
import {maisonRosterStats,maisonAbilityChoices} from '../public/battle-maison-rosters.js';
import {pwtOpponents} from '../public/pwt-leader-trainers.js';
import {maskedRoyalPortrait} from '../public/sourced-alola-battles.js';
import {battleRoyalRosters,battleRoyalSets,kukuiTreeSets} from './alola-facility-rosters.js';
import {galarReiTowerRoster} from '../public/galar-trainer-review.js';
import {pageSpanLabel} from './discord-page-menu.js';

const slug=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const evLabels=['HP','Atk','Def','Sp. Atk','Sp. Def','Spe'];
const facilityIndex=new Map();
const kukuiTreeOpponent=['844241818e367a63',['ultra-sun','ultra-moon'],'Kukui','Pokémon Professor','Battle Tree','Super Course',
 50,facilityRosters.length+battleRoyalRosters.length,'https://bulbapedia.bulbagarden.net/wiki/Professor_Kukui#Battle_Tree',
 'Win the Normal Course in the same format to unlock Super. Kukui can appear at each tenth battle, except the Battle Legend fight. He can be scouted for Super Multi after a Singles or Doubles win against him.',
 false,null,{
  lookup:'kukui',locationKey:'battle-tree',portrait:'https://archives.bulbagarden.net/media/upload/thumb/7/78/VSKukui_3.png/150px-VSKukui_3.png',
  setPageLabels:true,
  extraSources:['https://bulbapedia.bulbagarden.net/wiki/Battle_Tree#Special_Trainers','https://www.serebii.net/ultrasunultramoon/battle/kukui.shtml'],
 }];
const reviewedFacilityOpponents=[...frontierBrainOpponents,...battleMaisonOpponents,kukuiTreeOpponent];
const reviewedOpponents=Map.groupBy(reviewedFacilityOpponents,([id])=>id);
function reviewMaisonRoster(row){
 const [id,games,name,role,venue,course,level,roster,source,condition]=row;
 const stats=maisonRosterStats.get(id);
 if(!stats)return row;
 const [ivs,appearance,lookup]=stats;
 const normal=course==='Normal Course';
 const hoenn=games.includes('omega-ruby');
 const catalog=maisonTrainerCatalog+(normal?'#Normal_Course_Trainers':'#Super_Course_Trainers');
 const localized='https://wiki.52poke.com/wiki/对战屋宝可梦列表（'+(normal?'普通':'超级')+'模式）';
 const note=[condition,ivs+' IVs in each stat',appearance,
  'Each battle draws a team from this roster.',hoenn?hoennMaisonAccess:kalosMaisonAccess,normal?null:unlockMaisonSuperCourse].filter(Boolean).join(' · ');
 return [id,games,name,role.replace(/\*$/,''),hoenn?hoennMaisonVenue:venue,course,level,roster,source,note,false,null,{
  maisonRoster:true,locationKey:'battle-maison',lookup,
  extraSources:[catalog,localized,'https://www.smogon.com/ingame/bc/maison_part1',...(hoenn?[hoennMaisonSource]:[])],
 }];
}
const importedOpponents=facilityOpponents.flatMap(row=>{
 if(row[0]===galarReiTowerRoster){
  const [id,games,name,role,venue,,level,roster,source]=row;
  const condition='After becoming Champion, enter the Battle Tower in Wyndon. The opponent selects a team from this roster.';
  return [[id,games,name,role,venue,'Possible sets',level,roster,source,condition,false,null,{
   lookup:'battle-tower-rei',setPageLabels:true,extraSources:['https://bulbapedia.bulbagarden.net/wiki/Battle_Tower_(Galar)'],
  }]];
 }
 if(row[2]==='Leon'&&row[4]==='Battle Tower'&&row[1].includes('sword')){
  const [id,games,name,role,venue,tier,level,roster,source]=row;
  const master=tier==='Master Ball Tier';
  const timing=master?'At Master Ball Tier, Leon appears on every tenth victory, including the battle against him.':
   'Leon appears in the last battle before you advance from this tier.';
  const rillaboom=master?'Serebii gives Assault Vest Rillaboom a Naive nature with 252 Sp. Atk and Speed EVs. Bulbapedia gives it a Modest nature with 252 HP and Sp. Atk EVs.':null;
  const condition=['After becoming Champion, enter the Battle Tower in Wyndon.',timing,
   'Leon always brings Charizard and Gigantamaxes it at the first opportunity.',rillaboom].filter(Boolean).join(' ');
  return [[id,games,name,role,venue,tier,level,roster,source,condition,false,null,{
   extraSources:['https://bulbapedia.bulbagarden.net/wiki/Battle_Tower_(Galar)#Leon','https://bulbapedia.bulbagarden.net/wiki/Leon#Master_Ball_Tier'],
  }]];
 }
 const reviewed=reviewedOpponents.get(row[0]);
 if(!reviewed)return [reviewMaisonRoster(row)];
 const otherEditions=row[1].filter(game=>!reviewed.some(([,editions])=>editions.includes(game)));
 return otherEditions.length?[[row[0],otherEditions,...row.slice(2)]]:[];
});
const royalGames=['sun','moon','ultra-sun','ultra-moon'];
const royalVenue='Battle Royal Dome';
const royalRules='https://bulbapedia.bulbagarden.net/wiki/Battle_Royal_Dome#Challenges';
const royalRanks='After the introductory match, enter at the third receptionist from the left. Win first place to unlock the next rank.';
const royalTeams='The opponent uses three Lv. 50 Pokémon drawn from this roster. Abilities and genders can vary.';
const royalOpponents=battleRoyalRosters.map(([lookup,name,role,ranks,,source,corroboration],i)=>{
 const boss=lookup==='kukui';
 const course=boss?'Master Rank Battle':ranks.join(' / ')+' Rank';
 const trigger=boss?'After five consecutive Master Rank wins, The Royal appears in the red corner of the next Master Rank match. The streak resets afterward.':royalRanks;
 return [boss?'battle-royal-the-royal':lookup,royalGames,name,role,royalVenue,course,50,facilityRosters.length+i,source,trigger+' '+royalTeams,false,null,{
  lookup,locationKey:'battle-royal-dome',extraSources:[corroboration,royalRules],royalRoster:true,setPageLabels:true,
  ...(boss?{portrait:maskedRoyalPortrait,choiceLabel:course+' — '+royalVenue}:{}),
 }];
});
const setData=[...facilitySetData,...battleRoyalSets,...kukuiTreeSets];
const rosterData=[...facilityRosters,...battleRoyalRosters.map(([,,,,roster])=>roster.map(i=>i+facilitySetData.length)),
 kukuiTreeSets.map((_,i)=>i+facilitySetData.length+battleRoyalSets.length)];
const opponents=[...importedOpponents,...trainerTowerCardOpponents,...hoennFrontierOpponents,...reviewedFacilityOpponents,...pwtOpponents,...royalOpponents];
function entryFor(game){
 if(facilityIndex.has(game))return facilityIndex.get(game);
 const entry={names:new Set(),aliases:new Map(),rosters:0,battles:0};
 for(const opponent of opponents){
  const [,games,name,role,venue,course,,,,,fixed,,options]=opponent;
  if(!games.includes(game))continue;
  const tower=venue==='Trainer Tower'&&!course.startsWith('Japanese default');
  const titleKey=slug(titledTrainer(name,role));
  // The Hoenn facility trainers have their own identities apart from the Lumiose detective.
  const hoennEmma=name==='Emma'&&(venue==='Battle Tower'&&role==='Beauty'?'beauty-emma':
   venue==='Battle Frontier'&&role==='Expert♀'?'expert-emma':null);
  // Diamond and Pearl have a Pokémon Ranger called Cyrus in the Tower roster.
  const key=options?.lookup||hoennEmma||(tower||name==='Cyrus'&&role==='Pokémon Ranger♂'?titleKey:slug(name));
  entry.names.add(key);
  if(fixed)entry.battles++;
  else entry.rosters++;
  const aliases=new Set([key,...(options?.lookupAliases??[])]);
  if(hoennEmma)aliases.add('emma');
  if(!options?.royalRoster)aliases.add(titleKey);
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
  const portrait=options?.portrait;
  const opponent={name:display,role,source,encounterLocation:venue,roster:!fixed,...(portrait?{portrait}:{})};
  if(cardTeam){
   const {extraSources,battleAliases,variableLevels,rentalParty,variableParty}=options??{};
   return [{...base,battle,...(battleAliases?{battleAliases}:{}),t:{...opponent,team:cardTeam,condition:extra,
    ...(extraSources?{extraSources}:{}),...(variableLevels?{variableLevels}:{}),
    ...(rentalParty?{rentalParty}:{}),...(variableParty?{variableParty}:{})}}];
  }
  const sets=rosterData[roster];
  const condition=fixed?extra:[sets.length+' possible Pokémon sets',extra].filter(Boolean).join(' · ');
  const size=6;
  return Array.from({length:Math.ceil(sets.length/size)},(_,page)=>{
   const team=sets.slice(page*size,(page+1)*size).map(index=>{
    const [name,id,ability,heldItem,types,moves,nature,evs,dvs,statExp]=JSON.parse(setData[index]);
    const possible=options?.maisonRoster?maisonAbilityChoices[id]:undefined;
    return {name,id,level,ability:possible?.length===1?possible[0]:ability,heldItem,types,moves:moves.map(name=>({name})),nature,
     ...(possible?.length>1?{possibleAbilities:possible}:{}),
     effortValues:evs?.flatMap((points,index)=>points?[evLabels[index]+' '+points]:[]),dvs,statExp};
   });
   const detailed=venue==='Trainer Tower'?internationalTowerDetails(display,role,course,team):null;
   const lineup=detailed?team.map((member,index)=>({...member,ability:detailed.team[index].ability,moves:detailed.team[index].moves})):team;
   const extraSources=detailed?[detailed.source]:options?.extraSources;
   const rosterLabel=options?.choiceLabel??(options?.maisonRoster||options?.setPageLabels?
    course+' · '+pageSpanLabel(team[0].name,team.at(-1).name):null);
   return {...base,...(rosterLabel?{choiceLabel:rosterLabel,headerLabel:battleLabel}:{}),battle:fixed?battle:'pool:'+id,t:{...opponent,team:lineup,condition,
    ...(extraSources?{extraSources}:{})}};
  });
 });
}
