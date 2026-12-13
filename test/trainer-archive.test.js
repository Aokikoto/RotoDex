import test from 'node:test';import assert from 'node:assert/strict';
import {archiveNames,archivedBattles,legacySourceCoverage} from '../src/trainer-archive.js';
import {trainerRecords,trainerMessage} from '../src/discord-guides.js';
import {nativeChoices,namesFor} from '../src/discord-autocomplete.js';
import {withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
const origin='https://example.com',owner='123456789012345678';
test('archive makes major trainers and grunts searchable in their games',()=>{
 for(const [g,n] of [['red','brock'],['emerald','steven'],['emerald','team-aqua-grunt'],['heartgold','red'],['platinum','cynthia'],['black','ghetsis'],['black-2','benga']])assert.ok(namesFor('trainer',g).includes(n),g+' '+n);
 assert.ok(!archiveNames('scarlet').length);
 assert.ok(nativeChoices('trainer',[{name:'game',value:'emerald'},{name:'name',value:'steven',focused:true}]).some(c=>c.value==='steven'));
});
test('all Kanto archive editions have verified locations and exclude unused teams',()=>{
 const editions=['red','blue','yellow','red-japan','green-japan','blue-japan'];
 for(const game of editions){
  const [count,unused]=game==='yellow'?[347,53]:[356,39];
  const records=new Map(archiveNames(game).flatMap(name=>archivedBattles(name,game)).map(row=>[row.battle,row]));
  assert.equal(records.size,count);
  assert.equal(legacySourceCoverage(game).unusedArchiveRecords,unused);
  const owner=game.endsWith('-japan')?'Narishma-gb':'pret';
  assert.ok([...records.values()].every(r=>r.verified&&r.t.extraSources[0].startsWith('https://github.com/'+owner+'/')));
  assert.deepEqual(archivedBattles('prof-oak',game),[]);
  assert.equal(trainerRecords('giovanni',game).length,3);
 }
 const silph=trainerRecords('blue','red').filter(r=>r.battleLabel.includes('Silph Co. — 7F'));
 assert.deepEqual(new Set(silph.map(r=>r.t.starter)),new Set(['Bulbasaur','Charmander','Squirtle']));
});
test('original Kanto retains Blue’s eight story stages and published early battle requirements',()=>{
 for(const game of ['red','blue','yellow','red-japan','green-japan','blue-japan']){
  const records=trainerRecords('blue',game);
  assert.equal(records.length,game==='yellow'?16:24);
  const fights=location=>records.filter(row=>row.key===location);
  const route=fights('kanto-route-22');
  const early=route.filter(row=>row.choiceLabel.startsWith('Optional Early Battle'));
  assert.equal(early.length,game==='yellow'?1:3);
  assert.ok(early.every(({t})=>t.reward===280&&/Oak’s Parcel.*Boulder Badge/.test(t.condition)));
  const late=route.filter(row=>row.choiceLabel.startsWith('Mandatory Battle'));
  assert.equal(late.length,3);
  assert.ok(late.every(({t})=>/Giovanni.*Earth Badge/.test(t.condition)&&t.team[3].level===47));
  assert.ok(fights('cerulean-city').every(({t})=>/north exit before Nugget Bridge/.test(t.condition)));
  assert.ok(fights('ss-anne').every(({t})=>t.reward===1300&&/S.S. Ticket.*HM01 Cut/.test(t.condition)));
  assert.ok(fights('silph-co').every(({t})=>/Card Key from 5F.*7F/.test(t.condition)));
  const champion=fights('indigo-plateau');
  assert.equal(champion.length,3);
  assert.ok(champion.every(({t})=>t.role==='Champion'&&t.team[4].level===63&&/after Lance/.test(t.condition)));
  assert.match(trainerMessage('blue',game,origin,1,{battle:champion[0].battle}).embeds[0].title,/Champion Blue/);
  if(game==='yellow'){
   assert.ok(late.every(({t})=>!t.starter));
   assert.match(late[0].t.condition,/Lose to Blue at Professor Oak’s Laboratory/);
   assert.ok(fights('cerulean-city')[0].t.team.at(-1).moves.some(move=>move.name==='Growl'));
  }else assert.equal(new Set(late.map(({t})=>t.starter)).size,3);
  const [blaine]=trainerRecords('blaine',game);
  assert.match(blaine.t.condition,/Secret Key.*Volcano Badge/);
  assert.equal(blaine.t.team.at(-1).level,game==='yellow'?54:47);
  const [agatha]=trainerRecords('agatha',game);
  assert.match(agatha.t.condition,/Third chamber.*Bruno/);
  assert.equal(agatha.t.team.find(mon=>mon.name==='Arbok').level,58);
 }
});

test('Yellow Jessie and James are searchable and retain the existing battle and game controls',()=>{
 const choices=nativeChoices('trainer',[{name:'game',value:'bundle-rby'},{name:'name',value:'Jessie',focused:true}]);
 assert.deepEqual(choices,[{name:'Jessie & James',value:'jessie-james'}]);
 const encounters=trainerRecords(choices[0].value,'bundle-rby');
 assert.deepEqual(encounters.map(r=>r.battleLabel.split(' — ').slice(1).join(' — ')),
  ['Mt. Moon — B2F','Team Rocket Hideout — B4F','Pokémon Tower — 7F','Silph Co. — 11F']);
 assert.ok(encounters.every((r,i)=>r.editions.join()==='yellow'&&r.t.team[0].level===[14,25,27,31][i]));
 assert.deepEqual(trainerRecords('james','yellow').map(r=>r.battle),encounters.map(r=>r.battle));
 const result=trainerMessage(choices[0].value,'bundle-rby',origin,1,{battle:encounters[3].battle});
 assert.match(result.embeds[0].thumbnail.url,/Spr_Y_Jessie_James\.png$/);
 assert.match(result.embeds[0].description,/Silph Co\. — 11F/);
 const all=trainerMessage(choices[0].value,'bundle-rby',origin);
 const payload=withGuideControls(all,'trainer',choices[0].value,'bundle-rby',owner,origin);
 assert.ok(payload.components[0].components.flatMap(row=>row.components??[]).some(component=>component.type===3));
});
test('Steven in Emerald has six Pokémon, and real held items survive import',()=>{
 const r=trainerMessage('steven','emerald',origin);
 assert.equal(r.embeds.length,7);
 assert.ok(r.embeds.some(e=>e.title.includes('Metagross')));
 assert.match(r.embeds[0].description,/Meteor Falls/);
 const rox=archivedBattles('roxanne','emerald');assert.ok(rox.some(r=>r.t.team.some(p=>p.heldItem==='Oran Berry')));
});
test('the verified PWT battle resolves a legacy ID and archive pagination remains available',()=>{
 const legacy='archive:black2_white2_pwt:54';
 const p=trainerRecords('red','black-2').find(r=>r.battleAliases?.includes(legacy));
 assert.equal(p?.battle,'facility:pwt-red-champions');
 const champion=trainerMessage('red','black-2',origin,1,{battle:legacy});
 assert.match(champion.embeds[0].description,/Champions Tournament.*opening Pokémon varies/s);
 assert.equal(champion.embeds.length,7);
 const r=trainerMessage('n','black',origin),payload=withGuideControls(r,'trainer','n','black',owner,origin);
 const [menu]=payload.components[0].components.at(-1).components;
 assert.equal(readGuideControl({custom_id:menu.custom_id,values:['2']},owner,payload,origin).page,2);
});

test('Lance HGSS battle labels expose verified locations and no ROM IDs',()=>{
 const choices=nativeChoices('trainer',[{name:'game',value:'heartgold'},{name:'name',value:'lance'},{name:'battle',value:'',focused:true}]);
 assert.deepEqual(choices.map(c=>c.name),['First Battle — Indigo Plateau','Double Battle with Player — Team Rocket HQ','Rematch (after earning all 16 badges) — Indigo Plateau','Multi Battle with Clair — Dragon’s Den']);
 for(const choice of choices){
  const r=trainerMessage('lance','heartgold',origin,1,{battle:choice.value});
  assert.ok(r.embeds[0].description.includes(choice.name));
 }
 assert.ok(nativeChoices('trainer',[{name:'game',value:'soulsilver'},{name:'name',value:'clair'},{name:'battle',value:'',focused:true}]).some(c=>c.name==='Multi Battle with Lance — Dragon’s Den'));
 assert.ok(archivedBattles('falkner','heartgold').some(r=>r.battleLabel==='Rematch — Fighting Dojo, Saffron City'));
 assert.ok(archivedBattles('red','heartgold').some(r=>r.battleLabel==='First Battle — Mt. Silver'));
});

test('encounter-specific trainer titles preserve legacy lookups and offer canonical suggestions',()=>{
 const cases=[['emerald','roxanne','Gym Leader Roxanne'],['heartgold','lance','Champion Lance'],['platinum','cynthia','Champion Cynthia'],['black','ghetsis','Team Plasma Boss Ghetsis'],['emerald','archie','Team Aqua Boss Archie'],['emerald','team-aqua-grunt','Team Aqua Grunt'],['emerald','salon-maiden-anabel','Salon Maiden Anabel'],['heartgold','executive-ariana','Team Rocket Executive Ariana'],['scarlet','katy','Gym Leader Katy']];
 for(const [game,name,title] of cases){
  assert.equal(trainerMessage(name,game,origin).embeds[0].title,title,game+' '+name);
  const suggestions=nativeChoices('trainer',[{name:'game',value:game},{name:'name',value:title,focused:true}]);
  const canonical={'executive-ariana':'ariana','salon-maiden-anabel':'anabel'}[name]??name;
  assert.ok(suggestions.some(c=>c.value===canonical&&c.name===title),title);
 }
 const larry=trainerRecords('larry','scarlet');
 assert.deepEqual(larry.slice(0,2).map(r=>r.t.role),['Gym Leader','Elite Four']);
 assert.equal(trainerMessage('larry','scarlet',origin,2).embeds[0].title,'Elite Four Larry');
 assert.equal(trainerMessage('steven','emerald',origin).embeds[0].title,'Pokémon Trainer Steven');
 assert.equal(trainerRecords('lance','heartgold')[0].battleLabel,'First Battle — Indigo Plateau');
});

test('Unova facility bosses and story multi battles retain precise version-specific locations',()=>{
 for(const [game,area,legend] of [['black-2','Black Tower','Latios'],['white-2','White Treehollow','Latias']]){
  const b=archivedBattles('benga',game);
  assert.equal(b.length,2);
  const native=b.find(r=>r.battleLabel==='Facility Boss Battle — '+area+' — Area 10');
  assert.ok(native);
  assert.ok(native.t.team.some(p=>p.name===legend));
  assert.equal(native.verified,true);
  assert.match(b.find(r=>r!==native).t.condition,/exchanged facility key/);
  assert.ok(archivedBattles('ingo',game).some(r=>r.battleLabel==='Multi Battle with Emmet — Nimbasa City — Gear Station'));
  assert.ok(archivedBattles('emmet',game).some(r=>r.battleLabel==='Multi Battle with Ingo — Nimbasa City — Gear Station'));
 }
 assert.equal(archivedBattles('steven','emerald')[0].battleLabel,'Special Battle — Meteor Falls');
});

test('Route 202 archive battles use source-verified locations and release-specific parties',()=>{
 for(const game of ['diamond','pearl','platinum']){
  const tristan=trainerRecords('youngster-tristan',game);
  assert.deepEqual(tristan.map(r=>r.battleLabel),[
   'First Battle — Route 202','Rematch 1 — Route 202','Rematch 2 — Route 202','Rematch 3 — Route 202',
  ]);
  assert.ok(tristan.every(r=>r.verified&&r.key==='sinnoh-route-202'&&r.t.extraSources[0].includes('Sinnoh_Route_202')));
  const logan=archivedBattles('youngster-logan',game)[0];
  assert.equal(logan.verified,true);
  assert.equal(logan.t.team[0].name,game==='platinum'?'Burmy':'Shinx');
  assert.equal(archivedBattles('lass-natalie',game)[0].t.team.length,game==='platinum'?1:2);
 }
});

test('Route 203 source matches retain distinct rematches and Platinum teams',()=>{
 const diamond=archivedBattles('youngster-dallas','diamond');
 const platinum=archivedBattles('youngster-dallas','platinum');
 for(const battles of [diamond,platinum]){
  assert.equal(battles.length,4);
  assert.ok(battles.every(r=>r.verified&&r.key==='sinnoh-route-203'));
 }
 assert.deepEqual(diamond[3].t.team.map(p=>p.name),['Kricketune']);
 assert.deepEqual(platinum[3].t.team.map(p=>p.name),['Luxray','Bibarel','Golem','Staraptor']);
 const barry=trainerRecords('barry','platinum').filter(r=>r.key==='sinnoh-route-203');
 assert.equal(barry.length,3);
 assert.equal(new Set(barry.map(r=>r.battle)).size,1);
 assert.ok(barry.every(r=>r.t.reward===900&&r.t.team[0].name==='Starly'));
});

test('Sinnoh route segments and disputed rematch parties remain tied to the exact release',()=>{
 const trainer='hiker-theodore';
 const dp=trainerRecords(trainer,'diamond');
 const pt=trainerRecords(trainer,'platinum');
 assert.ok([...dp,...pt].every(r=>r.verified&&r.key==='sinnoh-route-206'));
 assert.match(dp[0].battleLabel,/Route 206 · Under the bridge \(requires Cut\)/);
 assert.equal(dp[3].t.team.length,2);
 assert.equal(pt[3].t.team[0].name,'Camerupt');

 const helen=trainerRecords('battle-girl-helen','pearl').find(r=>r.battleLabel.startsWith('Rematch 1'));
 assert.equal(helen.verified,true);
 assert.deepEqual(helen.t.team.map(p=>[p.name,p.level]),[['Meditite',31],['Machop',33]]);
 assert.match(helen.t.condition,/Pokéarth and the Japanese Pokémon Wiki list Machop Lv\. 33/);
});

test('Unova route battles respect split versions and battle formats',()=>{
 const black=trainerRecords('elmer','black');
 const white=trainerRecords('elmer','white');
 assert.deepEqual(black.map(r=>r.battleLabel),['Rotation Battle — Unova Route 7']);
 assert.deepEqual(white.map(r=>r.battleLabel),['Triple Battle — Unova Route 7']);
 assert.ok([...black,...white].every(r=>r.verified&&r.key==='unova-route-7'));
 assert.notEqual(black[0].battle,white[0].battle);
 assert.ok(namesFor('trainer','black-2').includes('braven'));
 assert.ok(!namesFor('trainer','white-2').includes('braven'));
 assert.equal(trainerRecords('braven','black-2')[0].key,'unova-route-4');
 assert.deepEqual(trainerRecords('braven','white-2'),[]);
 const brenda=trainerRecords('brenda','black').find(r=>r.key==='unova-route-1');
 assert.match(brenda.t.condition,/Requires Surf/);
});

test('Unova route matches handle named swimmer classes and Team Plasma titles',()=>{
 const joyce=trainerRecords('joyce','black').find(r=>r.key==='unova-route-17');
 assert.equal(joyce.verified,true);
 assert.equal(joyce.t.team[0].name,'Alomomola');
 assert.match(joyce.t.condition,/Before Route 18/);
 const grunt=trainerRecords('team-plasma-grunt','white-2').find(r=>r.key==='unova-route-20');
 assert.equal(grunt.verified,true);
 assert.deepEqual(grunt.t.team.map(p=>[p.name,p.level]),[['Purrloin',14]]);
 assert.match(grunt.t.condition,/After defeating Team Plasma in Virbank City/);
});

test('Unova trainer cards show published titles, floors and daily battle stages',()=>{
 const [lester]=trainerRecords('lester','black');
 assert.equal(lester.t.name,'Youngster Lester');
 const [wayne]=trainerRecords('wayne','black');
 assert.equal(wayne.t.encounterLocation,'Chargestone Cave, B1F');
 assert.equal(wayne.t.name,'Doctor Wayne');
 assert.equal(trainerRecords('pokemon-ranger-forrest','black').length,1);
 const morimoto=trainerRecords('morimoto','black-2');
 assert.deepEqual(morimoto.map(row=>row.t.team[0].level),[14,76]);
 assert.ok(morimoto.every(row=>row.t.encounterLocation==='Game Freak headquarters, 22F'));
 for(const edition of ['black','white'])assert.equal(trainerRecords('n',edition).at(-1).key,'ns-castle');
});

test('Sinnoh Route 214 and 215 reconciliations preserve forms and source discrepancies',()=>{
 const devon=trainerRecords('beauty-devon','platinum').find(r=>r.key==='sinnoh-route-214');
 assert.equal(devon.verified,true);
 assert.deepEqual(devon.t.team.map(p=>p.name),['Wormadam','Wormadam (Sandy)','Wormadam (Trash)']);
 const maya=trainerRecords('ace-trainer-maya','diamond').find(r=>r.choiceLabel==='Second Rematch Onward — Sinnoh Route 215');
 assert.equal(maya.verified,true);
 assert.ok(maya.t.team.some(p=>p.name==='Alakazam'&&p.level===60));
 assert.match(maya.t.condition,/Vs\. Seeker/);
});

test('Sinnoh Routes 216–222 preserve rematch tiers, access conditions and unfinished matches',()=>{
 for(const [game,levels] of [['diamond',[35,40,55]],['pearl',[35,40,55]],['platinum',[39,45,54]]]){
  const edward=trainerRecords('skier-edward',game).filter(r=>r.key==='sinnoh-route-216');
  assert.deepEqual(edward.map(r=>r.t.team[0].level),levels);
  assert.deepEqual(edward.map(r=>r.battleLabel),['First Battle — Route 216','Rematch 1 — Route 216','Rematch 2 — Route 216']);
  assert.ok(edward.every(r=>r.verified));
  const mariel=trainerRecords('tuber-mariel',game).find(r=>r.key==='sinnoh-route-219');
  assert.match(mariel.t.condition,/Requires Surf/);
 }
 const andrea=trainerRecords('skier-andrea','platinum');
 assert.equal(andrea.filter(r=>r.verified).length,3);
 assert.ok(andrea.filter(r=>r.verified).every(r=>/Requires Rock Climb/.test(r.t.condition)));
 assert.match(andrea.find(r=>r.t.team[0].name==='Snover').battleLabel,/First Battle — Sinnoh Route 216/);
 const thomas=trainerRecords('policeman-thomas','platinum').find(r=>r.key==='sinnoh-route-222');
 assert.match(thomas.battleLabel,/Upper path/);
 assert.match(thomas.t.condition,/Night only/);
});
