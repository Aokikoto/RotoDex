import {pwtChampions} from './champions-pwt-rosters.js';
import {hoennPwtLeaders} from './hoenn-pwt-rosters.js';
import {johtoPwtLeaders} from './johto-pwt-rosters.js';
import {kantoPwtLeaders} from './kanto-pwt-rosters.js';
import {sinnohPwtLeaders} from './sinnoh-pwt-rosters.js';
import {unovaPwtLeaders} from './unova-pwt-rosters.js';

const editions=['black-2','white-2'];
const venue='Pokémon World Tournament, Driftveil City';
const regionalWins='Win the Unova, Kanto, Johto, Hoenn, and Sinnoh Leaders Tournaments.';
const bringOwn='The opponent uses 3 Pokémon in Singles, 4 in Doubles or Rotation, and 6 in Triples, all at Lv. 50.';
const rentalPool='https://www.serebii.net/black2white2/pwt/rentalmaster.shtml';
const germanRules='https://www.pokewiki.de/Pok%C3%A9mon_World_Tournament';
const frenchRules='https://www.pokepedia.fr/Pok%C3%A9mon_World_Tournament#Tournoi_Expert_par_type';
const japaneseRules='https://wiki.xn--rckteqa2e.com/wiki/PWT';
const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const archivePrefix='archive:black2_white2_pwt:';
const mixMasterLeaders=new Set(['cheren','roxie','burgh','elesa','clay','skyla','drayden','marlon']);
const guideBattleOrders={giovanni:{kanto:1,world:2},cheren:{unova:9,world:10}};

function party(team){
 return team.map(([id,name,types,abilities,heldItem,moves,disputedMoves])=>{
  const possibleAbilities=abilities.split('|');
  return {id,name,types,level:50,heldItem,moves:moves.split('|').map(name=>({name})),
   ...(disputedMoves?{disputedMoves:disputedMoves.split('|')}:{}),
   ...(possibleAbilities.length===1?{ability:possibleAbilities[0]}:{possibleAbilities})};
 });
}

function opponent({key,name,portrait,cup,course,source,condition,team,extraSources,battleAliases,rentalParty}){
 return ['pwt-'+key+'-'+cup,editions,name,'Pokémon Trainer',venue,course,50,null,source,condition,true,team,{
  lookup:key,locationKey:'driftveil-city',extraSources,variableParty:true,
  portrait:'https://archives.bulbagarden.net/media/upload/'+portrait,
  ...(battleAliases.length?{battleAliases}:{}),
  ...(rentalParty?{rentalParty:true}:{}),
 }];
}

const rosterGroups=[['Kanto',kantoPwtLeaders],['Johto',johtoPwtLeaders],['Hoenn',hoennPwtLeaders],['Sinnoh',sinnohPwtLeaders],['Unova',unovaPwtLeaders]];
function leaderOpponents(region,[key,name,type,archiveId,portrait,[regional,world],profilePage=name.replaceAll(' ','_'),sectionSuffix='']){
 const unova=region==='Unova';
 const regionalCup=region.toLowerCase();
 const regionalPage=region+'_Leaders_Tournament';
 const profile=wiki+profilePage;
 const worldHeading=unova?'Type_Expert/World_Leaders/Mix_Master_Tournament':'Type_Expert/World_Leaders_Tournament';
 const worldSource=profile+'#'+worldHeading+sectionSuffix;
 const regionalUnlock=unova?'Defeat the Elite Four and Champion, then speak to the right-hand attendant.':'Win the Unova Leaders Tournament.';
 const regionalRules=germanRules+'#'+(unova?'Einall':region)+'-Arenaleiterturnier';
 const archivedBattle=archivePrefix+archiveId;
 const worldParty=party(world);
 const cups=[
  [regionalCup,region+' Leaders Tournament',regionalUnlock,
   party(regional),profile+'#'+regionalPage+sectionSuffix,
   ['https://www.serebii.net/black2white2/pwt/'+regionalCup+'.shtml',wiki+regionalPage,regionalRules]],
  ['world','World Leaders Tournament',regionalWins,
   worldParty,worldSource,
   ['https://www.serebii.net/black2white2/pwt/worldleaders.shtml',wiki+'World_Leaders_Tournament',germanRules+'#Überregionales_Arenaleiterturnier']],
  ['type','Type Expert Tournament ('+type+')',regionalWins+' Enter the '+type+' tournament with Pokémon of that type.',
   worldParty,worldSource,
   [wiki+'Type_Expert_Tournament',frenchRules,japaneseRules,germanRules+'#Expertentypturniere']],
 ];
 if(unova&&mixMasterLeaders.has(key))cups.push(
  ['mix-master','Mix Master Tournament','Win the Mix Tournament and all five regional Leaders Tournaments.',
   worldParty,worldSource,['https://www.serebii.net/black2white2/pwt/mixmaster.shtml',wiki+'Mix_Master_Tournament',wiki+'Pokémon_World_Tournament#Mix_Master']],
 );
 cups.push(['rental','Rental Master Tournament','Win the Driftveil and Rental Tournaments and all five regional Leaders Tournaments.',
  [],wiki+'Rental_Master_Tournament',[wiki+'Pokémon_World_Tournament#Rental_Master',germanRules+'#Meisterverleihturnier',japaneseRules,rentalPool]]);
 return cups.map(([cup,title,unlock,team,source,extraSources])=>{
  const rental=cup==='rental';
  let format;
  if(rental)format='The opponent draws from the [shared Lv. 50 rental pool](<'+rentalPool+'>). They use 3 Pokémon in Singles, 4 in Doubles or Rotation, and 6 in Triples.';
  else if(cup==='mix-master')format='Roster before the swap. Both sides swap Pokémon before each battle. The original teams are restored after the match. '+bringOwn;
  else format='Leads with '+team[0].name+'. '+bringOwn;
  const disputed=team.find(mon=>mon.disputedMoves?.length);
  if(disputed){
   format+=' Published guides disagree on whether '+disputed.name+'’s fourth move is '+disputed.disputedMoves.join(' or ')+'.';
   extraSources.push('https://www.pokepedia.fr/Alo%C3%A9','https://wiki.pokemonwiki.com/wiki/アロエ');
  }
  const battleAliases=cup==='world'?[archivedBattle]:[];
  const guideOrder=guideBattleOrders[key]?.[cup];
  if(guideOrder)battleAliases.push('driftveil-city:'+guideOrder+':pok-mon-world-tournament');
  return opponent({key,name,portrait,cup,course:title,source,condition:unlock+' '+format,team,extraSources,battleAliases,rentalParty:rental});
 });
}

export const pwtLeaderOpponents=rosterGroups.flatMap(([region,leaders])=>leaders.flatMap(leader=>leaderOpponents(region,leader)));
const championOpenings={
 Red:{note:'Red’s opening Pokémon varies.',sources:['https://wiki.pokemonwiki.com/wiki/レッド#ブラック2・ホワイト2']},
 Blue:{note:'Japanese Pokémon Wiki identifies Aerodactyl as Blue’s lead. Poképédia describes a randomized order.',
  sources:['https://wiki.pokemonwiki.com/wiki/グリーン#ブラック2・ホワイト2','https://www.pokepedia.fr/Blue']},
};
const championsSource=wiki+'Champions_Tournament';
const championsUnlock='Win the World Leaders Tournament ten times, then speak to the right-hand attendant.';
const championOpponents=pwtChampions.map(([name,archiveId,portrait,roster])=>{
 const team=party(roster);
 const opening=championOpenings[name];
 const note=opening?.note??'Leads with '+team[0].name+'.';
 return opponent({key:name.toLowerCase(),name,portrait,cup:'champions',course:'Champions Tournament',
  source:championsSource+'#'+name,condition:championsUnlock+' '+note+' '+bringOwn,team,
  extraSources:['https://www.serebii.net/black2white2/pwt/champion.shtml',germanRules+'#Champturnier',...(opening?.sources??[])],
  battleAliases:[archivePrefix+archiveId],
 });
});

export const pwtOpponents=[...pwtLeaderOpponents,...championOpponents];
const replacedArchiveIds=new Set(pwtOpponents.flatMap(row=>row[12].battleAliases??[])
 .filter(alias=>alias.startsWith(archivePrefix)).map(alias=>alias.slice('archive:'.length)));
export const replacedPwtArchive=(game,id)=>editions.includes(game)&&replacedArchiveIds.has(id);

const locationBattle=([,games,name,role,area,course,,,source,condition,,team,options])=>({
 games,name,role,area,source,team,location:options.locationKey,facilityBattle:true,
 menuLabel:name+' · '+course,condition:course+'. '+condition,
});
export const pwtLeaderLocationBattles=pwtLeaderOpponents.filter(row=>row[11].length).map(locationBattle);
export const pwtLocationBattles=[...pwtLeaderLocationBattles,...championOpponents.map(locationBattle)];
