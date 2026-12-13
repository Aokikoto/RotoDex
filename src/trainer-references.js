import {getTrainerEncounters,trainerPartyData,trainerSources} from './trainer-reference-data.js';
import {titledTrainer,trainerClassKey,trainerLookupKey} from './trainer-roles.js';
import {unovaTrainerInventory} from './unova-trainer-inventory.js';
import {partySignature} from './trainer-source-reconcile.js';
import {trainerBattleKind} from './trainer-battle-labels.js';
import {frlgBlueReferenceBattle,isFrlg} from './frlg-blue-battles.js';
import {restoreTrainerMoves} from './trainer-team-moves.js';
import {reviewedTrainerParties} from './reviewed-trainer-parties.js';
import {kantoTrainerVenue,retiredKantoReference} from '../public/kanto-trainer-review.js';
import {retiredSeviiReference} from '../public/sevii-trainer-review.js';
import {retiredJohtoReference} from '../public/johto-trainer-review.js';
import {johtoGymTrainerKey} from '../public/sourced-johto-gyms.js';
import {hoennReferenceEdition,hoennTrainerReview,retiredHoennReference,supersededHoennReference} from '../public/hoenn-trainer-review.js';
import {isHoennGruntAlias} from '../public/sourced-hoenn-grunts.js';
import {retiredHoennFrontierReference} from '../public/hoenn-frontier-brains.js';
import {hoennNamedTrainerKey} from './hoenn-trainer-identities.js';
import {retiredSinnohReference,sinnohTrainerIdentity,sinnohTrainerReview} from '../public/sinnoh-trainer-review.js';
import {sinnohVictoryRoadTrainerKey} from '../public/sourced-sinnoh-victory-road.js';
import {sinnohGymTrainerKey} from '../public/sourced-sinnoh-gyms.js';
import {retiredUnovaReference} from '../public/unova-trainer-review.js';
import {kalosReferenceLookup,retiredKalosReference} from '../public/kalos-trainer-review.js';
import {retiredKalosMaisonReference} from '../public/battle-maison-challenges.js';
import {retiredAlolaReference} from '../public/alola-trainer-review.js';
import {buffetBattleReferences} from '../public/alola-battle-buffet.js';
import {retiredGalarReference} from '../public/galar-trainer-review.js';
import {retiredHisuiBanditReference} from '../public/hisui-bandit-battles.js';
import {paldeaBattleAliases,paldeaTrainerReview,paldeanTaurosBreed,retiredPaldeaReference} from '../public/paldea-trainer-review.js';
import {retiredTerariumReference,terariumReferenceTrial,terariumStudent,terariumTrainerLookup} from '../public/terarium-trainer-profiles.js';
import {lumioseSideMission,lumioseSideMissionSource,retiredLumioseSideMission} from '../public/lumiose-side-mission-review.js';
import {kantoMasterTrainerBattles} from '../public/kanto-master-trainer-battles.js';

const key=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/[.’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const lookupKey=value=>trainerClassKey(key(value));
// Mahogany Gym's Skier and Rustboro's Gym Leader are different trainers.
const referenceLookupKey=(name,role)=>lookupKey(name==='Roxanne'&&role==='Skier'?titledTrainer(name,role):name);
const readParty=index=>JSON.parse(trainerPartyData[index]);
const readMembers=index=>readParty(index).map(([name,id,level,ability,heldItem,types,moves])=>({
 name,id,level,ability,heldItem,types,moves:moves.map(name=>({name})),
}));
// Each species has one Master Trainer. The curated catalog preserves their in-game titles.
const kantoMasters=new Map(kantoMasterTrainerBattles.map(record=>[key(record.team[0].name),record]));
function matchesCuratedMaster(party,editions){
 if(!editions.every(game=>game==='lets-go-pikachu'||game==='lets-go-eevee'))return false;
 const members=readParty(party);
 if(members.length!==1)return false;
 const [[species,,level,,,,moves]]=members;
 const battle=kantoMasters.get(key(species));
 const member=battle?.team[0];
 const moveSet=names=>names.map(key).sort().join('|');
 return member!=null&&member.level===level&&moveSet(moves)===moveSet(member.moves.map(move=>move.name));
}
const hoennRivalNames={'Pokemon Trainer Brendan':'Brendan','Pokemon Trainer May':'May','Pokemon Trainer Wally':'Wally'};
const editionKey=(name,area,kind,party)=>[key(name),key(area),key(kind),partySignature(party)].join('|');
const bdsp = new Set(['brilliant-diamond','shining-pearl']);
// The League upgrades all five parties at the same milestones in both editions.
// https://www.serebii.net/brilliantdiamondshiningpearl/elitefour.shtml
const bdspLeagueOrder=new Map([
 ['19ba51a9aafa2f8a','a27180f3c578e266','50cf16ffd9477d2e'], // Aaron
 ['f70a25e8e2a20dfc','3fe8f0faba655ead','4cd2b0bf48efba19'], // Bertha
 ['a1be598c903de226','3bae7d565bdd1c8a','1a96b0fe234d5506'], // Flint
 ['012cb9d90383cc85','b4d39226f318b566','995a23627d214070'], // Lucian
 ['da781650b3553dfc','4fb299509c69a6de','fd1d5f00d7780d4e'], // Cynthia
].flatMap(ids=>ids.map((id,stage)=>[id,stage+1])));
const bdspLeagueLabels=[
 null,
 ['First Rematch','After entering the Hall of Fame'],
 ['Second Rematch','After winning the first rematch and catching Heatran at Stark Mountain'],
];
// The warehouse is a FireRed/LeafGreen location. Both of its published
// parties are in the curated catalog, including their in-game trainer class.
const warehouseAdminIds=new Set(['83a4918e71be6a29','a71c9df95e575c06','fb60fe507d7ef124','3b3792b241420423']);
const hisuiIngoStages={
 '140407c816ac2a7e':[1,'First Battle'],
 '4b8abcda3c342ae7':[2,'Training Grounds Battle (Regular Team)'],
 '299c3dc1e72c2298':[3,'Training Grounds Battle (Tougher Team)','After Mission 27, “The Deified Pokémon”.'],
 'a3585a8e7685ee25':[4,'Training Grounds Battle (Alpha Team)','After defeating Ingo’s tougher team. All three opponents are alphas.'],
};
const lumioseMissionBattles={
 b0d7d2ad1a50058e:['Vernal Avenue','53be9c3a8041d933'],
 '09f36bc32229bc03':['Vernal Avenue','4703250a58626b23'],
 '098b845444f8ca0b':['Vernal Avenue','7c0f1f4c38491393'],
 d0bf72349f59e03a:['Vert District','67a61203483f1a6d','Malicious Armor'],
 '4c1eff18c5403a80':['Vert District','60aff1682365e16e','Auspicious Armor'],
 '48a47b6ab2403c41':['Wild Zone 6','0050e6c2d4bfe227','Frenzy Plant'],
 '4bfa0991e9d584b2':['Wild Zone 6','0da25645c9fe1953','Blast Burn'],
 f9232e1a5b5e64e2:['Wild Zone 6','a4bbff84f6c19b38','Hydro Cannon'],
};
const duplicateLumioseMissions=new Set(Object.values(lumioseMissionBattles).map(([,id])=>id));
const redundantRegionalReferences=[retiredJohtoReference,retiredHoennReference,retiredHoennFrontierReference,retiredSinnohReference,
 retiredUnovaReference,retiredKalosReference,retiredKalosMaisonReference,retiredAlolaReference,retiredGalarReference,
 retiredHisuiBanditReference,retiredPaldeaReference,retiredTerariumReference];

let referenceIndex;
function trainerReferenceIndex(){
 if(referenceIndex)return referenceIndex;
 const choicesByEdition=new Map();
 const rowsByEdition=new Map();
 const comparisonRows=new Map();
 const editionByTrainer=new Map();
 for(const record of unovaTrainerInventory.filter(record=>record.exclusive)){
  const matching=editionKey(record.trainer,record.locationKey,record.format?record.kind:'Battle',record.party);
  if(!editionByTrainer.has(matching))editionByTrainer.set(matching,new Set());
  editionByTrainer.get(matching).add(record.game);
 }
 for(const entry of getTrainerEncounters()){
  if(warehouseAdminIds.has(entry[0]))continue;
  const [,editions,rawName,rawRole,area,kind,,,,party]=entry;
  if((rawName==='Dawn'||rawName==='Lucas')&&rawRole==='Pokémon Trainer'&&
     ['Jubilife City','Veilstone City','Sandgem Town'].includes(area))continue; // Allies or superseded weekend teams.
  if(kind==='Master Trainer Battle'&&matchesCuratedMaster(party,editions))continue;
  const exact=area.startsWith('Unova Route ')?editionByTrainer.get(editionKey(titledTrainer(rawName,rawRole),area,kind,
   readParty(party).map(([name,,level])=>[name,level]))):null;
  const correctedHoennEdition=hoennReferenceEdition(entry[0]);
  for(const edition of correctedHoennEdition?[correctedHoennEdition]:editions){
   if(duplicateLumioseMissions.has(entry[0]))continue;
   if(retiredLumioseSideMission(edition,entry[0])||buffetBattleReferences.has(entry[0])){
    if(!comparisonRows.has(edition))comparisonRows.set(edition,[]);
    comparisonRows.get(edition).push(entry);
    continue;
   }
   if((edition==='legends-za'||edition==='mega-dimension')&&/^Taunie\s*\/\s*Urbain(?: of Team MZ)?$/.test(rawName))continue;
   const reviewed=reviewedTrainerParties.get(entry[0])?.games.includes(edition);
   if(retiredSeviiReference(edition,entry[0],trainerSources[entry[10]]))continue;
   if(retiredKantoReference(edition,entry[0])||(!reviewed&&redundantRegionalReferences.some(excludes=>excludes(edition,entry[0]))))continue;
   if(exact&&!exact.has(edition))continue;
   // The unnumbered Pokéarth URL repeats the HGSS event on a Let's Go route.
   if(entry[0]==='8e0382b90e5f5816')continue;
   // Bulbapedia documents the Lv. 75 Survival Area variant as unused.
   if(edition==='platinum'&&rawName==='Barry'&&area==='Survival Area'&&Math.max(...readParty(party).map(mon=>mon[2]))===75)continue;
   const hoenn=(edition==='ruby'||edition==='sapphire')&&Object.hasOwn(hoennRivalNames,rawName);
   // Pokéarth repeats May's Route 119 team in its Route 110 table.
   if(hoenn&&entry[0]==='693ef6cd514120e7')continue;
   const kantoRival=['red','blue','yellow','red-japan','green-japan','blue-japan'].includes(edition)&&
    (rawName==='Rival Gary'||rawName==='Gary'&&rawRole==='Champion');
   const kalosChampion=(edition==='x'||edition==='y')&&rawName==='Dianthe'&&rawRole==='Champion';
   const alias=(isFrlg(edition)&&rawName==='Rival Blue')||kantoRival?'Blue':hoenn?hoennRivalNames[rawName]:
    kalosChampion?'Diantha':bdsp.has(edition)&&rawName==='Lucaian'?'Lucian':null;
   const student=terariumStudent(edition,entry[0]);
   const row=alias||student?[entry[0],editions,alias??rawName,student?'Student':rawRole||'Rival',...entry.slice(4)]:entry;
   const hoennPlace=hoennTrainerReview(edition,'reference:'+entry[0]);
   const [, ,name,role]=row;
   if(isHoennGruntAlias(edition,key(titledTrainer(name,role)))||supersededHoennReference(edition,entry[0])){
    if(!comparisonRows.has(edition))comparisonRows.set(edition,[]);
    comparisonRows.get(edition).push(row);
    continue;
   }
   if(!rowsByEdition.has(edition))rowsByEdition.set(edition,[]);
   rowsByEdition.get(edition).push(row);
   if(!choicesByEdition.has(edition))choicesByEdition.set(edition,new Map());
   const names=choicesByEdition.get(edition);
   const terariumLookup=terariumTrainerLookup(edition,entry[0]);
   const publishedIdentity=terariumLookup??paldeaTrainerReview(edition,entry[0])?.lookup??kantoTrainerVenue(edition,'reference:'+entry[0])?.lookup??sinnohTrainerIdentity(edition,'reference:'+entry[0])??hoennPlace?.lookup??
    johtoGymTrainerKey(edition,titledTrainer(name,role),area)??johtoGymTrainerKey(edition,name,area)??
    sinnohVictoryRoadTrainerKey(edition,area,titledTrainer(name,role))??sinnohGymTrainerKey(edition,area,titledTrainer(name,role))??
    hoennNamedTrainerKey(edition,hoennPlace?.area??area,hoennPlace?.alias??titledTrainer(name,role));
   const aliases=new Set(publishedIdentity?[publishedIdentity]:[referenceLookupKey(name,role),lookupKey(titledTrainer(name,role))]);
   const kalosLookup=kalosReferenceLookup(edition,entry[0]);
   if(kalosLookup)aliases.add(kalosLookup);
   if(student)aliases.add(lookupKey(titledTrainer(rawName,rawRole)));
   if(name==='GAME FREAK Morimoto')aliases.add('morimoto');
   const hoennAlias=hoennPlace?.alias;
   const wrongHoennFaction=hoennAlias&&name.replace(/s$/,'')!==hoennAlias;
   if(wrongHoennFaction&&!publishedIdentity)aliases.clear();
   if(hoennAlias&&!publishedIdentity)aliases.add(lookupKey(hoennAlias));
   if(['diamond','pearl','platinum'].includes(edition)&&name==='Galactic Grunt')aliases.add('team-galactic-grunt');
   if(!terariumLookup&&/(?:^|-)\b(?:scarlet|violet)$/.test(edition)){
    aliases.add(trainerLookupKey(name));
    aliases.add(trainerLookupKey(titledTrainer(name,role)));
   }
   if(role==='Galaxy Team’s'){
    aliases.add(key('s '+name));
    aliases.add(key('Galaxy Team s '+name));
   }
   if(role==='Pokémon Wielder'&&name==='Volo')aliases.add(key('PokÃ©mon Wielder Volo'));
   if(role==='BB League Elite Four'){
    aliases.add(key('BB Elite Four '+name));
    aliases.add(key(name+' of the BB League Elite Four'));
   }
   if(name==='Taunie / Urbain'){aliases.add('taunie');aliases.add('urbain');}
   if(kind==='Battle Tower Doubles')for(const partner of name.split(' & '))aliases.add(key(partner));
   for(const alias of aliases){
    if(!names.has(alias))names.set(alias,[]);
    names.get(alias).push(row);
   }
  }
 }
 referenceIndex={choicesByEdition,rowsByEdition,comparisonRows};
 return referenceIndex;
}

export function referenceTrainerNames(game){
 return [...new Set((trainerReferenceIndex().rowsByEdition.get(game)??[]).map(([id,,name,role,area])=>{
  const hoenn=hoennTrainerReview(game,'reference:'+id);
  return terariumTrainerLookup(game,id)??paldeaTrainerReview(game,id)?.lookup??kalosReferenceLookup(game,id)??kantoTrainerVenue(game,'reference:'+id)?.lookup??sinnohTrainerIdentity(game,'reference:'+id)??hoenn?.lookup??
   johtoGymTrainerKey(game,titledTrainer(name,role),area)??johtoGymTrainerKey(game,name,area)??
   sinnohVictoryRoadTrainerKey(game,area,titledTrainer(name,role))??sinnohGymTrainerKey(game,area,titledTrainer(name,role))??
   hoennNamedTrainerKey(game,hoenn?.area??area,hoenn?.alias??titledTrainer(name,role))??referenceLookupKey(hoenn?.alias??name,role);
 }))];
}

export function referenceTrainerTitle(name,game){
 const records=trainerReferenceIndex().choicesByEdition.get(game)?.get(lookupKey(name));
 if(!records?.length)return null;
 const [, ,display,role]=records[0];
 const roles=new Set(records.map(row=>row[3]).filter(Boolean));
 return roles.size>1?display:titledTrainer(display,role);
}

function trainerRecord(row,game){
 const [id,,name,role,rawArea,rawKind,condition,starter,reward,party,source]=row;
 const reviewed=reviewedTrainerParties.get(id);
 const correction=reviewed?.games.includes(game)?reviewed:null;
 const kanto=kantoTrainerVenue(game,'reference:'+id);
 const sinnoh=sinnohTrainerReview(game,'reference:'+id);
 const hoenn=hoennTrainerReview(game,'reference:'+id);
 const paldea=paldeaTrainerReview(game,id)??terariumReferenceTrial(game,id);
 const roster=correction?correction.party.map(([name,level])=>({name,level,moves:[]})):readMembers(party);
 const team=sinnoh?.partyOrder?.map(index=>roster[index])??roster;
 if(kanto?.partyNames)for(const [index,name] of Object.entries(kanto.partyNames))team[index].name=name;
 if(game==='scarlet'||game==='violet')for(const mon of team){
  if(paldeanTaurosBreed[mon.id])mon.name=paldeanTaurosBreed[mon.id];
 }
 if(paldea?.leadForm)Object.assign(team[0],paldea.leadForm);
 if(sinnoh?.partner){
  const [partner,partnerKey]=sinnoh.partner;
  const other=getTrainerEncounters().find(row=>row[0]===partnerKey.slice('reference:'.length));
  if(other){
   for(const mon of team)mon.trainer=titledTrainer(name,role);
   team.push(...readMembers(other[9]).map(mon=>({...mon,trainer:partner})));
  }
 }
 const battleMaster=id==='33979ee73c6b3b81';
 const sourceUrl=battleMaster?"https://bulbapedia.bulbagarden.net/wiki/Red_(game)#Pokémon:_Let's_Go,_Pikachu!_and_Let's_Go,_Eevee!":
  correction?.source??trainerSources[source];
 const stage=isFrlg(game)&&name==='Blue'?frlgBlueReferenceBattle(sourceUrl,team):null;
 const leagueStage=bdsp.has(game)?bdspLeagueOrder.get(id):undefined;
 const towerTeam=bdsp.has(game)&&name==='Cynthia'&&rawKind==='Battle Tower Singles'?condition.match(/^Possible team (\d+)$/)?.[1]:null;
 const league=leagueStage===1?[role==='Champion'?'Champion Battle':'First Battle','']:
  leagueStage?bdspLeagueLabels[leagueStage-1]:null;
 const ingo=hisuiIngoStages[id];
 const solitude=game==='legends-arceus'&&rawKind==='Path of Solitude';
 const mission=lumioseMissionBattles[id];
 const sideMission=lumioseSideMission(game,id);
 const kantoKind=kanto?.kind;
 const area=battleMaster?'Indigo Plateau, outside the Pokémon League':mission?.[0]??sideMission?.area??stage?.area??kanto?.area??sinnoh?.area??hoenn?.area??paldea?.area??rawArea;
 const kind=battleMaster?'Battle Master Battle':league?.[0]??ingo?.[1]??stage?.kind??kantoKind??sinnoh?.kind??hoenn?.kind??paldea?.kind??rawKind;
 const note=battleMaster?'Defeat at least six Master Trainers after becoming Champion and bring six Pokémon. Bag items are disabled. Red Mega Evolves Venusaur. Winning earns the Battle Master title. Red returns after you defeat the Elite Four again.':
  league?.[1]??ingo?.[2]??stage?.note??[...new Set([condition,kanto?.condition,sinnoh?.condition,hoenn?.condition,paldea?.condition].filter(Boolean))].join(' • ');
 const nighttime=game==='legends-za'&&/^(?:(?:Infinite )?Z-A Royale|Rank [A-Z]) Battle$/.test(rawKind);
 const availability=nighttime?'Available in the nighttime battle zones.':'';
 const battleLabel=(towerTeam?'Rank 9 Singles':league?kind:trainerBattleKind(kind,note))+' — '+area;
 const gruntRoster=nighttime&&name==='Rust Syndicate Grunt'&&note.startsWith('Streak ');
 const choiceLabel=sideMission?battleLabel+(sideMission.label?' · '+sideMission.label:''):
  towerTeam?battleLabel+' · Team '+towerTeam:league||ingo||kantoKind||paldea?.kind||battleMaster?battleLabel:
  gruntRoster?note+' — '+team.map(mon=>mon.name).join(' / '):
  mission?.[2]?battleLabel+' · '+mission[2]:note?battleLabel+' · '+note:battleLabel;
 const hoennName=hoenn?.alias&&name.replace(/s$/,'')!==hoenn.alias?hoenn.alias:null;
 const battleAliases=sideMission?[sideMission.battleAlias]:mission?['reference:'+mission[1]]:paldeaBattleAliases(game,id);
 return {key:battleMaster?'indigo-plateau':sideMission?.key??stage?.key??kanto?.key??sinnoh?.key??hoenn?.key??paldea?.key??key(area.split(' — ')[0]),v:{key:game,name:game},
  t:{name:hoennName??name,role:stage?.role??(hoennName?null:role),team,condition:[note,sideMission?.condition,mission?.[2],availability].filter(Boolean).join(' • '),starter,reward:kanto?.reward??hoenn?.reward??paldea?.reward??reward,source:sourceUrl,encounterLocation:area,
   ...(battleMaster?{extraSources:[trainerSources[source],'https://bulbapedia.bulbagarden.net/wiki/Master_Trainer']}:
    ingo?{extraSources:['https://bulbapedia.bulbagarden.net/wiki/Ingo#Pokémon_Legends:_Arceus_2']}:
    solitude?{extraSources:['https://bulbapedia.bulbagarden.net/wiki/Path_of_Solitude']}:
    sideMission?{extraSources:[lumioseSideMissionSource],alternateLocations:sideMission.alternateLocations}:
    kanto?{extraSources:kanto.sources}:sinnoh?{extraSources:sinnoh.sources}:hoenn?{extraSources:hoenn.sources}:
    paldea?{extraSources:[paldea.source],alternateLocations:paldea.alternateLocations}:{})},
  battle:'reference:'+id,battleLabel,choiceLabel,verified:true,...(correction?{reviewedParty:true}:{}),
  ...(battleAliases.length?{battleAliases}:{}),
  ...(leagueStage||towerTeam?{battleOrder:leagueStage??Number(towerTeam)+3}:
   ingo||solitude?{battleOrder:ingo?.[0]??5}:(sinnoh?.order??hoenn?.order)?{battleOrder:sinnoh?.order??hoenn.order}:{})};
}

export const referenceTrainerBattles=(name,game)=>
 (trainerReferenceIndex().choicesByEdition.get(game)?.get(lookupKey(name))??[]).map(row=>trainerRecord(row,game))
  .sort((a,b)=>(a.battleOrder??0)-(b.battleOrder??0));
export const referenceTrainerCount=game=>trainerReferenceIndex().rowsByEdition.get(game)?.length??0;
export const trainerComparisonBattles=game=>(trainerReferenceIndex().comparisonRows.get(game)??[]).map(row=>trainerRecord(row,game));

const teamKey=team=>team.map(mon=>key(mon.name)).sort().join('|');
function compatibleLevels(existing,reference){
 const bySpecies=(a,b)=>key(a.name).localeCompare(key(b.name))||(a.level??101)-(b.level??101);
 const before=existing.slice().sort(bySpecies), after=reference.slice().sort(bySpecies);
 return after.every(({level},index)=>level===null||level===before[index].level);
}
const areaKey=value=>key(value).replace(/^(kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|hisui|paldea)-/,'');
const battleArea=record=>record.t.encounterLocation??record.battleLabel.split(' — ').slice(1).join(' — ');
function compatiblePlace(record,reference){
 const old=areaKey(battleArea(record)),current=areaKey(battleArea(reference));
 if(record.referenceArea&&reference.t.role==='Gym Leader'&&current===areaKey(record.referenceArea))return true;
 if(old==='jubilife-tv-lobby'&&current==='jubilife-city')return true;
 // A broad Pokéarth location can match a specific room in a curated guide or Kanto script.
 if((!record.t.archive||/^archive:(?:red_blue|yellow):/.test(record.battle))&&areaKey(record.key)===areaKey(reference.key)&&current===areaKey(reference.key))return true;
 return old===current||current.startsWith(old+'-')||old.startsWith(current+'-');
}

export function reconcileTrainerReferences(existing,references){
 if(!references.length)return existing;
 const available=new Map();
 for(const reference of references){
  const party=teamKey(reference.t.team);
  if(!available.has(party))available.set(party,[]);
  available.get(party).push(reference);
 }
 const used=new Set();
 const records=existing.map(record=>{
  // Facility pools and Challenge Mode teams have independently defined availability.
  if(/^archive:black2_white2_(?:pwt|challenge):/.test(record.battle))return record;
  const matches=(available.get(teamKey(record.t.team))??[]).filter(reference=>
   !used.has(reference)&&compatibleLevels(record.t.team,reference.t.team)&&
   (!record.t.starter||!reference.t.starter||key(record.t.starter)===key(reference.t.starter)));
  const atPlace=matches.filter(reference=>compatiblePlace(record,reference));
  const reference=atPlace.find(r=>r.battle===record.reference)??(atPlace.length===1?atPlace[0]:!record.verified&&record.t.archive&&matches.length===1?matches[0]:null);
  if(!reference)return record;
  used.add(reference);
  const team=restoreTrainerMoves(record.t.team,[reference.t.team]);
  if(reference.reviewedParty){
   const {key:location,battle,battleLabel,choiceLabel,t:{source,encounterLocation}}=reference;
   const identity=mon=>key(mon.name)+'|'+mon.level;
   const members=Map.groupBy(team,identity);
   const orderedTeam=reference.t.team.map(mon=>members.get(identity(mon)).shift());
   const extraSources=[...new Set([record.t.source,...(record.t.extraSources??[])])].filter(url=>url&&url!==source);
   return {...record,key:location,reference:battle,battleLabel,choiceLabel,verified:true,
    t:{...record.t,team:orderedTeam,source,encounterLocation,extraSources}};
  }
  if(record.reference===reference.battle&&record.verified){
   const t={...record.t,team,reward:record.t.reward??reference.t.reward};
   // Pokéarth puts these battles under the League Club Room heading on its academy page.
   const alternateReferences=reference.t.encounterLocation==='League Club Room'?matches.filter(candidate=>
    candidate.t.encounterLocation==='Blueberry Academy'&&candidate.t.name===reference.t.name&&candidate.t.role===reference.t.role&&
    candidate.t.source==='https://www.serebii.net/pokearth/terarium/blueberryacademy.shtml'):[];
   for(const candidate of alternateReferences)used.add(candidate);
   return {...record,t,...(alternateReferences.length?{battleAliases:alternateReferences.map(candidate=>candidate.battle)}:{})};
  }
  if(record.verified||!record.t.archive)return {...record,t:{...record.t,team},reference:reference.battle};
  const {t,choiceLabel,battleLabel}=reference;
  return {...record,key:reference.key,verified:true,choiceLabel,battleLabel,reference:reference.battle,t:{
   ...t,team:restoreTrainerMoves(t.team,[record.t.team]),role:record.t.role||t.role,reward:t.reward??record.t.reward,
   starter:t.starter??record.t.starter,extraSources:[record.t.source].filter(Boolean),
  }};
 });
 const remaining=references.filter(reference=>!used.has(reference)).map(reference=>{
  if(reference.t.team.every(mon=>mon.moves.length))return reference;
  const sources=records.filter(record=>compatiblePlace(record,reference)&&
   teamKey(record.t.team)===teamKey(reference.t.team)&&compatibleLevels(record.t.team,reference.t.team)&&
   (!record.t.starter||!reference.t.starter||key(record.t.starter)===key(reference.t.starter)));
  const team=restoreTrainerMoves(reference.t.team,sources.map(record=>record.t.team));
  return {...reference,t:{...reference.t,team}};
 });
 return [...records,...remaining];
}
