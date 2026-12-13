import {hoennPwtLeaders} from './hoenn-pwt-rosters.js';
import {johtoPwtLeaders} from './johto-pwt-rosters.js';
import {kantoPwtLeaders} from './kanto-pwt-rosters.js';
import {sinnohPwtLeaders} from './sinnoh-pwt-rosters.js';

const editions=['black-2','white-2'];
const venue='Pokémon World Tournament, Driftveil City';
const regionalWins='Win the Unova, Kanto, Johto, Hoenn, and Sinnoh Leaders Tournaments.';
const bringOwn='The opponent uses 3 Pokémon in Singles, 4 in Doubles or Rotation, and 6 in Triples, all at Lv. 50.';
const rentalPool='https://www.serebii.net/black2white2/pwt/rentalmaster.shtml';
const germanRules='https://www.pokewiki.de/Pok%C3%A9mon_World_Tournament';
const frenchRules='https://www.pokepedia.fr/Pok%C3%A9mon_World_Tournament#Tournoi_Expert_par_type';
const japaneseRules='https://wiki.xn--rckteqa2e.com/wiki/PWT';
const wiki='https://bulbapedia.bulbagarden.net/wiki/';

function party(team){
 return team.map(([id,name,types,abilities,heldItem,moves])=>{
  const possibleAbilities=abilities.split('|');
  return {id,name,types,level:50,heldItem,moves:moves.split('|').map(name=>({name})),
   ...(possibleAbilities.length===1?{ability:possibleAbilities[0]}:{possibleAbilities})};
 });
}

const rosterGroups=[['Kanto',kantoPwtLeaders],['Johto',johtoPwtLeaders],['Hoenn',hoennPwtLeaders],['Sinnoh',sinnohPwtLeaders]];
function leaderOpponents(region,[key,name,type,archiveId,portrait,[regional,world],profilePage=name.replaceAll(' ','_'),sectionSuffix='']){
 const regionalCup=region.toLowerCase();
 const regionalPage=region+'_Leaders_Tournament';
 const profile=wiki+profilePage;
 const worldSource=profile+'#Type_Expert/World_Leaders_Tournament'+sectionSuffix;
 const archivedBattle='archive:black2_white2_pwt:'+archiveId;
 const worldParty=party(world);
 const cups=[
  [regionalCup,region+' Leaders Tournament','Win the Unova Leaders Tournament.',
   party(regional),profile+'#'+regionalPage+sectionSuffix,
   ['https://www.serebii.net/black2white2/pwt/'+regionalCup+'.shtml',wiki+regionalPage,germanRules+'#'+region+'-Arenaleiterturnier']],
  ['world','World Leaders Tournament',regionalWins,
   worldParty,worldSource,
   ['https://www.serebii.net/black2white2/pwt/worldleaders.shtml',wiki+'World_Leaders_Tournament',germanRules+'#Überregionales_Arenaleiterturnier']],
  ['type','Type Expert Tournament ('+type+')',regionalWins+' Enter the '+type+' tournament with Pokémon of that type.',
   worldParty,worldSource,
   [wiki+'Type_Expert_Tournament',frenchRules,japaneseRules,germanRules+'#Expertentypturniere']],
  ['rental','Rental Master Tournament','Win the Driftveil and Rental Tournaments and all five regional Leaders Tournaments.',
   [],wiki+'Rental_Master_Tournament',[wiki+'Pokémon_World_Tournament#Rental_Master',germanRules+'#Meisterverleihturnier',japaneseRules,rentalPool]],
 ];
 return cups.map(([cup,title,unlock,team,source,extraSources])=>{
  const rental=cup==='rental';
  const format=rental?'The opponent draws from the [shared Lv. 50 rental pool](<'+rentalPool+'>). They use 3 Pokémon in Singles, 4 in Doubles or Rotation, and 6 in Triples.':
   'Leads with '+team[0].name+'. '+bringOwn;
  const battleAliases=cup==='world'?[archivedBattle]:[];
  // The two guide entries previously combined World Leaders and Type Expert.
  if(key==='giovanni'&&cup===regionalCup)battleAliases.push('driftveil-city:1:pok-mon-world-tournament');
  if(key==='giovanni'&&cup==='world')battleAliases.push('driftveil-city:2:pok-mon-world-tournament');
  return ['pwt-'+key+'-'+cup,editions,name,'Pokémon Trainer',venue,title,50,null,source,unlock+' '+format,true,team,{
   lookup:key,locationKey:'driftveil-city',extraSources,variableParty:true,
   portrait:'https://archives.bulbagarden.net/media/upload/'+portrait,
   ...(battleAliases.length?{battleAliases}:{}),
   ...(rental?{rentalParty:true}:{}),
  }];
 });
}

export const pwtLeaderOpponents=rosterGroups.flatMap(([region,leaders])=>leaders.flatMap(leader=>leaderOpponents(region,leader)));
const replacedArchiveIds=new Set(rosterGroups.flatMap(([,leaders])=>leaders.map(row=>'black2_white2_pwt:'+row[3])));
export const replacedPwtLeaderArchive=(game,id)=>editions.includes(game)&&replacedArchiveIds.has(id);

export const pwtLeaderLocationBattles=pwtLeaderOpponents.filter(row=>row[11].length)
 .map(([,games,name,role,area,course,,,source,condition,,team,options])=>({
  games,name,role,area,source,team,location:options.locationKey,facilityBattle:true,
  menuLabel:name+' · '+course,condition:course+'. '+condition,
 }));
