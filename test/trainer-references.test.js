import test from 'node:test';
import assert from 'node:assert/strict';
import {gameVersions} from '../src/game-versions.js';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
import {trainerRecords,trainerMessage,selectedTrainerRecords} from '../src/discord-guides.js';
import {readGuideControl,withGuideControls} from '../src/discord-game-picker.js';
import {trainerBattles,trainerPickerResult} from '../src/discord-trainer-picker.js';
import {unovaTrainerModes} from '../src/discord-trainer-conditions.js';
import {getTrainerEncounters,trainerPartyData,trainerSources} from '../src/trainer-reference-data.js';
import {referenceTrainerBattles,referenceTrainerCount} from '../src/trainer-references.js';
import {reviewedTrainerParties} from '../src/reviewed-trainer-parties.js';
import {titledTrainer} from '../src/trainer-roles.js';
import {battlePokemonTypes} from '../src/pokemon-battle-typing.js';
import {kantoMasterTrainerBattles} from '../public/kanto-master-trainer-battles.js';

const origin='https://example.com';
const owner='123456789012345678';

test('Alola’s introductory Battle Royal keeps all opponents, starter choices and unlock rules',()=>{
 for(const game of ['sun','moon','ultra-sun','ultra-moon']){
  const level=game.startsWith('ultra-')?20:19;
  const picks=trainerRecords('hau',game).filter(row=>row.key==='battle-royal-dome');
  const [battle,...copies]=trainerBattles(picks);
  assert.equal(copies.length,0);
  assert.equal(battle.label,'Introductory Battle Royal — Battle Royal Dome');
  assert.deepEqual(picks.map(row=>[row.t.starter,row.t.team[0].name,row.t.team[0].level]),[
   ['Rowlet','Brionne',level],['Litten','Dartrix',level],['Popplio','Torracat',level],
  ]);
  assert.ok(picks.every(row=>row.t.condition.includes('Hau can use Breakneck Blitz.')&&row.t.team[0].heldItem==='Normalium Z'));
  const gladion=trainerRecords('gladion',game).find(row=>row.key==='battle-royal-dome');
  const kukui=trainerRecords('kukui',game).find(row=>row.choiceLabel===battle.label);
  assert.equal(gladion.t.team[0].name,'Type: Null');
  assert.equal(kukui.t.team[0].name,'Rockruff');
  for(const row of [...picks,gladion,kukui]){
   assert.match(row.t.condition,/lead Pokémon without healing/);
   assert.deepEqual(row.t.alternateLocations,['Royal Avenue']);
   assert.equal(row.t.team[0].level,level);
  }
 }
});

test('All fifteen Battle Buffet trainers have both Champion stages in each Alola edition',()=>{
 const keys=[
  'sightseer-amy','beauty-carolyn','cook-carver','office-worker-cody','sightseer-george','preschooler-hannah',
  'youngster-kai','rising-star-kainoa','madame-kathleen','office-worker-kristen','gentleman-ronald','lass-salla',
  'pokemon-breeder-savannah','ace-trainer-tori','black-belt-walter',
 ];
 for(const game of ['sun','moon','ultra-sun','ultra-moon']){
  const ultra=game.startsWith('ultra-');
  for(const key of keys){
   const rows=trainerRecords(key,game).filter(row=>row.key==='hauoli-city');
   assert.equal(rows.length,2,game+' '+key);
   const [before,after]=rows;
   assert.match(before.choiceLabel,/^Before Becoming Champion — Battle Buffet/);
   assert.match(after.choiceLabel,/^After Becoming Champion — Battle Buffet/);
   assert.equal(after.t.team[0].level,55);
   for(const row of rows){
    assert.match(row.t.condition,ultra?/One item reward per day/:/One completed meal per day/);
    assert.equal(row.t.team.length,1);
    assert.ok(row.t.reward>0&&row.t.team[0].ability&&row.t.team[0].moves.length&&!row.t.team[0].learnset);
    assert.deepEqual(selectedTrainerRecords(key,game,row.battleAliases[0]),[row]);
   }
  }
  const [,savannah]=trainerRecords('pokemon-breeder-savannah',game).filter(row=>row.key==='hauoli-city');
  assert.equal(savannah.t.team[0].name,'Raichu (Alolan)');
  assert.equal(savannah.t.team[0].ability,'Surge Surfer');
  assert.equal(savannah.t.reward,2200);
 }
 const [carver]=trainerRecords('cook-carver','ultra-sun');
 assert.equal(carver.t.team[0].heldItem,'Leftovers');
 assert.deepEqual(carver.t.team[0].moves.map(move=>move.name),['Splash']);
 assert.deepEqual(carver.t.team[0].disputedMoves,['Tackle','Flail']);
 const [,carolyn]=trainerRecords('beauty-carolyn','ultra-moon');
 assert.match(carolyn.t.team[0].sprite,/671YMS6\.png$/);
 assert.equal(trainerRecords('black-belt-walter','ultra-sun')[0].t.team[0].level,15);
});

test('Teacher Emily has a starter picker only in the Ultra editions',()=>{
 const [original,...copies]=trainerRecords('teacher-emily','bundle-sm');
 assert.equal(copies.length,0);
 assert.deepEqual(original.t.team.map(mon=>[mon.name,mon.level]),[['Magnemite',8],['Meowth (Alolan)',9]]);
 assert.equal(original.t.reward,432);
 assert.deepEqual(selectedTrainerRecords('teacher-emily','bundle-sm','reference:00c1becfbfc0a2af'),[original]);
 const variants=trainerRecords('teacher-emily','bundle-usum');
 assert.deepEqual(variants.map(row=>[row.t.starter,row.t.team[0].name]),[
  ['Rowlet','Litten'],['Litten','Popplio'],['Popplio','Rowlet'],
 ]);
 assert.equal(trainerBattles(variants).length,1);
 assert.ok(variants.every(row=>row.t.reward===480&&row.t.condition.includes('four other Trainers')&&
  row.t.encounterLocation==='Trainers’ School, 2F'));
 assert.deepEqual(selectedTrainerRecords('teacher-emily','bundle-usum','reference:12fda812cd0a6b29'),[variants[0]]);
 assert.deepEqual(trainerPickerResult('teacher-emily','bundle-sm',origin,{}).trainerSelection.starters,[]);
 assert.deepEqual(trainerPickerResult('teacher-emily','bundle-usum',origin,{}).trainerSelection.starters.map(entry=>entry.label),[
  'Rowlet','Litten','Popplio',
 ]);
});

test('Hoenn trainer menus combine equal editions and preserve ordered rematch teams',()=>{
 const calvin=trainerPickerResult('youngster-calvin','bundle-rs',origin,{}).trainerSelection;
 assert.deepEqual(calvin.battles,[
  'First Battle','First Rematch','Second Rematch','Third Rematch','Fourth Rematch Onwards',
 ].map(stage=>stage+' — Hoenn Route 102'));
 assert.deepEqual(calvin.starters,[]);
 const variants=trainerRecords('calvin','bundle-rs');
 assert.ok(variants.every(row=>row.editions.length===2));
 assert.deepEqual(variants[2].t.team.map(mon=>[mon.name,mon.level]),[['Swellow',28],['Linoone',30]]);
 for(const [game,levels] of [['bundle-rs',[19,27,30,33,36,39]],['bundle-emerald',[17,27,30,33,36,39]],
  ['bundle-oras',[20,29,34,41,45,51]]]){
  const rows=trainerRecords('gabby-ty',game);
  assert.deepEqual(rows.map(row=>row.t.team[0].level),levels);
  assert.ok(rows.every(row=>row.t.team.length===2&&row.t.team.every(mon=>mon.moves.length===4)&&
   row.t.extraSources.some(source=>source.includes('Gabby_and_Ty'))));
 }
 const options=nativeChoices('trainer',[{name:'name',value:'gabby',focused:true}]);
 assert.equal(options.filter(option=>option.name.includes('Gabby')).length,1);
 const [diver]=trainerRecords('scuba-diver-keaton','alpha-sapphire');
 assert.equal(diver.key,'hoenn-route-107');
 assert.equal(diver.t.name,'Scuba Diver Keaton');
});

test('Sinnoh trainer cards show daily venues and both restaurant opponents',()=>{
 for(const game of ['diamond','pearl','brilliant-diamond','shining-pearl']){
  const kinsey=trainerRecords('reporter-kinsey',game);
  assert.equal(kinsey.length,1);
  assert.equal(kinsey[0].battleLabel,'Daily Battle (Monday) — Jubilife TV lobby');
  const pair=trainerRecords('interviewers-roxy-oli',game);
  assert.equal(pair.length,1);
  assert.match(pair[0].battleLabel,/Thursday/);
  assert.deepEqual(pair[0].t.team.map(mon=>[mon.name,mon.level]),[['Wooper',17],['Marill',17]]);
 }
 const platinum=trainerRecords('reporter-kinsey','platinum');
 assert.deepEqual(platinum.map(row=>row.t.team[0].level),[22,33,45,51,57]);
 assert.ok(platinum.every(row=>row.t.condition.includes('Fight Area (Sat, Sun)')&&
  row.t.extraSources.some(url=>url.startsWith('https://wiki.pokemonwiki.com/'))));
 for(const game of ['diamond','pearl','platinum','brilliant-diamond','shining-pearl']){
  const ismael=trainerRecords('artist-ismael',game);
  assert.equal(ismael.length,1);
  assert.equal(ismael[0].battleLabel,'Double Battle with Harley — Seven Stars Restaurant');
  assert.deepEqual(ismael[0].t.team.map(mon=>mon.trainer),['Artist Ismael','Beauty Harley']);
  assert.match(ismael[0].t.condition,/9:00 AM–11:00 PM/);
  assert.equal(trainerRecords('camper-lawrence',game)[0].battleLabel,'Battle — Iron Island, B1F 1');
  assert.ok(!namesFor('trainer',game).includes('camper-mickey'));
 }
});

test('Unova trainers retain stadium schedules, League modes and the edition-exclusive gym',()=>{
 for(const [game,levels] of [['black',[25,33,41,67]],['white',[25,33,41,67]],
  ['black-2',[26,34,48,63]],['white-2',[26,34,48,63]]]){
  const stadium=trainerRecords('smasher-elena',game);
  assert.deepEqual(stadium.map(row=>row.t.team[0].level),levels);
  assert.ok(stadium.every(row=>row.key==='nimbasa-city'&&row.battleLabel.endsWith(' — Small Court')&&
   row.t.condition.includes('Sunday, Monday, Wednesday, Friday')));
 }
 for(const [game,exclusive] of [['black-2','bow entrance'],['white-2','stern entrance']]){
  const iris=trainerRecords('iris',game);
  assert.deepEqual(iris.map(row=>row.t.team[0].level),[57,61,76,81]);
  assert.equal(iris.filter(row=>row.battleLabel.startsWith('Challenge Mode')).length,2);
  assert.ok(iris.every(row=>row.verified&&row.key==='pokemon-league'&&row.t.team.every(mon=>mon.moves.length)));
  const basement=trainerRecords('team-plasma-grunt',game).filter(row=>row.battleLabel.includes('Plasma Frigate, Route 21, B1F'));
  assert.ok(basement.length&&basement.every(row=>row.battleLabel.includes(exclusive)));
  assert.ok(!namesFor('trainer',game).includes('no-data'));
 }
 assert.deepEqual(trainerRecords('iris','black'),[]);
 assert.deepEqual(trainerRecords('drayden','white'),[]);
 assert.equal(trainerRecords('iris','white')[0].battleLabel,'Gym Battle — Opelucid Gym');
 assert.equal(trainerRecords('drayden','black')[0].battleLabel,'Gym Battle — Opelucid Gym');
});

test('Kalos Chateau teams use their titles, ranks, moves and form sprites',()=>{
 for(const game of ['x','y']){
  const olympia=trainerRecords('olympia',game);
  assert.equal(olympia.length,3);
  assert.equal(olympia[0].t.role,'Gym Leader');
  assert.deepEqual(olympia.slice(1).map(row=>row.t.team.at(-1).level),[40,50]);
  assert.ok(olympia.slice(1).every(row=>row.t.name==='Marchioness Olympia'&&row.key==='battle-chateau'));
  assert.match(olympia[2].t.condition,/Duke or Duchess.*defeating the Champion/);
  const selected=trainerMessage('olympia',game,origin,1,{battle:olympia[2].battle});
  assert.equal(selected.embeds[0].title,'Marchioness Olympia');
  assert.equal(selected.embeds.at(-1).thumbnail.url,'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/10025.png');
  assert.match(selected.embeds.at(-1).description,/\*\*Moves\*\*\n• /);
  const diantha=trainerRecords('grand-duchess-diantha',game);
  assert.equal(diantha.length,6);
  assert.equal(diantha[0].t.role,'Champion');
  assert.ok(diantha.slice(1).every(row=>row.t.role==='Grand Duchess'));
  assert.deepEqual(diantha.slice(1).map(row=>row.t.team[0].level),[60,65,50,70,80]);
 }
});

test('the Route 209 twins have one lookup and the correct Double Battle in every Sinnoh edition',()=>{
 const choices=nativeChoices('trainer',[{name:'name',value:'Emma & Lil',focused:true}]);
 assert.deepEqual(choices,[{name:'Twins Emma & Lil',value:'twins-emma-lil'}]);
 const cases=[
  ['diamond','archive:diamond_pearl:294',19,608,'Mimic'],
  ['pearl','archive:diamond_pearl:294',19,608,'Mimic'],
  ['platinum','archive:platinum:294',22,704,'Block'],
  ['brilliant-diamond','reference:aa60e43a9285b181',19,1672,'Copycat'],
  ['shining-pearl','reference:aa60e43a9285b181',19,1672,'Copycat'],
 ];
 for(const [game,previous,level,reward,move] of cases){
  const records=trainerRecords('emma-lil',game);
  assert.equal(records.length,1);
  assert.equal(records[0].choiceLabel,'Double Battle — Sinnoh Route 209');
  assert.equal(records[0].t.reward,reward);
  assert.deepEqual(records[0].t.team.map(mon=>[mon.name,mon.level]),[['Bonsly',level],['Mime Jr.',level]]);
  assert.ok(records[0].t.team[0].moves.some(slot=>slot.name===move));
  const selected=trainerMessage('emma-lil',game,origin,1,{battle:previous});
  assert.equal(selected.embeds[0].title,'Twins Emma & Lil');
 }
 const picker=trainerPickerResult('twins-emma-lil','bundle-bdsp',origin,{trainerEncounterKey:'reference:aa60e43a9285b181'});
 assert.deepEqual(picker.trainerSelection.games,['bundle-dp','bundle-platinum','bundle-bdsp']);
 assert.deepEqual(picker.trainerSelection.battles,['Double Battle — Sinnoh Route 209']);
 assert.deepEqual(picker.trainerSelection.starters,[]);
});

test('Black 2 and White 2 Gym trainers retain each mode, venue and saved Gym battle link',()=>{
 const gymLeaders=[
  ['cheren',764,'Aspertia Gym'],['roxie',765,'Virbank Gym'],['burgh',766,'Castelia Gym'],
  ['elesa',767,'Nimbasa Gym'],['clay',768,'Driftveil Gym'],['skyla',769,'Mistralton Gym'],
  ['drayden',770,'Opelucid Gym'],['marlon',771,'Humilau Gym'],
 ];
 for(const [name,slot,venue] of gymLeaders){
  for(const game of ['black-2','white-2']){
   const matching=trainerRecords(name,game).filter(row=>row.t.encounterLocation===venue);
   assert.ok(matching.every(row=>row.verified),name);
   const challengeKey=name==='cheren'?'aspertia-city:3:aspertia-gym':'archive:black2_white2_challenge:'+slot;
   assert.ok(matching.some(row=>row.battle===challengeKey),name);
   assert.equal(trainerRecords(name,game).some(row=>row.battle==='archive:black2_white2:'+slot),false,name);
  }
  const oldChallenge=trainerPickerResult(name,'bundle-b2w2',origin,{trainerEncounterKey:'archive:black2_white2:'+slot});
  assert.equal(oldChallenge.trainerSelection.mode,'challenge',name);
  assert.equal(oldChallenge.trainerSelection.battles[oldChallenge.trainerSelection.battle-1],'Gym Battle — '+venue,name);
 }
 const savedCheren=trainerPickerResult('cheren','bundle-b2w2',origin,{trainerEncounterKey:'aspertia-city:1:aspertia-gym'});
 assert.equal(savedCheren.trainerSelection.mode,'easy');
 for(const [name,venue,regular,easy,challenge] of [
  ['lass-serena','Aspertia Gym',144,128,160],
  ['rolan','Nimbasa Gym, former roller coaster',3840,3520,4160],
  ['elron','Mistralton Gym',2160,1980,2340],
  ['enzio','Humilau Gym',2760,2520,3000],
 ]){
  assert.deepEqual(trainerRecords(name,'black-2').map(row=>[row.t.encounterLocation,row.t.reward]),[[venue,regular]],name);
  const variants=unovaTrainerModes(trainerRecords(name,'bundle-b2w2'),name);
  for(const [mode,reward] of [['regular',regular],['easy',easy],['challenge',challenge]]){
   const card=trainerPickerResult(name,'bundle-b2w2',origin,{trainerMode:mode});
   assert.equal(card.trainerSelection.mode,mode,name);
   assert.deepEqual(card.trainerSelection.modes.map(row=>row.value),['regular','challenge','easy'],name);
   assert.equal(variants.records.find(row=>row.mode===mode)?.t.reward,reward,name);
  }
 }
 assert.deepEqual(trainerRecords('enzio','white-2')[0].t.team.map(mon=>mon.name),
  ['Basculin (Red-Striped)','Basculin (Blue-Striped)','Azumarill']);
 assert.deepEqual(trainerRecords('enzio','white-2')[0].t.team.map(mon=>mon.ability),['Reckless','Reckless','Thick Fat']);
 assert.equal(trainerRecords('school-kid-serena','white')[0].t.encounterLocation,'Village Bridge');
 assert.equal(trainerRecords('serena','black-2').length,0);
 assert.ok(trainerRecords('serena','x').length);
});

test('Black and White Gym battles show all leaders, access rules and verified moves',()=>{
 for(const game of ['black','white']){
  const leaders=[
   ['chili','Striaton Gym',1680,/Snivy/],['cress','Striaton Gym',1680,/Tepig/],
   ['cilan','Striaton Gym',1680,/Oshawott/],['lenora','Nacrene Gym',2400,/bookshelf/],
   ['burgh','Castelia Gym',2760,/Munna/],['elesa','Nimbasa Gym',3240,null],
   ['clay','Driftveil Gym',3720,/Cold Storage/],['skyla','Mistralton Gym',4200,/Celestial Tower.*bell/],
   ['brycen','Icirrus Gym',4680,null],[game==='black'?'drayden':'iris','Opelucid Gym',5160,null],
  ];
  for(const [name,venue,reward,condition] of leaders){
   const [battle,...duplicates]=trainerRecords(name,game);
   assert.equal(duplicates.length,0,name);
   assert.equal(battle.t.encounterLocation,venue,name);
   assert.equal(battle.t.reward,reward,name);
   assert.ok(battle.t.team.every(mon=>mon.moves.length),name);
   if(condition)assert.match(battle.t.condition,condition);
  }
  assert.equal(trainerRecords(game==='black'?'iris':'drayden',game).length,0);
  assert.deepEqual(trainerRecords('clay',game)[0].t.team.map(mon=>mon.ability),['Intimidate','Swift Swim','Sand Rush']);
  assert.deepEqual(trainerRecords('skyla',game)[0].t.team.map(mon=>mon.ability),['Unaware','Big Pecks','Keen Eye']);
  const [kerry]=selectedTrainerRecords('kerry',game,'archive:black_white:199');
  assert.deepEqual(kerry.t.team.map(mon=>[mon.name,mon.moves.at(-1).name]),[['Sewaddle','Tackle'],['Dwebble','Rock Polish']]);
  for(const [key,id] of [['satomi',88],['lydia',87]]){
   const [battle]=selectedTrainerRecords(key,game,'archive:black_white:'+id);
   assert.ok(battle.t.team.every(mon=>mon.moves.some(entry=>entry.name==='Take Down')),key);
  }
  assert.equal(selectedTrainerRecords('burgh',game,'archive:black_white:22').length,1);
 }
});

test('Kanto Routes 26 and 27 keep their trainer lineups in the Johto releases',()=>{
 const examples=[
  ['ace-trainer-brian',[35]],['ace-trainer-megan',[32,32,32]],
 ];
 for(const game of ['lets-go-pikachu','lets-go-eevee']){
  for(const [key] of examples)assert.deepEqual(trainerRecords(key,game),[],key);
  for(const key of ['bird-keeper-jose','ace-trainer-reena','ace-trainer-gaven','ace-trainer-jamie','psychic-vernon']){
   const records=trainerRecords(key,game);
   assert.ok(records.every(row=>!['kanto-route-26','kanto-route-27'].includes(row.key)),key);
  }
 }
 for(const [key,levels] of examples){
  for(const game of ['gold','silver','crystal','heartgold','soulsilver']){
   const [row,...duplicates]=trainerRecords(key,game);
   assert.equal(duplicates.length,0,key);
   assert.equal(row.key,'kanto-route-27');
   assert.deepEqual(row.t.team.map(mon=>mon.level),levels);
  }
  assert.deepEqual(trainerPickerResult(key,'bundle-hgss',origin,{}).trainerSelection.games,['bundle-gsc','bundle-hgss']);
 }
});

test('Kanto trainers retain their names by edition and separate their Frontier namesakes',()=>{
 const originalNames=namesFor('trainer','bundle-gsc');
 const remakeNames=namesFor('trainer','bundle-hgss');
 for(const [lookup,former,name,remake,originalLevel,remakeLevel] of [
  ['hiker-tim','hiker-eoin','Hiker Tim','Hiker Eoin',31,42],
  ['medium-doris','medium-darcy','Medium Doris','Medium Darcy',34,44],
  ['ace-trainer-brian','cooltrainer-brian','Cooltrainer Brian','Ace Trainer Brian',35,35],
  ['ace-trainer-megan','cooltrainer-megan','Cooltrainer Megan','Ace Trainer Megan',32,32],
 ]){
  assert.ok(originalNames.includes(lookup)&&remakeNames.includes(lookup),lookup);
  assert.ok(!originalNames.includes(former)&&!remakeNames.includes(former),former);
  const [crystal,...crystalDuplicates]=trainerRecords(lookup,'crystal');
  const [heartgold,...heartgoldDuplicates]=trainerRecords(lookup,'heartgold');
  assert.deepEqual([crystalDuplicates.length,heartgoldDuplicates.length],[0,0]);
  assert.equal(titledTrainer(crystal.t.name,crystal.t.role),name);
  assert.equal(titledTrainer(heartgold.t.name,heartgold.t.role),remake);
  assert.deepEqual([crystal.t.team[0].level,heartgold.t.team[0].level],[originalLevel,remakeLevel]);
 }
 for(const [short,key,reference,venue,facilityRole] of [
  ['alice','lass-alice','6e62152426fbe02d','Fuchsia Gym','Poké Kid'],
  ['vincent','guitarist-vincent','d33ae1afeb90116f','Vermilion Gym','Ninja Boy'],
  ['manford','black-belt-manford','5a96320580033468','Kanto Route 3','Tuber♂'],
 ]){
  for(const game of ['heartgold','soulsilver']){
   const [battle,...duplicates]=trainerRecords(key,game);
   assert.equal(duplicates.length,0,key);
   assert.equal(battle.t.encounterLocation,venue);
   assert.equal(selectedTrainerRecords(key,game,'reference:'+reference).length,1);
   const roster=trainerRecords(short,game);
   assert.ok(roster.length&&roster.every(row=>row.t.encounterLocation==='Battle Frontier'&&row.t.role===facilityRole),key);
  }
  const legacy=trainerPickerResult(short,'bundle-hgss',origin,{trainerEncounterKey:'reference:'+reference});
  assert.ok(legacy.trainerSelection.battles.every(label=>label.includes(venue)),key);
 }
 assert.ok(!originalNames.includes('richard')&&originalNames.includes('psychic-richard'));
 assert.ok(!remakeNames.includes('cindy')&&remakeNames.includes('picnicker-cindy'));
 assert.ok(!remakeNames.includes('barry')&&remakeNames.includes('camper-barry'));
});

test('Johto names resolve to one battle lookup with the published venue and retained links',()=>{
 for(const [game,reference] of [
  ['gold','13941c3650310df0'],['silver','13941c3650310df0'],['crystal','15a17752cc3aef6c'],
 ]){
  const [battle,...duplicates]=trainerRecords('psychic-nathan',game);
  assert.equal(duplicates.length,0,game);
  assert.equal(battle.t.team[0].level,26);
  assert.equal(battle.t.reward,832);
  assert.equal(selectedTrainerRecords('psychic-nathan',game,'reference:'+reference).length,1);
 }
 const originalNames=namesFor('trainer','bundle-gsc');
 assert.ok(originalNames.includes('psychic-nathan')&&!originalNames.includes('nathan'));
 assert.equal(trainerBattles(trainerRecords('psychic-nathan','bundle-gsc')).length,1);
 const opponents=[
  ['phillip','hiker-phillip','44712d63a5181c7b','Union Cave',800,['Geodude','Graveler'],null],
  ['roberto','sailor-roberto','a942e634feee1adf','Shining Lighthouse, 5F',576,['Machop','Machop','Poliwhirl'],null],
  ['garett','scientist-garett','5c350e23c3becfdf','Goldenrod Radio Tower, 3F',864,
   ['Magnemite','Magnemite','Magnemite'],/seventh Johto Gym Badge/],
  ['trenton','scientist-trenton','7aaa031f482f2bd5','Goldenrod Radio Tower, 4F',960,['Porygon'],/seventh Johto Gym Badge/],
  ['devin','hiker-devin','aadfc0cced05b962','Johto Route 47',608,['Dunsparce','Dunsparce','Dunsparce'],/Give Jasmine the SecretPotion/],
 ];
 const remakeNames=namesFor('trainer','bundle-hgss');
 for(const [short,key,reference,area,reward,team,condition] of opponents){
  assert.ok(remakeNames.includes(key)&&!remakeNames.includes(short),key);
  for(const game of ['heartgold','soulsilver']){
   const [battle,...duplicates]=trainerRecords(key,game);
   assert.equal(duplicates.length,0,key);
   assert.equal(battle.t.encounterLocation,area);
   assert.equal(battle.t.reward,reward);
   assert.deepEqual(battle.t.team.map(mon=>mon.name),team);
   assert.ok(battle.t.team.every(mon=>mon.moves.length===4),key);
   if(condition)assert.match(battle.t.condition,condition);
   assert.equal(selectedTrainerRecords(key,game,'reference:'+reference).length,1);
  }
  const picker=trainerPickerResult(short,'bundle-hgss',origin,{trainerEncounterKey:'reference:'+reference});
  assert.ok(picker.trainerSelection.games.includes('bundle-hgss'));
  assert.equal(picker.trainerSelection.battles.length,1);
 }
 assert.equal(trainerRecords('psychic-nathan','heartgold')[0].t.team[0].level,26);
 assert.equal(trainerRecords('hiker-phillip','gold')[0].t.team.length,3);
});

test('Alola captains preserve Mallow’s version differences and Mina’s separate postgame fights',()=>{
 const ordinary=(key,game)=>trainerRecords(key,game).filter(row=>!row.t.roster);
 assert.equal(ordinary('mallow','sun').length,0);
 for(const [game,level,reward,unlock] of [
  ['moon',26,3240,/Kahuna Olivia.*during the day.*Reverent/],
  ['ultra-sun',51,6120,/Aromatherapy.*Green Petal/],
  ['ultra-moon',60,7200,/Become Champion.*during the day.*Reverent/],
 ]){
  const [battle,...copies]=ordinary('mallow',game);
  assert.equal(copies.length,0,game);
  assert.equal(battle.t.team[0].level,level);
  assert.equal(battle.t.reward,reward);
  assert.match(battle.t.condition,unlock);
  assert.ok(battle.battleAliases.includes('modern:'+game+':'+(game==='ultra-sun'?505:146)));
 }
 for(const game of ['sun','moon']){
  const [mission,gauntlet,...copies]=ordinary('mina',game);
  assert.equal(copies.length,0,game);
  assert.equal(mission.key,'alola-route-8');
  assert.match(mission.t.condition,/third Ultra Beast mission/);
  assert.equal(mission.t.team.at(-1).heldItem,null);
  assert.equal(gauntlet.key,'poni-gauntlet');
  assert.match(gauntlet.t.condition,/every other Trainer.*Bottle Cap/);
  assert.equal(gauntlet.t.team.at(-1).heldItem,'Fairium Z');
  assert.equal(trainerBattles(ordinary('mina',game)).length,2);
 }
 for(const game of ['ultra-sun','ultra-moon']){
  const [trial,...copies]=ordinary('mina',game);
  assert.equal(copies.length,0,game);
  assert.equal(trial.key,'seafolk-village');
  assert.match(trial.t.condition,/Ultra Necrozma.*Pink Petal/);
  assert.equal(trial.t.team[0].level,51);
 }
 assert.deepEqual(ordinary('mina','lets-go-eevee').map(row=>row.key),['vermilion-city','vermilion-city']);
 for(const game of ['bundle-sm','bundle-usum']){
  const names=namesFor('trainer',game);
  assert.ok(names.includes('teacher-emily')&&!names.includes('emily'));
 }
 for(const [game,archiveId,starter] of [['sun',15,null],['ultra-moon',486,'Litten']]){
  assert.equal(ordinary('emily',game).length,0);
  const [battle]=selectedTrainerRecords('teacher-emily',game,'modern:'+game+':'+archiveId);
  assert.equal(battle.t.starter??null,starter);
 }
});

test('Malie City shows all Kantonian Gym opponents and Ryuki’s edition-specific title defenses',()=>{
 const trainers=[
  ['adrian','Smoochum','Jynx'],['blair','Cutiefly','Ribombee'],['lee','Minccino','Cinccino'],
  ['dallas','Fomantis','Lurantis'],['leader','Machoke','Machamp'],
 ];
 for(const game of ['ultra-sun','ultra-moon']){
  for(const [key,first,later] of trainers){
   const records=trainerRecords('kantonian-gym-'+key,game);
   assert.equal(records.length,2,key);
   assert.deepEqual(records.map(row=>row.t.team[0].name),[first,later]);
   assert.deepEqual(records.map(row=>row.t.team[0].level),[29,key==='leader'?56:55]);
   assert.deepEqual(records.map(row=>row.t.reward),[928,key==='leader'?1792:1760]);
   assert.ok(records.every(row=>row.t.condition.includes('once per day')&&row.t.team[0].moves.length===4),key);
   assert.match(records[0].choiceLabel,/Before becoming Champion/);
   assert.match(records[1].choiceLabel,/After becoming Champion/);
   if(key==='leader')assert.match(records[0].t.condition,/four Gym Trainers.*Surge Badge/);
  }
  const rows=trainerRecords('ryuki',game).filter(row=>!row.t.roster);
  assert.deepEqual(rows.map(row=>[row.key,row.t.team[0].level,row.t.reward]),[
   ['kantonian-gym',29,3480],['kantonian-gym',58,6960],['alola-pokemon-league',67,8040],
  ]);
  assert.match(rows[0].t.condition,/Clear the Kantonian Gym.*Dragon Scale/);
  assert.ok(rows[0].battleAliases.includes('modern:'+game+':630'));
  assert.ok(rows[1].battleAliases.includes('modern:'+game+':583'));
  assert.ok(rows[2].battleAliases.includes('reference:6fc8019a92e24228'));
 }
 for(const game of ['sun','moon']){
  assert.equal(trainerRecords('kantonian-gym-leader',game).length,0);
  const rows=trainerRecords('ryuki',game).filter(row=>!row.t.roster);
  assert.deepEqual(rows.map(row=>[row.key,row.t.team[0].level,row.t.reward]),[['alola-pokemon-league',61,7320]]);
 }
});

test('Alola story profiles preserve edition, stage, and starter-dependent moves',()=>{
 const places=['Seaward Cave','Paniola Ranch','Aether Paradise','Vast Poni Canyon'];
 for(const [game,opponent,other] of [['ultra-sun','dulse','soliera'],['ultra-moon','soliera','dulse']]){
  assert.deepEqual(trainerRecords(opponent,game).map(row=>row.t.encounterLocation),places);
  assert.deepEqual(trainerRecords(other,game),[]);
  const grunts=trainerRecords('team-rainbow-rocket-grunt',game).filter(row=>row.t.sourcedRival);
  assert.equal(grunts.length,36);
  const [takeover]=grunts;
  assert.equal(takeover.choiceLabel,'Battle Agency Takeover — Festival Plaza');
  assert.match(takeover.t.condition,/Poni Grove.*three Battle Agency rentals.*Eject Button/);
  assert.deepEqual(takeover.t.team.map(mon=>[mon.name,mon.level,mon.heldItem]),[
   ['Raticate',50,'Oran Berry'],['Arbok',50,'Lum Berry'],['Golbat',50,'Rocky Helmet'],
  ]);
  const grounds=grunts.filter(row=>row.key==='aether-paradise');
  assert.deepEqual(grounds.map(row=>row.choiceLabel),['Primeape','Persian','Haunter','Golbat'].map(
   species=>'Grounds Battle ('+species+') — Aether Paradise, Exterior',
  ));
  assert.ok(grounds.every(row=>row.t.reward===1952&&row.t.condition.includes('before Faba')));
  const entrance=grunts.find(row=>row.battleLabel.includes('Entrance Room'));
  assert.match(entrance.choiceLabel,/Multi Battle with Guzma/);
  assert.equal(entrance.t.reward,3968);
  const wing=grunts.filter(row=>row.key==='team-rockets-castle'&&row!==entrance);
  assert.equal(wing.length,30);
  assert.ok(wing.every(row=>row.t.reward===1984&&row.t.condition));
  assert.ok(wing.some(row=>row.choiceLabel.startsWith('Memory Wing Battle (Hypno)')));
  const picker=trainerPickerResult('team-rainbow-rocket-grunt','bundle-usum',origin,{trainerEncounterKey:entrance.battle});
  assert.match(picker.embeds[0].description,/Guzma/);
  assert.deepEqual(picker.trainerSelection.starters,[]);
  assert.deepEqual(entrance.t.team.map(mon=>[mon.name,mon.trainer,mon.moves.length]),[
   ['Raticate','First Grunt',4],['Fearow','Second Grunt',4],
  ]);
  const guzma=trainerRecords('guzma',game).filter(row=>row.t.sourcedRival);
  assert.equal(guzma.length,5);
  assert.equal(guzma[0].t.role,'Team Skull Boss');
  assert.match(guzma[3].choiceLabel,/Multi Battle Partner/);
  assert.equal(guzma[4].t.role,'Pokémon Trainer');
 }
 for(const [starter,move] of [['rowlet','Ember'],['litten','Water Gun'],['popplio','Leafage']]){
  const selected=trainerPickerResult('ilima','bundle-sm',origin,{starter});
  assert.equal(selected.trainerSelection.battles.length,2);
  assert.equal(selected.trainerSelection.starters.length,3);
  assert.match(selected.embeds.at(-1).description,new RegExp(move));
 }
 const rematch=trainerPickerResult('ilima','bundle-sm',origin,{trainerBattle:2});
 assert.deepEqual(rematch.trainerSelection.starters,[]);
 assert.match(rematch.embeds[0].description,/Hala/);
});

test('verified Galar trainer aliases show one class-specific lookup and keep older selections',()=>{
 const aliases=[
  ['lauren','lass-lauren','galar-route-2'],
  ['peter','schoolboy-peter','galar-route-3'],
  ['charles','musician-charles','galar-route-8'],
  ['reece','black-belt-reece','galar-route-9'],
  ['kent','gym-challenger-kent','wyndon-stadium'],
 ];
 for(const game of ['sword','shield']){
  const names=namesFor('trainer',game);
  for(const [legacy,canonical,venue] of aliases){
   assert.ok(names.includes(canonical),canonical);
   assert.ok(!names.includes(legacy),legacy);
   const verified=trainerRecords(canonical,game);
   assert.ok(verified.length&&verified.some(row=>row.key===venue),canonical);
   assert.deepEqual(trainerRecords(legacy,game),verified);
  }
 }
 const charles=trainerPickerResult('charles','bundle-swsh',origin,{});
 assert.equal(charles.embeds[0].title,'Musician Charles');
 assert.deepEqual(charles.trainerSelection.games,['bundle-swsh']);
 assert.ok(trainerRecords('charles','black').length);
 const lookups=nativeChoices('trainer',[{name:'game',value:'bundle-swsh'},{name:'name',value:'Schoolboy Peter',focused:true}]);
 assert.deepEqual(lookups,[{name:'Schoolboy Peter',value:'schoolboy-peter'}]);
});

test('Galar story and expansion cards retain edition, battle order, starter and form',()=>{
 for(const [game,legend] of [['sword','Zamazenta (Crowned)'],['shield','Zacian (Crowned)']]){
  const hop=trainerRecords('hop',game).filter(row=>row.t.sourcedRival);
  assert.equal(hop[0].choiceLabel,'First Battle — Hop’s house, Postwick');
  const postgame=hop.filter(row=>row.choiceLabel==='Postgame Rematch — Slumbering Weald');
  assert.equal(postgame.length,3);
  assert.ok(postgame.every(row=>row.t.team.at(-1).name===legend));
  const bede=trainerRecords('bede',game);
  assert.equal(bede[1].choiceLabel,'Second Battle — Galar Mine No. 2');
  assert.equal(bede[1].t.team[2].name,'Galarian Ponyta');
  const ponyta=trainerMessage('bede',game,origin,1,{battle:bede[1].battle}).embeds.find(
   embed=>embed.title?.includes('Galarian Ponyta'));
  assert.match(ponyta.thumbnail.url,/10162\.png$/);
  const marnie=trainerRecords('marnie',game).filter(row=>row.t.encounterLocation==='Spikemuth');
  assert.deepEqual(marnie.map(row=>row.t.team.at(-1).level),[60,74]);
  assert.ok(marnie.every(row=>row.t.condition.includes('once a day')));
  assert.deepEqual(trainerRecords('honey',game),[]);
  const isle='the-isle-of-armor-'+game;
  const mustard=trainerRecords('mustard',isle);
  assert.deepEqual(mustard.slice(0,4).map(row=>row.t.team[0].level),[13,61,30,70]);
  assert.equal(mustard[4].t.team.at(-1).name,'Urshifu (Rapid Strike)');
  assert.equal(mustard[6].t.team.at(-1).name,'Urshifu (Single Strike)');
  assert.deepEqual(trainerPickerResult('mustard','bundle-swsh',origin,{}).trainerSelection.starters,[]);
  const honey=trainerRecords('honey',isle);
  assert.equal(honey[0].t.team[1].name,'Galarian Darmanitan');
  assert.deepEqual(honey.map(row=>[row.t.starter,row.t.team.at(-1).name,row.t.team.at(-1).level]),[
   ['Bulbasaur','Blastoise',60],['Squirtle','Venusaur',60],
   ['Bulbasaur','Blastoise',75],['Squirtle','Venusaur',75],
  ]);
  const peony=trainerRecords('peony','the-crown-tundra-'+game);
  assert.equal(peony[0].choiceLabel,'First Battle — Slippery Slope');
  assert.match(peony[1].choiceLabel,/Daily Rematch.*legendary expeditions.*Max Lair/);
  const tournament=peony.find(row=>row.choiceLabel.startsWith('Galarian Star Tournament'));
  assert.match(tournament.t.condition,/opponent or partner/);
 }
});

test('Galar Max Raid allies have verified venues, edition teams and accurate scaling',()=>{
 const base=['sword','shield'];
 for(const edition of base){
  const [noah]=trainerRecords('max-raid-youngster-noah',edition);
  assert.equal(noah.choiceLabel,'Max Raid Battle Ally — Galar Pokémon Dens');
  assert.equal(noah.t.variableLevels,true);
  assert.match(noah.t.condition,/70% of the host’s Pokémon’s level.*Lv. 70/);
  assert.deepEqual(noah.t.team.map(mon=>[mon.name,mon.level,mon.ability,mon.heldItem]),[
   ['Qwilfish',null,'Intimidate','Focus Sash'],
  ]);
  assert.deepEqual(noah.t.team[0].moves.map(move=>move.name),['Brine','Waterfall','Poison Jab','Pin Missile']);
  assert.equal(noah.battle,'modern:'+edition+':165');
  for(const slug of ['max-raid-master-dojo-student','peonia'])assert.equal(trainerRecords(slug,edition).length,0);
  const dojo=trainerRecords('max-raid-master-dojo-student','the-isle-of-armor-'+edition);
  assert.deepEqual(dojo.map(row=>row.t.team[0].name),['Poliwhirl','Krokorok']);
  assert.ok(dojo.every(row=>row.t.variableLevels&&row.t.team[0].level==null));
  const [peonia]=trainerRecords('peonia','the-crown-tundra-'+edition);
  assert.equal(peonia.t.team[0].name,'Tyrantrum');
  const [peony]=trainerRecords('peony','the-crown-tundra-'+edition).filter(row=>row.t.variableLevels);
  assert.equal(peony.t.team[0].name,'Aggron');
  const [dojoRival]=trainerRecords(edition==='sword'?'klara':'avery','the-isle-of-armor-'+edition).filter(row=>row.t.variableLevels);
  assert.equal(dojoRival.t.team[0].name,'Galarian Slowbro');
  const milo=trainerRecords('milo',edition).filter(row=>row.choiceLabel.startsWith('Max Raid Battle Ally'));
  assert.deepEqual(milo.map(row=>row.t.team[0].name),[edition==='sword'?'Flapple':'Appletun']);
  for(const [name,area,species] of [['nessa','Hulbury Stadium','Drednaw'],['kabu','Motostoke Stadium','Centiskorch']]){
   const [ally]=trainerRecords(name,edition).filter(row=>row.choiceLabel.startsWith('Max Raid Battle Ally'));
   assert.equal(ally.t.encounterLocation,area);
   assert.equal(ally.t.team[0].name,species);
  }
  const raids=name=>trainerRecords(name,edition).filter(row=>row.choiceLabel.startsWith('Max Raid Battle Ally'));
  assert.deepEqual(raids('piers').map(row=>row.t.encounterLocation),['Turffield Stadium','Hulbury Stadium','Motostoke Stadium']);
  assert.deepEqual(raids('hop').map(row=>row.t.starter),Array(3).fill(['Grookey','Scorbunny','Sobble']).flat());
  const [gym]=trainerRecords('piers',edition);
  assert.equal(gym.t.role,'Gym Leader');
  assert.equal(gym.t.reward,7360);
  const cup=trainerRecords('piers',edition).filter(row=>row.choiceLabel.startsWith('Champion Cup Rematch'));
  assert.deepEqual(cup.map(row=>[row.t.reward,row.t.team[0].level]),[[9920,60],[11840,72]]);
 }
});

test('the Crown Tundra tournament keeps exact edition teams, roles and progression',()=>{
 const sword='the-crown-tundra-sword',shield='the-crown-tundra-shield';
 for(const [game,pair,ace] of [[sword,['klara','bea','gordie'],'Flapple'],[shield,['avery','allister','melony'],'Appletun']]){
  const other=game===sword?shield:sword;
  for(const name of pair){
   assert.equal(trainerRecords(name,game).length,1);
   assert.deepEqual(trainerRecords(name,other),[]);
  }
  assert.equal(trainerRecords('milo',game).length,1);
  assert.equal(trainerRecords('milo',game)[0].t.team.at(-1).name,ace);
  assert.deepEqual(trainerRecords('hop',game).map(row=>row.t.starter),['Grookey','Scorbunny','Sobble']);
  assert.deepEqual(trainerRecords('mustard',game).map(row=>row.t.team.at(-1).name),
   ['Urshifu (Rapid Strike)','Urshifu (Single Strike)']);
  assert.equal(trainerRecords('opal',game)[0].t.role,'Pokémon Trainer');
  assert.ok(trainerRecords('shielbert',game)[0].t.team.every(mon=>mon.moves.length));
  for(const [name,wins] of [
   ['hop',0],['marnie',0],['milo',1],['nessa',1],[pair[0],2],['kabu',3],[pair[1],3],
   [pair[2],4],['raihan',4],['bede',5],['opal',6],['piers',6],['peony',7],['mustard',8],
   ['leon',9],['sordward',15],['shielbert',15],
  ]){
   const notes=trainerRecords(name,game).filter(row=>row.choiceLabel.startsWith('Galarian Star Tournament')).map(row=>row.t.condition);
   assert.ok(notes.length,name);
   assert.ok(notes.every(note=>note.includes('They Came From The Ultra Beyond!')&&note.includes(
    wins===0?'Available as a partner when the tournament opens':('after '+wins+' tournament '+(wins===1?'win.':'wins.')),
   )),name);
  }
  const base=game===sword?'sword':'shield';
  const royal=trainerRecords(base==='sword'?'sordward':'shielbert',base);
  assert.match(royal[0].t.condition,/Champion.*Weald altar.*Rusted Sword/);
  assert.match(royal[1].t.condition,/Turffield, Hulbury and Motostoke.*Sonia’s call.*Hop/);
  assert.deepEqual(royal[1].t.team.slice(3).map(mon=>mon.level),[62,60,60]);
  assert.match(royal[2].t.condition,/stadiums.*Energy Plant lift/);
 }
});

test('the references cover every main-series edition and DLC with valid source teams',()=>{
 for(const game of gameVersions)assert.ok(referenceTrainerCount(game)>0,game);
 for(const [id,editions,name,,area,kind,,,,team,source] of getTrainerEncounters()){
  assert.ok(id&&name&&area&&kind&&editions.every(game=>gameVersions.includes(game)),name);
  assert.match(trainerSources[source],/^https:\/\/(?:www\.serebii\.net|bulbapedia\.bulbagarden\.net)\//);
  const party=JSON.parse(trainerPartyData[team]);
  assert.ok(party.length>0&&party.length<=6,name);
  for(const [pokemon,id,level] of party){
   assert.ok(pokemon&&Number.isInteger(id)&&id>0&&(level===null||Number.isInteger(level)&&level>=1&&level<=100),name+' '+pokemon);
  }
 }
});

test('reviewed Pokéarth discrepancies resolve to one party with the published species and levels',()=>{
 const sourceRows=new Map(getTrainerEncounters().map(row=>[row[0],row]));
 for(const [id,{games,party,source}] of reviewedTrainerParties){
  const [,editions,name,role]=sourceRows.get(id);
  const trainer=titledTrainer(name,role);
  for(const game of games){
   assert.ok(editions.includes(game));
   const lookup=trainer==='Fisherman Henry'&&game==='emerald'?'fisherman-henry-hoenn':trainer;
   const rows=trainerRecords(lookup,game);
   assert.equal(rows.length,1,trainer+' in '+game);
   const [row]=rows;
   assert.equal(row.reference,'reference:'+id);
   assert.equal(row.t.source,source);
   assert.deepEqual(row.t.team.map(mon=>[mon.name,mon.level]),party);
   assert.ok(row.t.team.every(mon=>mon.moves.length));
  }
 }
 const carolina=nativeChoices('trainer',[{name:'name',value:'carolina',focused:true}]);
 assert.deepEqual(carolina.filter(option=>/^Cool ?trainer Carolina$/i.test(option.name)),[
  {name:'Cooltrainer Carolina',value:'cooltrainer-carolina'},
 ]);
});

test('original Kanto venue tables replace conflicting parties and corroborate floors',()=>{
 for(const game of ['red','blue','yellow','red-japan','green-japan','blue-japan']){
  const route=trainerRecords('bug-catcher',game).filter(row=>row.key==='kanto-route-6');
  assert.deepEqual(route.map(row=>row.t.team.map(mon=>[mon.name,mon.level])),[
   [['Weedle',16],['Caterpie',16],['Weedle',16]],[['Butterfree',20]],
  ],game);
  assert.ok(route.every(row=>row.t.team.every(mon=>mon.moves.length)&&
   row.t.extraSources.some(source=>source.endsWith('/Kanto_Route_6#Trainers'))));
  const sailors=trainerRecords('sailor',game).filter(row=>row.key==='ss-anne');
  const horsea=sailors.filter(row=>row.t.team.every(mon=>mon.name==='Horsea'));
  assert.equal(horsea.length,1,game);
  assert.equal(horsea[0].t.team.length,3);
  assert.match(horsea[0].battleLabel,/B1F/);
 }
 const japanese=trainerRecords('bug-catcher','bundle-rbg-jp').filter(row=>row.key==='kanto-route-6');
 assert.equal(japanese.length,2);
 assert.ok(japanese.every(row=>row.editions.length===3));
 const yellow=trainerRecords('jessie-james','yellow');
 assert.equal(yellow.length,4);
 assert.ok(yellow.every(row=>row.t.team.length===3));
});

test('both Let’s Go editions expose the 145 Master Trainer battles and Red’s unlock',()=>{
 assert.equal(kantoMasterTrainerBattles.length,145);
 assert.equal(new Set(kantoMasterTrainerBattles.map(row=>row.team[0].name)).size,145);
 for(const game of ['lets-go-pikachu','lets-go-eevee']){
  const names=new Set(namesFor('trainer',game));
  for(const battle of kantoMasterTrainerBattles){
   assert.ok(names.has(battle.trainerKey),battle.trainerKey);
   const rows=trainerRecords(battle.trainerKey,game);
   assert.equal(rows.length,1,battle.trainerKey);
   assert.deepEqual(rows[0].t.team,battle.team);
   assert.ok(rows[0].verified&&rows[0].t.team[0].moves.length);
  }
  const [red]=trainerRecords('red',game);
  assert.equal(red.key,'indigo-plateau');
  assert.match(red.t.condition,/Defeat at least six Master Trainers/);
 }
 const louey=trainerMessage('bird-keeper-louey','bundle-lgpe',origin);
 assert.equal(louey.embeds[0].title,'Bird Keeper Louey');
 assert.equal(louey.embeds[1].title,'Pidgey • Lv. 65');
 assert.match(louey.embeds[1].description,/Fly\n• Toxic\n• Protect\n• Roost/);
 assert.ok(louey.embeds[1].thumbnail?.url);
});

test('Johto rematches and ship battles follow the published edition and order',()=>{
 for(const game of ['heartgold','soulsilver']){
  const liz=trainerRecords('picnicker-liz',game);
  assert.deepEqual(liz.map(row=>row.t.team[0].level),[8,35,39,47]);
  assert.ok(liz.every(row=>row.key==='johto-route-32'&&row.verified));
  assert.match(liz[3].battleLabel,/Third Rematch Onward/);
  assert.match(liz[3].t.condition,/Thursday Day/);
  const kenji=trainerRecords('black-belt-kenji',game);
  assert.deepEqual(kenji.map(row=>row.t.team[0].level),[28,27,30,41]);
  assert.ok(kenji.every(row=>row.key==='johto-route-45'&&row.t.team.every(mon=>mon.moves.length)));
  assert.deepEqual(kenji[3].t.team.map(mon=>mon.name),['Onix','Hitmonlee','Onix','Machamp']);
  for(const name of ['pokefan-derek','pokefan-beverly','juggler-irwin'])assert.equal(trainerRecords(name,game).length,1,name);
  const fritz=trainerRecords('juggler-fritz',game);
  assert.equal(fritz.length,1);
  assert.equal(fritz[0].key,'ss-aqua');
  assert.match(fritz[0].battleLabel,/First Voyage Battle/);
  assert.deepEqual(fritz[0].t.team.map(mon=>mon.name),['Mr. Mime','Machoke','Magmar']);
  const twins=trainerRecords('twins-meg-peg',game);
  assert.equal(twins.length,1);
  assert.equal(twins[0].key,'ss-aqua');
 }
 const joey=trainerRecords('youngster-joey','crystal');
 assert.deepEqual(joey.map(row=>row.t.team[0].level),[4,15,21,30,37]);
 assert.match(joey[4].t.condition,/After becoming Champion/);
 assert.equal(trainerRecords('pokefan-derek','crystal').length,1);
 const derek=trainerRecords('pokefanm-derek','gold');
 assert.deepEqual(derek.map(row=>row.t.team[0].level),[17,19,36]);
 assert.match(derek[1].t.condition,/After reaching the Lake of Rage/);
 const colin=trainerRecords('pokefan-colin','crystal');
 assert.ok(colin.some(row=>row.key==='ss-aqua'&&row.t.team[0].name==='Delibird'));
});

test('new Kanto, Sinnoh and Hisui trainer lookups render the documented team',()=>{
 const brock=trainerRecords('brock','red-japan').find(row=>row.t.team.some(mon=>mon.name==='Onix'));
 assert.equal(brock.t.role,'Gym Leader');
 assert.deepEqual(brock.t.team.map(mon=>[mon.name,mon.level]),[['Geodude',12],['Onix',14]]);
 const trace=game=>referenceTrainerBattles('trace',game).find(row=>row.key==='pallet-town').t.team[0].name;
 assert.equal(trace('lets-go-pikachu'),'Eevee');
 assert.equal(trace('lets-go-eevee'),'Pikachu');
 const palmer=trainerRecords('palmer','brilliant-diamond').find(row=>row.t.condition?.includes('21st Battle'));
 assert.equal(palmer.t.team.length,3);
 assert.ok(palmer.t.team.every(mon=>mon.level===50));
 assert.ok(palmer.t.team.some(mon=>mon.name==='Rhyperior'));
 const solitude=trainerRecords('ingo','legends-arceus').find(row=>row.t.condition==='Use Rowlet');
 assert.equal(solitude.t.team[0].name,'Cyndaquil');
 assert.equal(solitude.t.team[0].level,84);
 const calvin=trainerRecords('calvin','ruby').find(row=>row.t.team[0].level===5);
 assert.equal(calvin.key,'hoenn-route-102');
});

test('Hisui possessives render in suggestions and battle titles with stable lookups',()=>{
 for(const [name,display] of [['beni','Beni'],['kamado','Kamado']]){
  const options=[{name:'game',value:'bundle-pla'},{name:'name',value:name,focused:true}];
  assert.deepEqual(nativeChoices('trainer',options),[{name:'Galaxy Team’s '+display,value:name}]);
  assert.equal(trainerMessage(name,'bundle-pla',origin).embeds[0].title,'Galaxy Team’s '+display);
  assert.deepEqual(trainerRecords('galaxy-team-s-'+name,'bundle-pla'),trainerRecords(name,'bundle-pla'));
 }
 assert.equal(trainerRecords('volo','bundle-pla').length,5);
});

test('Hisui trainer cards retain story order and choose a starter only when it changes the team',()=>{
 const game='bundle-pla';
 for(const [name,player] of [['akari','Rei'],['rei','Akari']]){
  const first=trainerPickerResult(name,game,origin,{});
  assert.equal(first.trainerSelection.battles.length,6);
  assert.match(first.trainerSelection.battles[3],/Before Request 98/);
  assert.match(first.trainerSelection.battles[4],/Ginkgo Landing/);
  assert.deepEqual(first.trainerSelection.starters,[]);
  assert.match(first.embeds[0].description,new RegExp('play as '+player));
  assert.equal(first.embeds[1].title,'Pikachu • Lv. 9');
  const after=trainerPickerResult(name,game,origin,{trainerBattle:6,starter:'oshawott'});
  assert.deepEqual(after.trainerSelection.starters.map(option=>option.label),['Rowlet','Cyndaquil','Oshawott']);
  assert.match(after.embeds[0].description,/After Request 98/);
  assert.ok(after.embeds.some(embed=>embed.title==='Infernape • Lv. 63'));
 }
 const kamado=trainerRecords('kamado',game);
 assert.deepEqual(kamado.slice(0,3).map(row=>row.t.encounterLocation),[
  'Temple of Sinnoh','Prelude Beach','Jubilife Village, Training Grounds',
 ]);
 assert.equal(kamado[0].t.team[0].name,'Hisuian Braviary');
 assert.match(kamado.at(-1).choiceLabel,/Subsequent Clears/);
 const volo=trainerRecords('volo',game);
 assert.deepEqual(volo.map(row=>row.t.role),[
  'Ginkgo Guild Member','Ginkgo Guild Member','Pokémon Wielder','Pokémon Wielder','Pokémon Wielder',
 ]);
 const ingo=trainerRecords('ingo',game);
 assert.equal(ingo.filter(row=>row.t.condition.startsWith('Use ')).length,242);
 assert.match(ingo[0].choiceLabel,/Clamberclaw Cliffs/);
 assert.match(ingo[3].choiceLabel,/Alpha Team/);
 assert.match(ingo[4].choiceLabel,/Path of Solitude/);
 const coin=trainerRecords('the-bandit-coin',game);
 assert.match(coin[0].choiceLabel,/First Battle — Golden Lowlands/);
 assert.deepEqual(coin[0].t.team.map(mon=>[mon.name,mon.level,mon.moves.map(move=>move.name)]),
  [['Toxicroak',23,['Venoshock','Rock Smash']]]);
 assert.match(coin[1].choiceLabel,/Second Battle — Molten Arena/);
 assert.match(coin[2].choiceLabel,/Wandering Rematch/);
});

test('Miss Fortune sisters each show five roaming venues with the two published team stages',()=>{
 const locations={
  charm:['deertrack-heights','sludge-mound','castaway-shore','clamberclaw-cliffs','icebound-falls'],
  clover:['natures-pantry','cottonsedge-prairie','hideaway-bay','wayward-wood','avaluggs-legacy'],
  coin:['deertrack-path','gapejaw-bog','spring-path','celestica-trail','avalanche-slopes'],
 };
 const game='bundle-pla';
 for(const [name,venues] of Object.entries(locations)){
  const lookup='the-bandit-'+name;
  const records=trainerRecords(lookup,game);
  const roaming=records.filter(row=>row.choiceLabel.startsWith('Wandering Rematch'));
  assert.deepEqual(roaming.map(row=>row.key),venues.flatMap(venue=>[venue,venue]));
  assert.ok(records.every(row=>row.verified&&row.t.team.every(mon=>mon.moves.length)));
  const picker=trainerPickerResult(lookup,game,origin,{trainerBattle:records.length});
  assert.equal(new Set(picker.trainerSelection.battles).size,records.length);
  assert.deepEqual(picker.trainerSelection.starters,[]);
  assert.match(picker.embeds[0].description,/Mission 18/);
  assert.match(picker.embeds[1].description,/\*\*Possible levels\*\* · /);
  const early=trainerPickerResult(lookup,game,origin,{trainerBattle:records.length-1});
  assert.match(early.embeds[0].description,/Mission 10/);
 }
 const oldCliff=selectedTrainerRecords('the-bandit-charm',game,'reference:05f4ad99ac1a7cf6');
 assert.equal(oldCliff.length,1);
 assert.equal(oldCliff[0].key,'clamberclaw-cliffs');
 assert.deepEqual(oldCliff[0].t.team[1].possibleLevels,[44,47,50,53,56,59,62,65]);
 assert.equal(oldCliff[0].t.team[1].moves.at(-1).name,'Shadow Ball');
 const oldBay=selectedTrainerRecords('the-bandit-clover',game,'reference:5d971224802d1c68');
 assert.equal(oldBay[0].key,'hideaway-bay');
 assert.deepEqual(oldBay[0].t.team[0].possibleLevels,[38,41]);
 assert.equal(oldBay[0].t.team[0].moves[1].name,'Energy Ball');
 const oldTrail=selectedTrainerRecords('the-bandit-coin',game,'reference:fe93a40bc2b72a9e');
 assert.equal(oldTrail[0].key,'celestica-trail');
 assert.equal(oldTrail[0].t.team[0].moves.at(-1).name,'Close Combat');
 const choices=nativeChoices('trainer',[{name:'name',value:'coin',focused:true}]);
 assert.equal(choices.filter(choice=>choice.value==='the-bandit-coin').length,1);
 assert.ok(choices.some(choice=>choice.name==='Lass Coin'&&choice.value==='coin'));
});

test('Paldea mountain trainers retain the passage venue and published Pokémon forms',()=>{
 for(const game of ['scarlet','violet']){
  const [carolina]=trainerRecords('artist-carolina',game);
  assert.equal(carolina.key,'dalizapa-passage');
  assert.match(carolina.choiceLabel,/Dalizapa Passage, Glaseado Mountain/);
  assert.equal(carolina.t.team[0].name,'Florges (White Flower)');
  assert.match(carolina.t.team[0].sprite,/0671-White\.png/);
  assert.equal(trainerRecords('musician-julia',game)[0].t.team[0].name,'Toxtricity (Amped)');
  assert.equal(trainerRecords('courier-martin',game)[0].t.team[0].id,10250);
  const emilio=trainerRecords('student-emilio',game);
  assert.equal(emilio.length,1);
  assert.equal(emilio[0].t.team[0].name,'Tauros (Paldean Combat Breed)');
 }
});

test('Paldea Gym Test opponents use their published names, venues and order',()=>{
 const game='bundle-sv';
 const cases=[
  ['gym-trainer-marti','391','First Gym Test Battle — Levincia',/first round/],
  ['gym-trainer-michael','392','Second Gym Test Battle — Levincia',/second round/],
  ['gym-trainer-emily','397','First Gym Test Battle — Alfornada, practice field',/first round/],
  ['gym-trainer-rafael','398','Second Gym Test Battle — Alfornada, practice field',/second round/],
  ['gym-trainer-tas','401','First Gym Test Double Battle — Montenevera, concert stage',/first of three/],
  ['gym-trainer-lani','402','Second Gym Test Double Battle — Montenevera, concert stage',/Defeat Tas/],
  ['gym-trainer-mc-sledge','403','Third Gym Test Double Battle — Montenevera, concert stage',/Defeat Lani/],
  ['gym-trainer-hugo','410','Gym Test Battle — Porto Marinada, market',/wallet/],
  ['gym-trainer-esmeralda','413','Optional Gym Test Battle — Cortondo, Olive Roll field',/shortcut/],
  ['gym-trainer-antonio','414','Optional Gym Test Battle — Cortondo, Olive Roll field',/shortcut/],
  ['student-santiago','418','Optional Gym Test Battle — Medali',/secret menu item/],
  ['student-gisela','419','Optional Gym Test Battle — Medali',/secret menu item/],
  ['student-adara','420','Optional Gym Test Battle — Medali',/secret menu item/],
 ];
 for(const [name,id,label,condition] of cases){
  const rows=trainerRecords(name,game);
  const [test]=rows.filter(row=>row.choiceLabel===label);
  assert.ok(test?.verified&&test.t.team.every(mon=>mon.moves.length),name);
  assert.match(test.t.condition,condition);
  assert.deepEqual(test.editions,['scarlet','violet']);
  for(const edition of test.editions)assert.deepEqual(selectedTrainerRecords(name,game,'modern:'+edition+':'+id),[test]);
 }
 const names=namesFor('trainer',game);
 for(const name of ['gym-denki-01','gym-esper-01','yuutan','gym-trainer-alonso','gym-trainer-diego'])assert.ok(!names.includes(name),name);
 const [iker]=trainerRecords('courier-iker',game);
 assert.ok(iker?.verified);
 assert.deepEqual(iker.battleAliases,['modern:scarlet:2','modern:violet:2']);
 const [penny]=trainerRecords('penny',game);
 assert.equal(penny.t.encounterLocation,'Academy Schoolyard');
 assert.match(penny.t.condition,/after dark/);
});

test('Medali students stay separate from their namesakes in the global trainer search',()=>{
 for(const [name,oldTitle,studentTitle] of [
  ['santiago','Psychic Santiago','Student Santiago'],
  ['gisela','Maid Gisela','Student Gisela'],
 ]){
  const choices=nativeChoices('trainer',[{name:'name',value:name,focused:true}]);
  const student='student-'+name;
  assert.equal(choices.find(choice=>choice.value===name)?.name,oldTitle);
  assert.equal(choices.find(choice=>choice.value===student)?.name,studentTitle);
  const active=trainerPickerResult(student,'bundle-sv',origin,{});
  assert.deepEqual(active.trainerSelection.games,['bundle-sv']);
  assert.equal(active.embeds[0].title,studentTitle);
  assert.match(active.embeds[0].description,/secret menu item/);
  assert.throws(()=>trainerPickerResult(name,'bundle-sv',origin,{}),/No recorded battles/);
 }
 const swimmer=trainerPickerResult('swimmer-m-santiago','bundle-emerald',origin,{});
 assert.equal(swimmer.embeds[0].title,'Swimmer Santiago');
 assert.deepEqual(swimmer.trainerSelection.games,['bundle-emerald']);
});

test('Paldea DLC trainer slots use their documented names, venues and edition badges',()=>{
 const options=name=>[{name:'game',value:'bundle-sv'},{name:'name',value:name,focused:true}];
 const placeholders=/\bdlc[12]\b|challenge-\d|side-villager/;
 assert.ok(namesFor('trainer','bundle-sv').every(name=>!placeholders.test(name)));
 assert.deepEqual(nativeChoices('trainer',options('kazuaki')),[{name:'Festival Boy Kazuaki',value:'kazuaki'}]);
 assert.deepEqual(nativeChoices('trainer',options('imani')),[{name:'Student Imani',value:'imani'}]);
 const kazuaki=trainerRecords('kazuaki','bundle-sv');
 assert.deepEqual(kazuaki.map(r=>r.choiceLabel),['Battle — Kitakami Road','Battle — Kitakami Road · Postgame']);
 assert.ok(kazuaki.every(r=>r.verified&&r.editions.join()=== 'the-teal-mask-scarlet,the-teal-mask-violet'));
 assert.deepEqual(selectedTrainerRecords('kazuaki','bundle-sv','modern:violet:529'),[kazuaki[0]]);
 assert.deepEqual(trainerRecords('kazuaki','scarlet'),[]);
 const imani=trainerRecords('imani','bundle-sv');
 assert.deepEqual(imani.map(r=>r.battleLabel),['Double Battle — Savanna Biome']);
 assert.deepEqual(imani[0].editions,['the-indigo-disk-scarlet','the-indigo-disk-violet']);
 const card=trainerMessage('imani','bundle-sv',origin,1,{emojiIds:{'the-indigo-disk-scarlet':'101','the-indigo-disk-violet':'102'}});
 assert.match(card.embeds[0].description,/<:rd_the_indigo_disk_scarlet:101> <:rd_the_indigo_disk_violet:102>/);
 assert.equal(trainerRecords('perrin','bundle-sv')[0].t.name,'Perrin');
 assert.deepEqual(trainerRecords('crispin','bundle-sv').map(row=>row.choiceLabel),
  ['BB League Elite Four Battle — Savanna Plaza','Daily Rematch — League Club Room']);
});

test('Paldea trainers preserve starter, academy edition, tournament progression and raid scaling',()=>{
 const game='bundle-sv';
 const nemona=trainerRecords('nemona','scarlet');
 assert.equal(nemona.length,30);
 assert.deepEqual(nemona.slice(0,3).map(row=>[row.t.starter,row.t.team[0].name]),[
  ['Sprigatito','Quaxly'],['Fuecoco','Sprigatito'],['Quaxly','Fuecoco'],
 ]);
 assert.equal(nemona[18].t.role,'Champion');
 assert.match(nemona.at(-1).choiceLabel,/After Mochi Mayhem/);
 assert.equal(nemona.at(-1).t.team.at(-1).level,87);
 for(const [edition,academy,professor,opposite,legend] of [
  ['scarlet','Naranja Academy','sada','turo','Koraidon'],['violet','Uva Academy','turo','sada','Miraidon'],
 ]){
  const clavell=trainerPickerResult('clavell',game,origin,{trainerEdition:edition,starter:'sprigatito'});
  assert.match(clavell.embeds[0].description,new RegExp(academy));
  assert.equal(clavell.embeds.at(-1).title,'Skeledirge • Lv. 61');
  assert.match(clavell.embeds.at(-1).description,/Tera type.*Fire/);
  const rows=trainerRecords(professor,edition);
  assert.deepEqual(rows.map(row=>row.t.team.length),[6,1]);
  assert.equal(rows[1].t.name,'Paradise Protection Protocol');
  assert.equal(rows[1].t.team[0].name,legend);
  assert.deepEqual(trainerRecords(opposite,edition),[]);
  assert.deepEqual(trainerRecords('penny',edition).slice(-3).map(row=>row.t.team.at(-1).level),[70,78,85]);
  const mobile=trainerMessage('mela',edition,origin).embeds.at(-1);
  assert.equal(mobile.title,'Schedar Starmobile • Lv. 26');
  assert.match(mobile.description,/\*\*Type:\*\* Fire\n/);
  assert.match(mobile.description,/Blazing Torque/);
  assert.match(mobile.thumbnail.url,/Starmobile_Schedar\.png$/);
 }
 assert.deepEqual(trainerRecords('hassel','scarlet').map(row=>row.t.team.at(-1).level),[61,68,83]);
 assert.match(trainerRecords('team-star-member-inugaya','scarlet')[0].choiceLabel,/Ruchbah Squad/);
 assert.equal(trainerRecords('team-star-member-tanaka','violet')[0].t.name,'Carmen');
 const austin=trainerRecords('raid-partner-01','scarlet');
 assert.deepEqual(austin.map(row=>row.t.team[0].name),['Growlithe','Camerupt','Arcanine']);
 assert.ok(austin.every(row=>row.t.team[0].level===null&&row.t.condition.includes('80%')));
 assert.deepEqual(nativeChoices('trainer',[{name:'game',value:game},{name:'name',value:'sada',focused:true}]),[
  {name:'AI Sada',value:'sada'},
 ]);
});

test('Paldea Gym inspections and Team Star leaders show how to trigger their battles',()=>{
 for(const game of ['scarlet','violet']){
  for(const leader of ['katy','brassius','iono','kofu','larry','ryme','tulip','grusha']){
   const inspection=trainerRecords(leader,game).find(row=>row.t.condition.includes('before entering the Academy Ace Tournament'));
   assert.match(inspection.choiceLabel,/^Rematch — /);
   assert.equal(inspection.t.source,'https://www.serebii.net/scarletviolet/gymrematches.shtml');
  }
  for(const boss of ['giacomo','mela','atticus','ortega','eri']){
   const rows=trainerRecords(boss,game);
   const first=rows.find(row=>row.choiceLabel.startsWith('First Battle'));
   const later=rows.find(row=>row.choiceLabel.startsWith('Daily Rematch'));
   assert.match(first.t.condition,/30 Pokémon in 10 minutes/);
   assert.match(first.t.team.at(-1).name,/Starmobile/);
   assert.ok(first.t.extraSources.includes('https://www.serebii.net/scarletviolet/starfallstreet.shtml'));
   assert.match(later.t.condition,/once per day/);
  }
 }
});

test('Paldea story trainers stay separate from the older opponents with the same names',()=>{
 for(const [name,title,previousGames] of [
  ['penny','Pokémon Trainer Penny',['bundle-platinum','bundle-hgss','bundle-xy']],
  ['eri','Team Star Boss Eri',['bundle-bw']],
  ['rika','Elite Four Rika',['bundle-sm','bundle-usum']],
  ['poppy','Elite Four Poppy',['bundle-sm','bundle-usum','bundle-swsh']],
  ['giacomo','Team Star Boss Giacomo',['bundle-xy','bundle-oras']],
 ]){
  const choices=nativeChoices('trainer',[{name:'name',value:name,focused:true}]);
  assert.equal(choices.find(choice=>choice.value===name)?.name,title);
  assert.ok(choices.some(choice=>choice.value===name+'-other-trainers'),name);
  assert.deepEqual(trainerPickerResult(name,'bundle-sv',origin,{}).trainerSelection.games,['bundle-sv']);
  const old=trainerPickerResult(name+'-other-trainers',previousGames[0],origin,{});
  assert.deepEqual(old.trainerSelection.games,previousGames);
 }
});

test('Kitakami story stages, clan battles and Mochi Mayhem pairings retain the published teams',()=>{
 for(const game of ['the-teal-mask-scarlet','the-teal-mask-violet']){
  const kieran=trainerRecords('kieran',game);
  assert.equal(kieran.length,13);
  assert.deepEqual(kieran.slice(0,6).map(row=>row.t.team[0].level),[12,59,15,62,22,64]);
  assert.match(kieran[9].choiceLabel,/Fifth Battle \(After The Way Home\).*Dreaded Den/);
  assert.deepEqual(kieran.slice(10).map(row=>row.t.encounterLocation),[
   'Mossui Town, outside the Community Center','Reveler’s Road, outside Kitakami Hall','Mossui Town, by Peachy’s',
  ]);
  assert.ok(kieran.slice(10).every(row=>row.t.condition.includes('Mythical Pecha Berry')&&row.t.team[0].level===85));
  assert.match(kieran[10].choiceLabel,/Mochi Mayhem Multi Battle Partner vs\. Shige & Aya/);
  assert.match(kieran[11].choiceLabel,/vs\. Yukito & Hideko/);
  assert.match(kieran[12].choiceLabel,/vs\. Arven & Penny/);
  assert.deepEqual(selectedTrainerRecords('kieran',game,'mossui-town:11:mossui-town-or-reveler-s-road'),[kieran[10]]);
  const carmine=trainerRecords('carmine',game);
  assert.equal(carmine.length,14);
  assert.deepEqual(carmine.slice(4,6).map(row=>[row.t.encounterLocation,row.t.team.at(-1).name]),[
   ['Crystal Pool','Poltchageist'],['Crystal Pool','Sinistcha'],
  ]);
  for(const [location,opponent] of [['Wistful Fields','Munkidori'],['Paradise Barrens','Okidogi'],['Oni Mountain','Fezandipiti']]){
   const partners=carmine.filter(row=>row.t.encounterLocation===location);
   assert.equal(partners.length,2);
   assert.ok(partners.every(row=>row.choiceLabel.includes(opponent)&&row.t.condition.includes('any order')));
   assert.deepEqual(partners.map(row=>row.t.team[0].level),[28,70]);
  }
  const [original]=selectedTrainerRecords('carmine',game,'wistful-fields:8:wistful-fields-paradise-barrens-and-oni-mountain');
  assert.match(original?.choiceLabel,/Munkidori \(After The Way Home\)/);
  const pair=trainerRecords('penny',game);
  assert.equal(pair.length,1);
  assert.deepEqual(trainerRecords('arven',game),pair);
  assert.deepEqual(pair[0].t.team.map(mon=>mon.trainer),['Arven','Arven','Arven','Penny','Penny','Penny']);
  assert.match(pair[0].t.condition,/After defeating Yukito and Hideko/);
  assert.equal(trainerRecords('muramasa',game)[0].t.team.at(-1).name,'Kingambit');
  assert.match(trainerRecords('muramasa',game)[0].t.condition,/Defeat the other seven/);
  assert.deepEqual(trainerRecords('onare',game).map(row=>row.t.team.at(-1).level),[65,65,69]);
  assert.match(trainerRecords('perrin',game)[0].t.condition,/150 Pokémon/);
 }
 const search=name=>nativeChoices('trainer',[{name:'game',value:'bundle-sv'},{name:'name',value:name,focused:true}]);
 assert.deepEqual(search('yukito'),[{name:'Yukito & Hideko',value:'yukito-hideko'}]);
 assert.deepEqual(search('shige'),[{name:'Shige & Aya',value:'shige-aya'}]);
 assert.ok(search('aya').some(choice=>choice.name==='Shige & Aya'&&choice.value==='shige-aya'));
 const battleTowerChoices=nativeChoices('trainer',[{name:'game',value:'bundle-swsh'},{name:'name',value:'aya',focused:true}]);
 assert.ok(battleTowerChoices.some(choice=>choice.name==='Aya'&&choice.value==='aya'));
 assert.ok(trainerRecords('aya','sword').length>0);
 assert.equal(trainerRecords('aya','the-teal-mask-scarlet')[0].t.name,'Shige & Aya');
 assert.match(trainerRecords('kotetsu','the-teal-mask-violet')[0].t.condition,/Crystal Pool/);
});

test('Kitakami rivals are distinct from the Swimmer and Artist with the same names',()=>{
 const searches=[
  ['carmine','artist-carmine','Artist♀ Carmine',['bundle-xy','bundle-oras']],
  ['kieran','swimmer-m-kieran','Swimmer ♂ Kieran',['bundle-xy']],
 ];
 for(const [name,namesake,title,bundles] of searches){
  const choices=nativeChoices('trainer',[{name:'name',value:name,focused:true}]);
  assert.equal(choices.find(choice=>choice.value===name)?.name,'Pokémon Trainer '+name[0].toUpperCase()+name.slice(1));
  assert.equal(choices.find(choice=>choice.value===namesake)?.name,title);
  assert.deepEqual(trainerPickerResult(name,'bundle-sv',origin,{}).trainerSelection.games,['bundle-sv']);
  assert.deepEqual(trainerPickerResult(namesake,'bundle-xy',origin,{}).trainerSelection.games,bundles);
  const url=origin+'/?rdcmd=trainer&rdname='+name+'&rdgame=bundle-xy&rdtrainer=1';
  const menu={custom_id:'rdguide:trainer:'+owner+':trainer-battle:1',values:['1']};
  const oldCard=readGuideControl(menu,owner,{embeds:[{url}]},origin);
  assert.equal(trainerPickerResult(oldCard.name,oldCard.game,origin,{}).embeds[0].title,title);
 }
 const records=trainerRecords('swimmer-m-kieran','bundle-xy');
 assert.equal(records.length,1);
 const [record]=records;
 assert.equal(record.key,'azure-bay');
 assert.equal(record.t.reward,432);
 assert.deepEqual(record.editions,['x','y']);
 assert.deepEqual(record.t.team.map(mon=>[mon.name,mon.level,mon.ability,mon.moves.map(move=>move.name)]),[
  ['Remoraid',27,'Sniper',['Aurora Beam','Bubble Beam','Focus Energy','Water Pulse']],
  ['Skrelp',27,'Poison Point',['Acid','Camouflage','Poison Tail','Water Pulse']],
  ['Wailmer',27,'Oblivious',['Astonish','Water Pulse','Mist','Rest']],
 ]);
 assert.deepEqual(selectedTrainerRecords('swimmer-m-kieran','bundle-xy','reference:240c7351ca2e5e61'),[record]);
 assert.ok(trainerRecords('artist-carmine','omega-ruby').every(row=>row.t.roster&&row.key==='battle-maison'));
});

test('Blueberry battles preserve the trial venues, daily rematches and secret director battle',()=>{
 for(const game of ['the-indigo-disk-scarlet','the-indigo-disk-violet']){
  const lacey=trainerRecords('lacey',game);
  assert.deepEqual(lacey.map(row=>row.t.encounterLocation),[
   'Blueberry Academy, Entrance','Coastal Plaza','League Club Room',
  ]);
  assert.deepEqual(lacey.map(row=>row.t.team.at(-1).level),[72,80,85]);
  assert.match(lacey[2].t.condition,/once per day/);
  for(const [name,plaza] of [['crispin','Savanna'],['amarys','Canyon'],['drayton','Polar']]){
   const rows=trainerRecords(name,game);
   assert.equal(rows[0].t.encounterLocation,plaza+' Plaza');
   assert.equal(rows[1].t.encounterLocation,'League Club Room');
   assert.ok(rows.every(row=>row.t.team.every(mon=>mon.moves.length)));
  }
  const kieran=trainerRecords('kieran',game);
  assert.deepEqual(kieran.map(row=>row.t.team.length),[6,1,5,6]);
  assert.equal(kieran[1].t.team[0].name,'Terapagos');
  assert.match(kieran[2].choiceLabel,/Terapagos Multi Battle Partner/);
  assert.match(kieran[2].t.condition,/after Carmine’s Sinistcha faints/);
  assert.match(trainerRecords('carmine',game)[1].t.condition,/joins as an ally against Stellar Form Terapagos/);
  assert.equal(selectedTrainerRecords('carmine',game,'reference:c9e206d9a2ba071c')[0].key,'area-zero-underdepths');
  assert.match(kieran[3].t.condition,/Complete Mochi Mayhem/);
  assert.match(trainerRecords('carmine',game).at(-1).t.condition,/Complete Mochi Mayhem/);
  assert.match(trainerRecords('rika',game)[0].t.condition,/Complete 5 League Club trades/);
  assert.match(trainerRecords('geeta',game)[0].t.condition,/Complete 8 League Club trades/);
  assert.match(trainerRecords('tyme',game)[0].t.condition,/Complete 3 League Club trades and form a bond/);
  const [cyrano]=trainerRecords('saffron',game);
  assert.match(cyrano.choiceLabel,/Secret Double Battle \(as Saffron\)/);
  assert.match(cyrano.t.condition,/Trade with ten other special coaches/);
  assert.match(cyrano.t.condition,/secret boss request/);
  assert.equal(cyrano.t.team.at(-1).teraType,'Rock');
  assert.equal(trainerRecords('nemona',game).length,3);
 }
 assert.deepEqual(trainerRecords('cyrano','scarlet'),[]);
});

test('Blueberry trials give the student class, venue and unlock rule',()=>{
 const game='the-indigo-disk-scarlet';
 for(const name of ['craig','ray','winter']){
  const record=trainerRecords(name,game).find(row=>row.key==='polar-plaza');
  assert.equal(record.t.role,'Student');
  assert.equal(record.t.reward,6800);
  assert.match(record.choiceLabel,/Terarium-Only Battle Trial Double Battle — Polar Plaza/);
  assert.match(record.t.condition,/Tera Raid catches do not qualify/);
 }
 for(const [name,reward] of [['carmela',6600],['julienne',6600],['roux',7500]]){
  const [record]=trainerRecords(name,game);
  assert.equal(record.t.role,'Student');
  assert.equal(record.t.reward,reward);
  assert.match(record.choiceLabel,/Super Spicy Sandwich Trial Double Battle — Savanna Plaza/);
  assert.match(record.t.condition,/earn sandwich ingredients/);
 }
 const [rayford]=trainerRecords('rayford',game);
 assert.equal(rayford.t.role,'Student');
 assert.equal(rayford.key,'polar-biome');
 assert.deepEqual(trainerRecords('league-club-rayford',game),[rayford]);
});

test('Blueberry instructors share one club card and retain their separate tournament fights',()=>{
 const game='the-indigo-disk-scarlet';
 const names=namesFor('trainer',game);
 for(const [name,clubAlias,academyAlias] of [
  ['dendra','4a9dccfda0b24d90','1316c65039c6957e'],
  ['hassel','021ee649853d5803','ff0078db312432a8'],
  ['jacq','67043a8d01018655',null],
  ['miriam','5c4bacd7e810e23b','58dec307376f15d1'],
  ['raifort','9f17135a85cc008c','3890905d1306b04a'],
  ['saguaro','cbada83d8a843ab2','55b4633098731ae5'],
  ['salvatore','207ea403fdaedf58','409cc2d2c06402b2'],
  ['tyme','51008fdfbdebd54d','74dd38193af1d7e6'],
 ]){
  const records=trainerRecords(name,game);
  assert.equal(records.length,1,name);
  const [club]=records;
  assert.equal(club.t.role,'Instructor');
  assert.equal(club.t.encounterLocation,'League Club Room');
  assert.ok(names.includes(name));
  assert.ok(!names.includes(name+'-the-instructor')&&!names.includes('instructor-'+name));
  assert.deepEqual(trainerRecords(name+'-the-instructor',game),[club]);
  assert.deepEqual(selectedTrainerRecords(name,game,'reference:'+clubAlias),[club]);
  if(academyAlias)assert.equal(selectedTrainerRecords(name,'bundle-sv','reference:'+academyAlias)[0].key,'mesagoza');
 }
});

test('Blueberry coach and director lookups retain their original club battle links',()=>{
 const edition='the-indigo-disk-scarlet';
 const names=namesFor('trainer',edition);
 for(const [name,oldKey,id,condition] of [
  ['rika','rika-of-the-elite-four','d1822fed8c422492',/5 League Club trades/],
  ['poppy','poppy-of-the-elite-four','a73d649352e94d44',/5 League Club trades/],
  ['geeta','top-champion-geeta','1858d1741efbba16',/8 League Club trades/],
  ['cyrano','blueberry-academy-director-cyrano','0a9b0359b0953ed6',/secret boss request/],
 ]){
  const [club,...copies]=trainerRecords(name,edition);
  assert.equal(copies.length,0);
  assert.equal(club.t.encounterLocation,'League Club Room');
  assert.match(club.t.condition,condition);
  assert.ok(names.includes(name)&&!names.includes(oldKey));
  assert.deepEqual(trainerRecords(oldKey,edition),[club]);
  const bundled=trainerRecords(name,'bundle-sv').filter(row=>row.t.encounterLocation==='League Club Room');
  assert.equal(bundled.length,1);
  assert.deepEqual(bundled[0].editions,['the-indigo-disk-scarlet','the-indigo-disk-violet']);
  assert.deepEqual(selectedTrainerRecords(name,'bundle-sv','reference:'+id),bundled);
  if(name!=='cyrano')assert.ok(trainerRecords(name,'scarlet').some(row=>row.t.encounterLocation!=='League Club Room'));
 }
});

test('Blueberry namesakes have separate global and Scarlet/Violet lookups',()=>{
 const search=name=>nativeChoices('trainer',[{name:'name',value:name,focused:true}]);
 for(const [name,title,legacyGame] of [
  ['imani','Student Imani','bundle-emerald'],['miriam','Instructor Miriam','bundle-rs'],
  ['riley','Student Riley','bundle-dp'],['roux','Student Roux','bundle-xy'],
 ]){
  assert.equal(search(name).find(choice=>choice.value===name)?.name,title);
  assert.deepEqual(trainerPickerResult(name,'bundle-sv',origin,{}).trainerSelection.games,['bundle-sv']);
  const older=trainerPickerResult(name+'-other-trainers',legacyGame,origin,{}).trainerSelection.games;
  assert.ok(older.includes(legacyGame)&&!older.includes('bundle-sv'));
 }
 assert.deepEqual(trainerRecords('miriam','bundle-sv').map(row=>row.key),['mesagoza','mesagoza','blueberry-academy']);
 for(const [name,slot,base,terarium] of [
  ['leo','635','west-province-area-one','coastal-biome'],
  ['max','643','dalizapa-passage','coastal-biome'],
  ['alex','667','south-province-area-two','polar-biome'],
 ]){
  const key='terarium-student-'+name;
  assert.equal(trainerRecords(name,'bundle-sv').length,1);
  assert.equal(trainerRecords(name,'bundle-sv')[0].key,base);
  assert.equal(trainerRecords(key,'bundle-sv')[0].key,terarium);
  assert.match(search(name).find(choice=>choice.value===key)?.name,/^Student .+ \(Terarium\)$/);
  const url=origin+'/?rdcmd=trainer&rdname='+name+'&rdgame=bundle-sv&rdtrainer=1&rdencounter=modern:scarlet:'+slot;
  const menu={custom_id:'rdguide:trainer:'+owner+':trainer-battle:1',values:['1']};
  assert.equal(readGuideControl(menu,owner,{embeds:[{url}]},origin).name,key);
 }
});

test('Blueberry teams display the types of their recorded Pokémon forms',()=>{
 const game='the-indigo-disk-violet';
 for(const [trainer,position,expected] of [
  ['crispin',0,['electric','fire']],['amarys',1,['ground','steel']],['grusha',0,['ice','fairy']],
  ['salvatore',4,['ice','steel']],['jacq',4,['poison','psychic']],
  ['dendra',1,['fighting','fire']],['dendra',2,['fighting','water']],
 ]){
  const [record]=trainerRecords(trainer,game);
  assert.deepEqual(battlePokemonTypes(record.t.team[position],game),expected,trainer);
 }
 const [,lacey]=trainerRecords('lacey',game);
 assert.deepEqual(battlePokemonTypes(lacey.t.team[3],game),['poison','psychic']);
 const [ryme]=trainerRecords('ryme',game);
 assert.match(ryme.t.condition,/Double Battle/);
});

test('Lumiose side mission cards replace area copies and keep separate opponents',()=>{
 const game='legends-za';
 const [herup]=trainerRecords('herup',game);
 assert.deepEqual(trainerRecords('herup',game),[herup]);
 assert.equal(herup.key,'the-sewers-main-access');
 assert.equal(herup.choiceLabel,'Side Mission 57 — The Sewers, Main Access');
 assert.match(herup.t.condition,/Main Mission 19.*Bleu Sector 3/);
 assert.equal(herup.t.reward,2208);
 assert.deepEqual(herup.t.team[0].moves.map(move=>move.name),['earthquake','lava-plume','earth-power','flamethrower']);
 assert.deepEqual(selectedTrainerRecords('herup',game,'reference:f937425bfbf2ce7a'),[herup]);

 const [acier]=trainerRecords('acier',game);
 assert.match(acier.t.condition,/only one Pokémon, a Pupitar/);
 const strongest=trainerRecords('rust-syndicate-grunt',game).filter(row=>row.choiceLabel.startsWith('Side Mission 70'));
 assert.equal(strongest.length,2);
 assert.deepEqual(strongest.map(row=>row.choiceLabel).sort(),[
  'Side Mission 70 — Estival Avenue · Arbok','Side Mission 70 — Estival Avenue · Glalie',
 ]);
 assert.ok(strongest.every(row=>row.t.condition.includes('Bring only one Pokémon')));
});

test('Lumiose uses published Hotel Z battles and correct Tarragon reward stages',()=>{
 const game='legends-za';
 const lebanne=trainerRecords('lebanne',game);
 assert.equal(lebanne[0].key,'hotel-z');
 assert.deepEqual(lebanne[0].t.team.map(mon=>mon.name),['Noivern','Tyrantrum','Garchomp','Dragalge (Mega)']);
 assert.match(lebanne[0].t.condition,/Main Mission 26/);
 const [l]=trainerRecords('lysandre',game);
 assert.equal(l.t.name,'L');
 assert.equal(l.key,'hotel-z');
 assert.equal(l.t.team.length,6);
 assert.equal(l.t.team.at(-1).heldItem,'Gyaradosite');
 assert.deepEqual(trainerRecords('l',game),[l]);
 const tarragon=trainerRecords('tarragon',game);
 assert.deepEqual(tarragon.map(row=>row.key),['racine-construction','quasartico-inc','quasartico-inc']);
 assert.deepEqual(tarragon.map(row=>row.t.team[0].level),[36,69,73]);
 assert.match(tarragon[1].choiceLabel,/Reward Match 4/);
 const gwynn=trainerRecords('gwynn',game);
 assert.equal(gwynn.length,6);
 assert.equal(gwynn[1].t.encounterLocation,'Rouge Sector 6');
 assert.equal(gwynn.find(row=>row.choiceLabel.startsWith('Side Mission 118')).key,'justice-dojo');
 assert.match(gwynn[4].choiceLabel,/Reward Match 6/);
 const philippe=trainerRecords('philippe',game);
 assert.equal(philippe.length,4);
 assert.equal(philippe[0].t.encounterLocation,'Bleu Sector 4');
 assert.match(philippe[2].choiceLabel,/Reward Match 17/);
});

test('Legends Z-A and DLC opponents are searchable through the existing trainer menus',()=>{
 const choices=nativeChoices('trainer',[{name:'game',value:'bundle-za'},{name:'name',value:'Jacinthe',focused:true}]);
 assert.ok(choices.some(choice=>choice.value==='jacinthe'));
 const jacinthe=trainerRecords('jacinthe','legends-za').find(row=>row.key==='hotel-richissime');
 assert.ok(jacinthe?.t.team.some(mon=>mon.name==='Clefable (Mega)'));
 assert.ok(namesFor('trainer','mega-dimension').includes('trevelle'));
 const trevelle=trainerRecords('trevelle','mega-dimension').find(row=>row.battleLabel.startsWith('Side Mission 121'));
 assert.ok(trevelle?.t.team.some(mon=>mon.name==='Bunnelby'));
 const result=trainerMessage('trevelle','bundle-za',origin,1,{battle:trevelle.battle});
 assert.match(result.embeds[0].description,/Mega Dimension/);
 const message=withGuideControls(result,'trainer','trevelle','bundle-za',owner,origin,{battle:trevelle.battle});
 assert.equal(message.flags,32768);
 assert.ok(message.components.length>0);
});

test('Lumiose rivals have distinct starts, starter teams and ordered Royale rematches',()=>{
 for(const [name,player] of [['taunie','Paxton'],['urbain','Harmony']]){
  const rows=trainerRecords(name,'legends-za');
  assert.equal(rows.length,33);
  assert.deepEqual(rows.slice(0,3).map(row=>[row.t.starter,row.t.team[0].name]),[
   ['Chikorita','Totodile'],['Tepig','Chikorita'],['Totodile','Tepig'],
  ]);
  assert.match(rows[0].t.condition,new RegExp('play as '+player));
  assert.match(rows[27].choiceLabel,/Reward Match 15/);
  assert.match(rows[30].choiceLabel,/Royale Reward Rematch/);
  assert.match(rows[30].t.condition,/after the 20th match/);
  assert.deepEqual([rows[27].t.team[0].level,rows[30].t.team[0].level],[70,74]);
  assert.ok(rows.every(row=>row.t.name.toLowerCase()===name&&row.t.team.every(mon=>mon.moves.length)));
  const picked=trainerPickerResult(name,'bundle-za',origin,{starter:'totodile'});
  assert.equal(picked.trainerSelection.starters.length,3);
  assert.equal(picked.embeds[1].title,'Tepig • Lv. 5');
 }
 const emma=trainerRecords('emma','legends-za');
 assert.deepEqual(emma.slice(0,2).map(row=>row.t.team.length),[1,5]);
 const malam=trainerMessage('emma','legends-za',origin,2).embeds.at(-1);
 assert.match(malam.thumbnail.url,/10297\.png$/);
 assert.ok(trainerRecords('brigitte','legends-za').some(row=>row.t.condition.includes('nighttime battle zones')));
});

test('Mega Dimension preserves Hyperspace phases, opponent pairings and Hyper Levels',()=>{
 const edition='mega-dimension';
 const canari=trainerRecords('canari',edition);
 assert.deepEqual(canari.slice(0,2).map(row=>[row.t.team[0].level,row.t.team.at(-1).level]),[
  [70,71],[74,75],
 ]);
 assert.match(canari[0].choiceLabel,/Hyperspace Mission 9 \(Before Reward Match 20\)/);
 assert.match(canari[1].choiceLabel,/Hyperspace Mission 9 \(After Reward Match 20\)/);
 assert.ok(canari[0].t.team.slice(0,3).every(mon=>mon.trainer==='Canari'));
 assert.ok(canari[0].t.team.slice(3).every(mon=>mon.trainer==='Ivor'));
 const corbeau=trainerRecords('corbeau',edition);
 const partner=corbeau.find(row=>row.choiceLabel.startsWith('Hyperspace Mission 9'));
 assert.ok(partner.t.alternateLocations.includes('Rust Syndicate Office'));
 const scuffle=corbeau.find(row=>row.choiceLabel.startsWith('Side Mission 153'));
 const slugfest=corbeau.find(row=>row.choiceLabel.startsWith('Side Mission 183'));
 assert.deepEqual(scuffle.t.team.map(mon=>mon.level),[144,144,145,143,143,144]);
 assert.ok(slugfest.t.team.every(mon=>mon.level===200));
 assert.equal(slugfest.t.name,'Corbeau & Philippe');
 assert.match(slugfest.t.condition,/Hyper Levels/);
 const selected=trainerMessage('philippe',edition,origin,1,{battle:slugfest.battle});
 assert.match(selected.embeds.at(-1).description,/Trainer:\*\* Philippe/);
 assert.equal(selected.embeds.at(-1).title,'Skarmory (Mega) • Lv. 200');
 assert.match(selected.embeds.at(-1).thumbnail.url,/10284\.png$/);
 const tarragon=trainerRecords('tarragon',edition);
 const messageMission=tarragon.filter(row=>row.choiceLabel.startsWith('Side Mission 140'));
 assert.deepEqual(messageMission.map(row=>[row.key,row.t.team[0].level]),[['racine-construction',69],['racine-construction',73]]);
 assert.equal(tarragon.find(row=>row.choiceLabel.startsWith('Infinite Z-A Royale Reward Rematch')).t.reward,11520);
 const gwynn=trainerRecords('gwynn',edition);
 assert.equal(gwynn.find(row=>row.choiceLabel.startsWith('Side Mission 118')).key,'justice-dojo');
 assert.equal(gwynn.find(row=>row.choiceLabel.startsWith('Infinite Z-A Royale Reward Rematch')).key,'quasartico-inc');
 assert.ok(trainerRecords('naveen',edition).some(row=>row.choiceLabel.startsWith('Side Mission 199')));
 assert.match(trainerRecords('korrina',edition).find(row=>row.choiceLabel.includes('Mission 197')).t.condition,/exactly one Pokémon, Lucario/);
 const taunie=trainerRecords('taunie',edition);
 assert.equal(taunie.filter(row=>row.choiceLabel.startsWith('Side Mission 200')).length,3);
 assert.ok(taunie.some(row=>row.t.condition.includes('previous 199 side missions')));
 const intro=trainerBattles(taunie).slice(0,2);
 assert.match(intro[0].label,/Side Mission 120/);
 assert.match(intro[1].label,/Hyperspace Missions 1 and 3/);
 assert.deepEqual(intro.map(group=>group.records.length),[3,3]);
 const pyroar=trainerMessage('grisham','legends-za',origin).embeds.find(embed=>embed.title.startsWith('Pyroar'));
 assert.match(pyroar.thumbnail.url,/female\/668\.png$/);
 assert.match(pyroar.description,/Fire \/ Normal/);
 const adver=trainerRecords('adver',edition);
 assert.deepEqual(trainerRecords('adver','legends-za'),[]);
 assert.deepEqual(adver.map(row=>[row.t.team[0].name,row.choiceLabel.split(' · ')[1]]),[
  ['Armarouge','Malicious Armor'],['Ceruledge','Auspicious Armor'],
 ]);
 const arcannes=trainerRecords('arcannes',edition);
 assert.deepEqual(arcannes.map(row=>row.choiceLabel.split(' · ')[1]),['Frenzy Plant','Blast Burn','Hydro Cannon']);
 const arden=trainerRecords('arden','legends-za');
 assert.equal(arden.length,3);
 assert.ok(arden.every(row=>row.t.encounterLocation==='Vernal Avenue'));
});

test('Mega Dimension faction battles and allies show their specific Hyperspace venues',()=>{
 const game='mega-dimension';
 for(const [mission,opponent,site,ally] of [
  [151,'canari','inside Racine Construction','Naveen'],
  [152,'ivor','near the Justice Dojo','Korrina'],
  [153,'corbeau','inside the Rust Syndicate Office','Urbain or Taunie'],
  [154,'jacinthe','next to Hotel Richissime','Lida'],
  [155,'grisham','next to Nouveau Café','Emma'],
  [181,'tarragon','inside Wild Zone 14','Gwynn'],
  [182,'gwynn','inside Lumiose Sewers','Lebanne'],
  [183,'philippe','near Rouge Street','Vinnie'],
  [184,'lebanne','near Hotel Z','Jacinthe'],
  [185,'griselle','inside Lysandre Café','Philippe'],
 ]){
  const row=trainerRecords(opponent,game).find(row=>row.choiceLabel.startsWith('Side Mission '+mission+' — '));
  assert.equal(row.t.encounterLocation,'Hyperspace Lumiose, '+site);
  assert.equal(row.key,'hyperspace-lumiose');
  assert.match(row.t.condition,new RegExp(ally+' partners with the player'));
  assert.ok(row.t.alternateLocations.includes('Hyperspace Lumiose'));
 }
 const [partner]=trainerRecords('naveen',game).filter(row=>row.choiceLabel.startsWith('Side Mission 151'));
 assert.match(partner.t.condition,/Talk to Corbeau after starting Hyperspace Mission 8/);
 assert.match(partner.t.condition,/against Canari and Tarragon/);
 const [emma]=selectedTrainerRecords('emma',game,'reference:3745d9e724c6c6f4');
 assert.match(emma.choiceLabel,/^Side Mission 155 Multi Battle Partner/);
 assert.match(emma.t.condition,/against Grisham and Griselle/);
 assert.ok(emma.battleAliases.some(id=>id.startsWith('hyperspace-lumiose:')));
 assert.deepEqual(selectedTrainerRecords('emma',game,emma.battleAliases[0]),[emma]);
});

test('scaling battles retain their condition and omit a made-up level',()=>{
 const diana=trainerRecords('diana','black-2').find(row=>row.t.condition.startsWith('Uses the Excadrill you traded her'));
 assert.ok(diana);
 assert.equal(diana.t.team[0].level,null);
 const message=trainerMessage('diana','black-2',origin,1,{battle:diana.battle});
 assert.equal(message.embeds[1].title,'Excadrill');
 assert.match(message.embeds[0].description,/Uses the Excadrill you traded her/);
});

test('the BDSP Battle Tower exposes alternate teams and both partners in paired doubles',()=>{
 const single=referenceTrainerBattles('roark','brilliant-diamond').filter(row=>row.battleLabel==='Battle Tower Singles — Battle Tower');
 assert.equal(single.length,3);
 assert.ok(single.every(row=>row.t.team.length===3&&row.t.condition.startsWith('Possible team')));
 const paired=referenceTrainerBattles('cyrus','shining-pearl').filter(row=>row.t.name==='Mars & Cyrus');
 assert.equal(paired.length,3);
 assert.ok(paired.every(row=>row.t.team.length===4&&row.battleLabel.startsWith('Battle Tower Doubles')));
 assert.deepEqual(referenceTrainerBattles('mars','shining-pearl').filter(row=>row.t.name==='Mars & Cyrus'),paired);
 assert.ok(!referenceTrainerBattles('roark','diamond').some(row=>row.battleLabel.startsWith('Battle Tower')));
});


test('Galar’s Route 3 Lass Rei and Battle Tower Rei keep separate published encounters',()=>{
 const game='bundle-swsh';
 assert.ok(!namesFor('trainer',game).includes('rei'));
 assert.ok(!trainerPickerResult('rei',undefined,origin,{}).trainerSelection.games.includes(game));
 const [lass,...extra]=trainerRecords('lass-rei',game);
 assert.deepEqual(extra,[]);
 assert.deepEqual(lass.editions,['sword','shield']);
 assert.equal(lass.t.reward,1008);
 assert.deepEqual(lass.t.team.map(mon=>[mon.name,mon.level,mon.heldItem,mon.moves.map(move=>move.name)]),[
  ['Vulpix',12,null,['Quick Attack','Ember','Tail Whip']],
 ]);
 const route=trainerPickerResult('rei',game,origin,{trainerEncounterKey:'reference:73406231d6e5012e'});
 assert.equal(route.embeds[0].title,'Lass Rei');
 assert.equal(route.trainerSelection.battles.length,1);
 assert.match(route.embeds[0].description,/Galar Route 3[\s\S]*1,008/);
 const roster=trainerRecords('battle-tower-rei',game);
 assert.equal(roster.length,25);
 assert.equal(roster.reduce((sum,row)=>sum+row.t.team.length,0),147);
 assert.ok(roster.every(row=>row.t.roster&&row.editions.join(',')==='sword,shield'&&
  row.t.team.every(mon=>mon.level===50&&mon.moves.length===(mon.name==='Ditto'?1:4))));
 assert.deepEqual(roster.flatMap(row=>row.t.team).filter(mon=>mon.name==='Ditto').map(mon=>mon.moves[0].name),
  ['transform','transform','transform','transform']);
 const tower=trainerPickerResult('rei',game,origin,{trainerEncounterKey:'pool:11e37a7188932f7a'});
 assert.match(tower.embeds[0].description,/147 possible Pokémon sets.*After becoming Champion/);
 assert.equal(tower.trainerSelection.battles.length,25);
 assert.equal(new Set(tower.trainerSelection.battles).size,25);
 assert.equal(tower.trainerSelection.rosterOnly,true);
 const last=trainerPickerResult('battle-tower-rei',game,origin,{trainerBattle:25});
 assert.equal(last.trainerSelection.battle,25);
 assert.ok(last.embeds[1]);
 const suggestions=nativeChoices('trainer',[{name:'name',value:'rei',focused:true}]);
 assert.deepEqual(suggestions.filter(({value})=>value==='lass-rei'||value==='battle-tower-rei').sort((a,b)=>a.value.localeCompare(b.value)),[
  {name:'Rei (Battle Tower)',value:'battle-tower-rei'},{name:'Lass Rei',value:'lass-rei'},
 ]);
});


test('Unova’s stadium opponents retain their published venues, progression, prizes and mode variants',()=>{
 for(const [game,levels,prizes] of [
  ['bundle-bw',[31,39,65],[1488,1872,3120]],['bundle-b2w2',[31,45,61],[1488,2160,2928]],
 ]){
  const rows=trainerRecords('Backers Amy & Eira',game);
  assert.deepEqual(rows.map(row=>row.t.team[0].level),levels);
  assert.deepEqual(rows.map(row=>row.t.reward),prizes);
  assert.ok(rows.every(row=>row.verified&&row.t.encounterLocation==='Big Stadium'&&
   row.t.condition.includes('Sunday, Monday and Thursday')&&row.t.team.every(mon=>mon.ability==='Gluttony')));
 }
 const game='bundle-b2w2';
 const ami=unovaTrainerModes(trainerRecords('ami-eira',game),'ami-eira');
 assert.deepEqual(ami.records.filter(row=>row.mode==='easy').map(row=>[row.t.team[0].level,row.t.reward]),
  [[29,1392],[43,2064],[59,2832]]);
 assert.deepEqual(ami.records.filter(row=>row.mode==='challenge').map(row=>[row.t.team[0].level,row.t.reward]),
  [[33,1584],[47,2256],[63,3024]]);
 const joe=selectedTrainerRecords('joe-ross',game,'reference:2f2172b0b5fc57b1');
 assert.equal(joe.length,1);
 assert.equal(joe[0].t.encounterLocation,'Small Court');
 assert.equal(joe[0].t.team[0].level,31);
 for(const [key,id,reward,level] of [
  ['hiker-russel','b9ff5e66cb7d7ca2',1920,60],['roughneck-fletcher','ecc86ca682641bb0',1440,60],
  ['waitress-bonita','1ab37603e9350ed2',2440,61],['worker-matthew','9f24688043a45c2a',2440,61],
 ]){
  const rows=trainerRecords(key,game);
  assert.equal(rows.length,1);
  assert.equal(rows[0].t.encounterLocation,'Big Stadium or Small Court');
  assert.equal(rows[0].t.reward,reward);
  assert.deepEqual(rows[0].battleAliases,['reference:'+id]);
  assert.match(rows[0].t.condition,/Hall of Fame.*three opponents/);
  const {records}=unovaTrainerModes(rows,key);
  assert.deepEqual(records.map(row=>row.t.team[0].level),[level,level-2,level+2]);
 }
});


test('Galar Battle Tower Leon keeps all five published tiers and their encounter conditions',()=>{
 for(const game of ['sword','shield']){
  const rows=trainerRecords('leon',game).filter(row=>row.t.roster&&row.t.encounterLocation==='Battle Tower');
  const tiers=Map.groupBy(rows,row=>row.battleLabel.split(' · ').at(-1));
  assert.deepEqual([...tiers.keys()].sort(),['Beginner Tier','Great Ball Tier','Master Ball Tier','Poké Ball Tier','Ultra Ball Tier']);
  assert.ok(rows.every(row=>row.t.condition.includes('always brings Charizard')&&row.t.condition.includes('Wyndon')));
  const master=tiers.get('Master Ball Tier');
  assert.equal(master.flatMap(row=>row.t.team).length,22);
  assert.ok(master.every(row=>row.t.condition.includes('tenth victory')&&row.t.condition.includes('Modest')));
  const rillaboom=master.flatMap(row=>row.t.team).find(mon=>mon.name==='Rillaboom'&&mon.heldItem==='assault-vest');
  assert.equal(rillaboom.nature,'naive');
  assert.deepEqual(rillaboom.moves.map(move=>move.name),['grass-pledge','earth-power','focus-blast','snarl']);
 }
});


test('Hisui Rei and the Battle Maison Battle Girl have different game pickers',()=>{
 const hisui=trainerPickerResult('rei',undefined,origin,{});
 assert.deepEqual(hisui.trainerSelection.games,['bundle-pla']);
 assert.equal(hisui.trainerSelection.battles.length,6);
 assert.match(hisui.embeds[0].title,/Survey Corps.*Rei/);
 assert.match(hisui.embeds[0].description,/play as Akari/);
 for(const game of ['bundle-xy','bundle-oras']){
  const legacy=trainerPickerResult('rei',game,origin,{});
  assert.deepEqual(legacy.trainerSelection.games,['bundle-xy','bundle-oras']);
  assert.equal(legacy.embeds[0].title,'Battle Girl Rei');
  assert.equal(legacy.trainerSelection.rosterOnly,true);
  assert.equal(trainerRecords('battle-girl-rei',game).flatMap(row=>row.t.team).length,51);
 }
 const suggestions=nativeChoices('trainer',[{name:'name',value:'rei',focused:true}]);
 assert.equal(suggestions.find(({value})=>value==='rei').name,'Survey Corps’ Rei');
 assert.equal(suggestions.find(({value})=>value==='battle-girl-rei').name,'Battle Girl Rei');
});
