import {pwtChampions} from './champions-pwt-rosters.js';
import {pwtDownloadRosters} from './download-pwt-rosters.js';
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

function opponent({key,name,portrait,cup,course,source,condition,team,extraSources,battleAliases=[],role='Pokémon Trainer',variableParty=true,rentalParty}){
 return ['pwt-'+key+'-'+cup,editions,name,role,venue,course,50,null,source,condition,true,team,{
  lookup:key,locationKey:'driftveil-city',extraSources,variableParty,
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

const savedDownload='Enter through the Download Tournament attendant with this tournament already saved. Official downloads ended with Nintendo Wi-Fi Connection.';
const doubleRoster='Double Battle. Each side brings four of six Lv. 50 Pokémon.';
const singles='Single Battle with three Lv. 50 Pokémon per side.';
const worldPage='World_Championships_Tournament';
const downloadCups={
 japan:['2012 Japan Representative Challenge','2012_Japan_Representative_Challenge',doubleRoster,'Originally distributed in Japan from June 23, 2012.'],
 gathered:['Gathered! Gym Leader!','Gathered!_Gym_Leader!','Double Battle with four Lv. 50 Pokémon per side.',
  'Originally distributed for Japanese games from July 14, 2012 and Korean games from November 29, 2012.'],
 lance:['Challenge the Champion Lance!','Challenge_the_Champion_Lance!',singles,
  'Originally distributed for Japanese games from July 14, 2012 and Korean games from November 29, 2012.'],
 rotation:['The Legendary Rotation Battle!','The_Legendary_Rotation_Battle!',
  'Rotation Battle with four Lv. 50 Pokémon per side. This is one of the two fixed opponents. The opening opponent varies.',
  'Originally distributed in Japan from August 11, 2012.'],
 legendary:['The Battle Between Legendary Pokémon','The_Battle_Between_Legendary_Pok%C3%A9mon',
  singles+' Restricted Legendary Pokémon are allowed. Soul Dew is banned.',
  'Originally distributed for Japanese games from September 15, 2012 and Korean games from December 20, 2012.'],
 junior:['2012: Junior Division Challenge',worldPage,doubleRoster,'Originally distributed from October 2012, and from January 3, 2013 for Korean games.'],
 senior:['2012: Senior Division Challenge',worldPage,doubleRoster,'Originally distributed from November 2012, and from February 28, 2013 for Korean games.'],
 masters:['2012: Masters Division Challenge',worldPage,doubleRoster,'Originally distributed from November 2012, and from April 4, 2013 for Korean games.'],
 league:['You Challenge the Unova League Too!','You_Challenge_the_Unova_League_Too!',
  singles+' Restricted Pokémon and items, including Soul Dew, are allowed.',
  'Originally distributed for Japanese games from December 3, 2012 through January 31, 2013, and Korean games from February 5, 2013.'],
};
const downloadVariants={
 'junior-original':['2012 Junior Division Challenge (original)',
  'The original Brendan roster was distributed October 21–23, 2012 internationally and October 22–24 in Japan.'],
 'junior-corrected':['2012: Junior Division Challenge (corrected)',
  'The corrected Brendan roster was distributed from October 23, 2012 internationally and October 24 in Japan.'],
 'masters-original':['2012: Masters Division Challenge (original)',
  'Abel’s original roster was distributed November 18–20, 2012 internationally. This version of Metagross used Ice Beam.'],
 'masters-corrected':['2012 Masters Division Challenge (corrected)',
  'Abel’s corrected roster was distributed from November 20, 2012 internationally. This version of Metagross uses Ice Punch.'],
};
const downloadFinalists={gathered:'misty',lance:'lance'};
const downloadRules=wiki+'Pokémon_World_Tournament#Download';
const downloadTables='https://www.serebii.net/black2white2/pwtdownload.shtml';
const downloadCorroboration={
 rotation:'https://www.pokewiki.de/PWT/Densetsu_no_Rotation_Battle!',
 masters:'https://www.pokewiki.de/PWT/Meisterklassen-Herausforderung_2012',
 league:'https://www.pokewiki.de/PWT/Isshu_League_ni_Kimi_mo_Ch%C5%8Dsen!',
};
function downloadOpponent(cup,[key,name,role,portrait,anchor,roster,variant]){
 const [title,sourcePage,format,availability]=downloadCups[cup];
 const [course,release]=downloadVariants[cup+'-'+variant]??[title,availability];
 const round=downloadFinalists[cup]===key?' This opponent is always the finalist.':'';
 const source=wiki+sourcePage+'#'+anchor;
 return opponent({key,name,role,portrait,cup:'download-'+cup+(variant?'-'+variant:''),course,
  source,condition:format+round+' '+release+' '+savedDownload,team:party(roster),
  variableParty:roster.length===6,
  extraSources:[downloadRules,downloadTables,...(downloadCorroboration[cup]?[downloadCorroboration[cup]]:[])],
 });
}
const downloadOpponents=Object.entries(pwtDownloadRosters).flatMap(([cup,rosters])=>rosters.flatMap(roster=>{
 if(cup!=='masters'||roster[0]!=='world-finalist-abel')return [downloadOpponent(cup,roster)];
 const [key,name,role,portrait,anchor,team]=roster;
 // The original distribution had the same roster except for Metagross's Ice Beam.
 const original=team.map(mon=>mon[0]===376?[...mon.slice(0,5),mon[5].replace('Ice Punch','Ice Beam')]:mon);
 return [downloadOpponent(cup,[key,name,role,portrait,anchor,original,'original']),
  downloadOpponent(cup,[...roster,'corrected'])];
}));

export const pwtOpponents=[...pwtLeaderOpponents,...championOpponents,...downloadOpponents];
const replacedArchiveIds=new Set(pwtOpponents.flatMap(row=>row[12].battleAliases??[])
 .filter(alias=>alias.startsWith(archivePrefix)).map(alias=>alias.slice('archive:'.length)));
export const replacedPwtArchive=(game,id)=>editions.includes(game)&&replacedArchiveIds.has(id);

const locationBattle=([,games,name,role,area,course,,,source,condition,,team,options])=>({
 games,name,role,area,source,team,location:options.locationKey,trainerKey:options.lookup,facilityBattle:true,
 menuLabel:name+' · '+course,condition:course+'. '+condition,
});
export const pwtLeaderLocationBattles=pwtLeaderOpponents.filter(row=>row[11].length).map(locationBattle);
export const pwtLocationBattles=[...pwtLeaderLocationBattles,...championOpponents.map(locationBattle),...downloadOpponents.map(locationBattle)];
