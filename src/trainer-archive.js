// ROM-derived factual battle records, normalized from the cited upstream snapshot.
// https://github.com/Scotts-Thoughts/pokemon-data/tree/96107bb60fc031b699602483ce67fe201443af1d/trainers
// Upstream includes raw ROM slots (some unused), combined game pairs and missing locations.
// PWT name assignments are tentative upstream; rosters are pools, not guaranteed parties.
// Gen VI+ and specialized facility pools are not in this snapshot.
import red_blue from './trainer-archive/red_blue.js';
import yellow from './trainer-archive/yellow.js';
import gold_silver from './trainer-archive/gold_silver.js';
import crystal from './trainer-archive/crystal.js';
import ruby from './trainer-archive/ruby.js';
import sapphire from './trainer-archive/sapphire.js';
import emerald from './trainer-archive/emerald.js';
import firered_leafgreen from './trainer-archive/firered_leafgreen.js';
import diamond_pearl from './trainer-archive/diamond_pearl.js';
import platinum from './trainer-archive/platinum.js';
import heartgold_soulsilver from './trainer-archive/heartgold_soulsilver.js';
import black_white from './trainer-archive/black_white.js';
import black2_white2 from './trainer-archive/black2_white2.js';
import black2_white2_pwt from './trainer-archive/black2_white2_pwt.js';
import black2_white2_challenge from './trainer-archive/black2_white2_challenge.js';
const datasets=[["red_blue",["red","blue"],red_blue],["yellow",["yellow"],yellow],["gold_silver",["gold","silver"],gold_silver],["crystal",["crystal"],crystal],["ruby",["ruby"],ruby],["sapphire",["sapphire"],sapphire],["emerald",["emerald"],emerald],["firered_leafgreen",["firered","leafgreen"],firered_leafgreen],["diamond_pearl",["diamond","pearl"],diamond_pearl],["platinum",["platinum"],platinum],["heartgold_soulsilver",["heartgold","soulsilver"],heartgold_soulsilver],["black_white",["black","white"],black_white],["black2_white2",["black-2","white-2"],black2_white2],["black2_white2_pwt",["black-2","white-2"],black2_white2_pwt],["black2_white2_challenge",["black-2","white-2"],black2_white2_challenge]];
import {reconcileInventory} from './trainer-source-reconcile.js';
import {unovaTrainerInventory} from './unova-trainer-inventory.js';
import {sinnohTrainerInventory} from './sinnoh-trainer-inventory.js';
import {japaneseKantoSources,kantoTrainerAreas,kantoTrainerInventory} from './kanto-trainer-inventory.js';
import {archiveRole,titledTrainer,trainerClassKey} from './trainer-roles.js';
import {trainerBattleKind} from './trainer-battle-labels.js';
import {hgssCallHours,hgssCallPeriod,hgssGymRematches,hgssRematchSources,hgssRematchUnlock} from './hgss-gym-rematches.js';
import {frlgBlueArchiveBattle} from './frlg-blue-battles.js';
import {kantoTrainerCitation,kantoTrainerVenue,retiredKantoArchive} from '../public/kanto-trainer-review.js';
import {seviiTrainerReview} from '../public/sevii-trainer-review.js';
import {johtoTrainerReview,retiredJohtoArchive} from '../public/johto-trainer-review.js';
import {johtoGymTrainerKey} from '../public/sourced-johto-gyms.js';
import {hoennTrainerReview} from '../public/hoenn-trainer-review.js';
import {isHoennGruntAlias} from '../public/sourced-hoenn-grunts.js';
import {hoennNamedTrainerKey} from './hoenn-trainer-identities.js';
import {excludedSinnohArchive,sinnohTrainerIdentity,sinnohTrainerReview} from '../public/sinnoh-trainer-review.js';
import {excludedUnovaArchive,unovaTrainerReview} from '../public/unova-trainer-review.js';
import {replacedPwtArchive} from '../public/pwt-leader-trainers.js';
import {trainerWeekdayLocations} from './discord-trainer-conditions.js';
const sinnohParties=new Map([['diamond_pearl',new Map(diamond_pearl.map(row=>[row[7],row[6]]))],
 ['platinum',new Map(platinum.map(row=>[row[7],row[6]]))]]);
const slug=s=>String(s??'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const kantoByFile=new Map(Object.entries(kantoTrainerInventory).map(([file,[,rows]])=>
 [file,new Map(rows.map(row=>[row[0],row]))]));
const archiveNameIndexes=new Map();
const archiveSourceIndexes=new Map();
function archiveNamesFor(game){
 if(Object.hasOwn(japaneseKantoSources,game))return archiveNamesFor('red');
 if(archiveNameIndexes.has(game))return archiveNameIndexes.get(game);
 const names=new Map();
 for(const [file,games,rows] of datasets){
  if(!games.includes(game))continue;
  const locations=kantoByFile.get(file);
  for(const row of rows){
   if(isHoennGruntAlias(game,row[0])||retiredKantoArchive(file+':'+row[7])||retiredJohtoArchive(game,file+':'+row[7])||
    excludedSinnohArchive(game,row[7])||excludedUnovaArchive(game,file+':'+row[7])||replacedPwtArchive(game,file+':'+row[7]))continue;
   const kanto=locations?.get(row[7]);
   const frlgBlue=file==='firered_leafgreen'?frlgBlueArchiveBattle(row[7]):null;
   // Emerald's protagonist and Frontier Brain placeholders are unused.
   if(file==='emerald'&&(['853','854'].includes(row[7])||Number(row[7])>=805&&Number(row[7])<=811))continue;
   // Barry's Lv. 75 party is unused.
   if(file==='platinum'&&row[0]==='barry'&&['840','841','842'].includes(row[7]))continue;
   if(locations&&!kanto&&row[4]==='Unused')continue;
   const hoenn=hoennTrainerReview(game,'archive:'+row[7]);
   const sinnoh=sinnohTrainerReview(game,'archive:'+row[7]);
   const unova=unovaTrainerReview(game,file+':'+row[7]);
   const keys=kanto?.[3]?[row[0],slug(kanto[3]),...kanto[3].split(' & ').map(slug)]:[row[0]];
   if(file==='heartgold_soulsilver'&&row[7]==='676')keys.push('swimmer-parker');
   if(file==='diamond_pearl'&&row[0]==='artist-kevin')keys.push('artist-william');
   if(frlgBlue)keys.push('blue');
   if(/^(?:gold_silver|crystal|heartgold_soulsilver)$/.test(file)&&/^fisher(?:man)?-(?:chris|tully)$/.test(row[0])){
    keys.push('fisher-tully');
   }
   if(file==='emerald'&&row[7]==='255')keys.push('gentleman-tucker');
   if(file==='emerald'&&row[7]==='119')keys.push('lady-anette');
   if((file==='diamond_pearl'||file==='platinum')&&row[0]==='galactic-grunt')keys.push('team-galactic-grunt');
   if((hoenn||sinnoh)&&row[3]&&row[1].startsWith(row[3]+' '))keys.push(slug(row[1].slice(row[3].length+1)));
   if(unova?.alias)keys.push(slug(unova.alias.normalize('NFKD').replace(/\p{M}/gu,'')));
   const hoennLookup=hoenn?.lookup??hoennNamedTrainerKey(game,hoenn?.area,hoenn?.alias??row[1]);
   const sinnohLookup=sinnohTrainerIdentity(game,'archive:'+row[7]);
   const publishedIdentity=kantoTrainerVenue(game,'archive:'+file+':'+row[7])?.lookup??sinnohLookup??hoennLookup??unova?.lookup??
    johtoGymTrainerKey(game,row[1],row[4]);
   for(const key of publishedIdentity?[publishedIdentity]:new Set(keys.map(trainerClassKey))){
    const list=names.get(key)||[];list.push({file,row,kanto,frlgBlue,hoennLookup,sinnohLookup});names.set(key,list);
   }
  }
 }
 archiveNameIndexes.set(game,names);
 return names;
}

const inventoryFiles=new Map(datasets.filter(([file])=>['diamond_pearl','platinum','black_white','black2_white2'].includes(file))
 .map(([file,games,rows])=>[file,{games,rows}]));
const inventoryByEdition=new Map([...inventoryFiles].flatMap(([file,{games}])=>games.map(game=>[game,file])));
function archiveSourcesFor(file){
 const data=inventoryFiles.get(file);
 if(!data)return undefined;
 if(archiveSourceIndexes.has(file))return archiveSourceIndexes.get(file);
 const unova=file==='black_white'||file==='black2_white2';
 const sources=new Map();
 const exclusive=new Map();
 const candidates=data.rows.map(([key,name,,trainerClass,,,party,id,format])=>{
  const label=String(trainerClass??'').replace(/[♀♂]/g,'').trim();
  const title=!label||name.startsWith(label+' ')?name:label+' '+name;
  return {trainer:unova?title:key,party,id,format};
 });
 // The two editions share base slots. Reconcile the pair before filtering exclusive encounters.
 for(const game of data.games){
  const result=reconcileInventory(unova?unovaTrainerInventory:sinnohTrainerInventory,game,candidates);
  sources.set(game,{file,...result});
  for(const [id,encounter] of result.matches){
   if(!encounter.exclusive)continue;
   if(!exclusive.has(id))exclusive.set(id,new Set());
   exclusive.get(id).add(game);
  }
 }
 const reviewed={sources,exclusive};
 archiveSourceIndexes.set(file,reviewed);
 return reviewed;
}
const legacyInventoryFor=game=>archiveSourcesFor(inventoryByEdition.get(game))?.sources.get(game);

export const legacySourceCoverage = game => {
 const result = legacyInventoryFor(game);
 const kantoFile=game==='yellow'?'yellow':['red','blue'].includes(game)||Object.hasOwn(japaneseKantoSources,game)?'red_blue':null;
 const scriptRecords=kantoByFile.get(kantoFile)?.size??0;
 const unusedArchiveRecords=kantoFile?(kantoFile==='yellow'?yellow:red_blue).length-scriptRecords:0;
 return {matched:(result?.matches.size??0)+scriptRecords,issues:result?.issues??[],scriptRecords,unusedArchiveRecords};
};
function supportsVersion({file,row},game) {
 const exclusive=archiveSourcesFor(file)?.exclusive.get(row[7]);
 return !exclusive||exclusive.has(game);
}
export function archiveNames(game){
 const records=archiveNamesFor(game);
 if(!records)return [];
 return [...records.keys()].filter(name=>records.get(name).some(record=>{
  const rawKey=trainerClassKey(record.row[0]);
  const battle='archive:'+record.row[7];
  const hoenn=hoennTrainerReview(game,battle);
  const unova=unovaTrainerReview(game,record.file+':'+record.row[7]);
  return supportsVersion(record,game)&&(!record.frlgBlue||name==='blue')&&
   (!record.kanto?.[3]||name===record.row[0]||name===slug(record.kanto[3]))&&
   (!unova?.alias||name===(unova.lookup??rawKey))&&
   (!(hoenn||sinnohTrainerReview(game,battle))||name===(record.sinnohLookup??record.hoennLookup??rawKey));
 }));
}
export function archiveTrainerTitle(name,game){
 const records=archiveLookup(name,game).filter(record=>supportsVersion(record,game));
 const first=records.find(({file,row})=>archiveRole(file,row))||records[0];
 if(first?.frlgBlue)return titledTrainer(first.frlgBlue.alias,first.frlgBlue.role);
 if(first?.kanto?.[3])return first.kanto[3];
 const kanto=first&&kantoTrainerVenue(game,'archive:'+first.file+':'+first.row[7]);
 if(kanto?.alias)return kanto.alias;
 const reviewed=first&&(johtoTrainerReview(game,first.file+':'+first.row[7])||hoennTrainerReview(game,'archive:'+first.row[7])||
  unovaTrainerReview(game,first.file+':'+first.row[7])||(first.file==='firered_leafgreen'&&seviiTrainerReview(first.row[7])));
 if(reviewed?.alias)return reviewed.alias;
 return first?titledTrainer(first.row[1],archiveRole(first.file,first.row)):null;
}
function archiveLookup(name,game){
 const query=trainerClassKey(slug(name)),names=archiveNamesFor(game);
 const exact=names?.get(query);
 if(exact)return exact;
 if(!['heartgold','soulsilver'].includes(game)||!query.startsWith('gym-leader-'))return [];
 return (names.get(query.slice('gym-leader-'.length))??[]).filter(({file,row})=>archiveRole(file,row)==='Gym Leader');
}
// Verified encounter labels; ROM IDs are internal lookup keys only.
// Sources: https://bulbapedia.bulbagarden.net/wiki/Lance_(game)
// https://bulbapedia.bulbagarden.net/wiki/Joey#Pokémon_HeartGold_and_SoulSilver
// https://www.serebii.net/heartgoldsoulsilver/gym-rematch.shtml
// https://www.serebii.net/pokearth/johto/dragon%27sden.shtml
const hgss={
 8:['First Battle','Johto Route 30'],279:['Rematch','Johto Route 30','After earning seven badges and clearing the Goldenrod Radio Tower'],
 280:['Rematch','Johto Route 30','After entering the Hall of Fame'],510:['Rematch','Johto Route 30','After earning all 16 badges'],
 244:['First Battle','Indigo Plateau'],675:['Double Battle with Player','Team Rocket HQ'],
 701:['Rematch','Indigo Plateau','After earning all 16 badges'],260:['First Battle','Mt. Silver'],
 478:['Rematch','Goldenrod Radio Tower'],479:['Double Battle with Team Rocket Grunt','Team Rocket HQ'],
 485:['First Battle','Goldenrod Radio Tower'],486:['First Battle','Slowpoke Well'],
 487:['Rematch','Goldenrod Radio Tower'],488:['First Battle','Team Rocket HQ'],706:['Rematch','Goldenrod Radio Tower']
};
for(const id of [245,246,247,418])hgss[id]=['First Battle','Indigo Plateau'];
for(const id of [702,703,704,705])hgss[id]=['Rematch','Indigo Plateau','After earning all 16 badges'];

const hgssGymBattles=new Map();
for(const [first,rematch,name,gym,city,day,period,registration] of hgssGymRematches){
 hgssGymBattles.set(String(first),{kind:'First Battle',area:city==='seafoam-islands'?'Cinnabar Gym, Seafoam Islands':gym+' Gym',
  key:city,referenceArea:city,verified:true,storyOrder:1});
 const area='Fighting Dojo, Saffron City';
 const article=name==='Blue'?'Blue_(game)#Rematch_2':name.replaceAll(' ','_')+'#Rematch';
 const restores=name==='Blue'?'four':'three';
 hgssGymBattles.set(String(rematch),{
  kind:'Rematch',area,encounterLocation:area,key:'saffron-city',referenceArea:'saffron-city',verified:true,
  publishedSource:'https://bulbapedia.bulbagarden.net/wiki/'+article,sources:hgssRematchSources,
  callWindow:{day,period:hgssCallPeriod[period],hours:hgssCallHours[period]},
  condition:hgssRematchUnlock+'\n**Get the number** · '+registration+'\nThe leader has '+restores+' Full Restores.',
  storyOrder:name==='Clair'?3:2,
  // Bulbapedia, Japanese Pokémon Wiki and Poképédia agree on Poliwrath's ability.
  ...(name==='Chuck'?{abilities:{5:'Water Absorb'}}:{}),
 });
}
export function archiveEncounterLabel(file,row,ordinal,count,game){
 const [,display,rawName,trainerClass,location,,party,id,battleType]=row;
 const frlgBlue=file==='firered_leafgreen'?frlgBlueArchiveBattle(id):null;
 if(frlgBlue)return frlgBlue;
 const kanto=kantoByFile.get(file)?.get(id);
 if(kanto){
  const [,areaIndex,kind,alias,variant]=kanto;
  const [map,key,area]=kantoTrainerAreas[areaIndex];
  const role=archiveRole(file,row);
  const genericKind=role==='Gym Leader'?'Gym Battle':role==='Elite Four'?'Elite Four Battle':count===1?'Battle':'Battle '+(ordinal+1);
  const starter=file==='red_blue'?variant:undefined;
  const condition=variant?(starter?'Player starter: '+starter:'Rival’s Eevee evolves into '+variant):undefined;
  const section=kind?'scripts/':'data/maps/objects/';
  const citation=kantoTrainerCitation(game,file+':'+id);
  return {kind:kind||genericKind,area,key,verified:true,alias,starter,condition,
   sources:[(japaneseKantoSources[game]??kantoTrainerInventory[file][0])+section+map+'.asm',...(citation?[citation]:[])]};
 }
 const gym=file==='heartgold_soulsilver'?hgssGymBattles.get(id):null;
 const publishedVenue=kantoTrainerVenue(game,'archive:'+file+':'+id);
 if(publishedVenue){
  const role=publishedVenue.role??archiveRole(file,row);
  const alias=publishedVenue.alias??(display.toLowerCase()==='lt. surge'?'Lt. Surge':null);
  return {...gym,...publishedVenue,alias,role,kind:publishedVenue.kind??(role==='Gym Leader'?'Gym Battle':battleType==='double'?'Double Battle':'Battle')};
 }
 const sevii=file==='firered_leafgreen'?seviiTrainerReview(id):null;
 if(sevii)return sevii;
 const unova={201:['Facility Boss Battle','White Treehollow — Area 10'],202:['Facility Boss Battle','Black Tower — Area 10'],732:['Multi Battle with Emmet','Nimbasa City — Gear Station'],733:['Multi Battle with Ingo','Nimbasa City — Gear Station']};
 if(gym)return gym;
 const known=file==='heartgold_soulsilver'?hgss[id]:file==='black2_white2'?unova[id]:file==='emerald'&&String(id)==='804'?['Special Battle','Meteor Falls']:null;
 const johto=johtoTrainerReview(game,file+':'+id);
 if(johto){
  return known?{...johto,kind:known[0],condition:[known[2],johto.condition].filter(Boolean).join(' • ')}:johto;
 }
 if(known)return {kind:known[0],area:known[1],verified:true,condition:known[2]};
 const hoenn=hoennTrainerReview(game,'archive:'+id);
 if(hoenn)return hoenn;
 const pwt=file.endsWith('_pwt'),challenge=file.endsWith('_challenge');
 const inventory=legacyInventoryFor(game);
 const sourceMatch=inventory?.file===file?inventory.matches.get(String(id)):null;
 const regionalUnova=unovaTrainerReview(game,file+':'+id);
 if(regionalUnova){
  const notes=[regionalUnova.condition,sourceMatch?.condition].flatMap(note=>note?.split(' • ')??[]);
  return {...regionalUnova,condition:[...new Set(notes)].join(' • '),
   sources:[...new Set([...regionalUnova.sources,...(sourceMatch?.sources??[])])]};
 }
 if(sourceMatch)return {kind:sourceMatch.kind,area:sourceMatch.location,key:sourceMatch.locationKey,condition:sourceMatch.condition,verified:true,sources:sourceMatch.sources};
 const sinnoh=sinnohTrainerReview(game,'archive:'+id);
 if(sinnoh)return sinnoh;
 const area=location||'Location unverified';
 const rematch=rawName.match(/\brematch\s*(\d+)?/i);
 const namedPair=display.includes(' & ')?display.split(' & ').slice(1).join(' & '):null;
 let kind=pwt?'Tournament Battle':challenge?'Challenge Mode':rematch?'Rematch'+(rematch[1]?' '+rematch[1]:''):battleType==='double'?(namedPair?'Double Battle with '+namedPair:'Double Battle'):count===1?'Battle':'Battle '+(ordinal+1);
 // Don't equate ordering of unknown ROM slots with in-game encounter order.
 const signature=party.map(p=>p[0]+' Lv. '+p[1]).join(', ');
 return {kind,area,verified:false,signature};
}

export function archivedBattles(name,game){
 const results=archiveLookup(name,game).filter(({file,row})=>{
  if(!supportsVersion({file,row},game))return false;
  // Both facilities can be accessed via exchanged Unova Link keys.
  // BW's low-level placeholders are not the Battle Subway boss encounters.
  if(file==='black_white'&&['ingo','emmet'].includes(row[0])&&row[6].length===1&&row[6][0][1]===10)return false;
  return true;
 });
 return results.map(({file,row},ordinal)=>{
  const [key,display,rawName,trainerClass,location,reward,party,id,battleType]=row;
  const pwt=file.endsWith('_pwt'),challenge=file.endsWith('_challenge');
  const encounter=archiveEncounterLabel(file,row,ordinal,results.length,game);
  const area=encounter.area;
  const tag=pwt?'PWT roster (tentative name match)':challenge?'Challenge Mode':'ROM archive';
  const source=encounter.publishedSource??'https://github.com/Scotts-Thoughts/pokemon-data/blob/96107bb60fc031b699602483ce67fe201443af1d/trainers/'+file+'.js';
  const crossBenga=file==='black2_white2'&&row[0]==='benga'&&String(id)!==(game==='black-2'?'202':'201');
  const genericArchive=!encounter.referenceArea&&!encounter.encounterLocation;
  const condition=[genericArchive?tag+' • '+(trainerClass||rawName):null,encounter.condition,
   crossBenga?'Requires exchanged facility key; first Area 10 visit before clearing the native facility':null,
   genericArchive&&rawName!==display?rawName:null,battleType&&battleType!=='single'?'Format: '+battleType:null,
   pwt?'Pool, not a fixed party; trainer attribution provisional':null,
   !pwt&&!encounter.verified&&['red_blue','gold_silver','firered_leafgreen','diamond_pearl','heartgold_soulsilver','black_white','black2_white2','black2_white2_challenge'].includes(file)?'Combined-version data; individual version availability not confirmed':null,
   !pwt&&!location&&!encounter.verified?'Exact encounter location / availability not confirmed':null].filter(Boolean).join(' • ');
  const mapMember=([name,level,ability,heldItem,moves,id],index)=>({name:encounter.partyNames?.[index]??name,level,ability:encounter.abilities?.[index]??ability,heldItem,
   moves:(encounter.moves?.[index]??moves).map(name=>({name})),...(id?{id}:{})});
  const team=encounter.team??(encounter.partyOrder?.map(index=>party[index])??party).slice(0,6).map(mapMember);
  if(encounter.partner){
   const [partner,partnerKey]=encounter.partner;
   const partnerParty=sinnohParties.get(file)?.get(partnerKey.slice('archive:'.length));
   if(partnerParty){
    for(const mon of team)mon.trainer=display;
    team.push(...partnerParty.map((mon,index)=>({...mapMember(mon,index),trainer:partner})));
   }
  }
  const t={name:encounter.alias||display,role:encounter.role??(encounter.alias?null:archiveRole(file,row)),reward:encounter.reward??reward,team,
   condition,source,archive:!encounter.publishedSource,...(encounter.starter?{starter:encounter.starter}:{}),
   ...(encounter.encounterLocation?{encounterLocation:encounter.encounterLocation}:{}),
   ...(encounter.storyOrder?{storyOrder:encounter.storyOrder}:{}),
   ...(file==='platinum'&&encounter.partner&&display==='Volkner'?{storyOrder:encounter.order}:{}),
   ...(file==='platinum'&&encounter.sources?.some(url=>url.endsWith('/Pok%C3%A9mon_Center#Trainers'))?
    {dayLocations:trainerWeekdayLocations(encounter.condition)}:{}),
   ...(encounter.sources?{extraSources:encounter.sources}:encounter.verified&&file==='black2_white2'?{extraSources:[row[0]==='benga'?(String(id)==='201'?'https://bulbapedia.bulbagarden.net/wiki/White_Treehollow':'https://bulbapedia.bulbagarden.net/wiki/Black_Tower'):'https://bulbapedia.bulbagarden.net/wiki/Nimbasa_City',row[0]==='benga'?'https://www.serebii.net/black2white2/bswth/':'https://bulbapedia.bulbagarden.net/wiki/Battle_Subway']}: {})};
  const battleLabel=trainerBattleKind(encounter.kind,encounter.condition)+' — '+area;
  const window=encounter.callWindow;
  return {key:encounter.key||slug(area)||'unknown',v:{key:game,name:game},t,battle:'archive:'+file+':'+id,battleLabel,verified:encounter.verified,
   ...(encounter.battleAliases?{battleAliases:encounter.battleAliases}:{}),
   ...(encounter.sharedBattle?{sharedBattle:encounter.sharedBattle}:{}),
   ...(encounter.order||encounter.storyOrder?{battleOrder:encounter.order??encounter.storyOrder}:{}),
   ...(window?{callWindow:window,choiceLabel:battleLabel+' · '+window.day+' '+window.period}:{}),
   ...(encounter.referenceArea?{referenceArea:encounter.referenceArea}:{}),
   ...(kantoByFile.has(file)&&encounter.condition?{choiceLabel:battleLabel+' · '+encounter.condition}:{})};
 }).sort((a,b)=>(a.battleOrder??Infinity)-(b.battleOrder??Infinity));
}
