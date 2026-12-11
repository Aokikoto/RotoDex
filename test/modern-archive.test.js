import test from 'node:test';import assert from 'node:assert/strict';
import {modernArchiveNames,modernArchivedBattles} from '../src/modern-trainer-archive.js';
import {trainerRecords,trainerMessage} from '../src/discord-guides.js';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
test('ordinary trainer records and important trainers searchable in all twelve imported versions',()=>{
 for(const game of ["x","y","omega-ruby","alpha-sapphire","sun","moon","ultra-sun","ultra-moon","sword","shield","scarlet","violet"])assert.ok(modernArchiveNames(game).length>100,game);
 assert.ok(namesFor('trainer','omega-ruby').includes('maxie'));
 assert.ok(namesFor('trainer','sun').includes('lass-madison'));
 assert.ok(namesFor('trainer','sun').includes('guzma'));
 assert.ok(namesFor('trainer','ultra-sun').includes('mina'));
 assert.ok(namesFor('trainer','scarlet').includes('arven'));
 assert.ok(nativeChoices('trainer',[{name:'game',value:'sun'},{name:'name',value:'madison',focused:true}]).some(c=>c.name.includes('Madison')));
});
test('all four Kahunas expose game-specific verified Grand Trials, Hapu rematch and version-exclusive Nanu',()=>{
 for(const game of ['sun','moon','ultra-sun','ultra-moon'])for(const name of ['hala','olivia','nanu','hapu']){
  const battles=modernArchivedBattles(name,game);
  assert.ok(battles.some(r=>r.verified&&r.t.role==='Island Kahuna'&&r.battleLabel.startsWith('First Battle')),game+' '+name);
 }
 const sun=trainerRecords('hapu','sun'),ultra=trainerRecords('hapu','ultra-sun');
 assert.equal(sun[0].battleLabel,'First Battle — Vast Poni Canyon');
 assert.equal(ultra[0].battleLabel,'First Battle — Exeggutor Island');
 assert.ok(sun.some(r=>r.battleLabel==='Title Defense — Pokémon League'));
 assert.equal(trainerMessage('hapu','ultra-sun','https://example.com').embeds[0].title,'Island Kahuna Hapu');
 assert.ok(!modernArchivedBattles('nanu','ultra-sun').some(r=>r.battleLabel==='Rematch — Aether House'));
 assert.ok(modernArchivedBattles('nanu','ultra-moon').some(r=>r.battleLabel==='Rematch — Aether House'));
});

test('verified encounter types and locations survive version-specific archive lookup',()=>{
 const check=(name,game,id,label)=>{
  const b=modernArchivedBattles(name,game).find(r=>r.battle==='modern:'+game+':'+id);
  assert.ok(b,game+' '+name+' '+id);
  assert.equal(b.battleLabel,label);
  assert.equal(b.verified,true);
  assert.ok(b.t.extraSources.some(s=>s.includes('serebii.net')));
 };
 for(const game of ['x','y']){
  check('korrina',game,'613','First Battle — Geosenge Town');
  check('korrina',game,'21','Gym Battle — Shalour Gym');
 }
 for(const game of ['omega-ruby','alpha-sapphire']){
  check('steven',game,'557','Pokémon League Battle — Ever Grande City — Pokémon League');
  check('steven',game,'913','Rematch — Ever Grande City — Pokémon League');
 }
 check('courtney','omega-ruby','697','Rematch — Petalburg City');
 check('matt','alpha-sapphire','686','Rematch — Petalburg City');
 check('bea','sword','211','Champion Cup — Finals — Wyndon Stadium');
 check('allister','shield','212','Champion Cup — Finals — Wyndon Stadium');
 assert.ok(!modernArchivedBattles('bea','shield').length);
 for(const game of ['scarlet','violet']){
  check('iono',game,'395','Gym Battle — Levincia Gym');
  check('iono',game,'396','Rematch — Levincia Gym');
  check('geeta',game,'360','Academy Ace Tournament — Mesagoza — Academy');
 }
});

test('ORAS named route trainers expose source-linked first battles and rematches',()=>{
 for(const game of ['omega-ruby','alpha-sapphire']){
  for(const [name,area,count] of [['calvin','Hoenn Route 102',5],['haley','Hoenn Route 104',5],['ace-trainer-brooke','Hoenn Route 111',5],['winston','Hoenn Route 104',5],['valerie','Mt. Pyre',4]]){
   const rows=modernArchivedBattles(name,game).filter(r=>r.verified&&r.battleLabel.endsWith(area));
   assert.equal(rows.length,count,game+' '+name);
   assert.equal(rows[0].battleLabel,'First Battle — '+area);
   assert.ok(rows.slice(1).every(r=>r.battleLabel.startsWith('Rematch (after ')));
   assert.equal(rows.at(-1).battleLabel,'Rematch (after entering the Hall of Fame) — '+area);
   assert.ok(rows.every(r=>r.t.extraSources.some(s=>s.includes('bulbapedia'))&&r.t.extraSources.some(s=>s.includes('serebii'))));
  }
  const twins=modernArchivedBattles('amy-liv',game);
  assert.equal(twins[0].battleLabel,'Double Battle — Hoenn Route 103');
  assert.equal(twins[1].battleLabel,'Double Battle Rematch (after earning the Heat Badge) — Hoenn Route 103');
 }
});

test('Kalos routes 2–8 include standard, double, sky and story multi encounters',()=>{
 for(const game of ['x','y']){
  for(const [name,id,label] of [
   ['austin','37','First Battle — Kalos Route 2'],
   ['wheaton','70','First Battle — Kalos Route 4'],
   ['grover','72','First Battle — Kalos Route 4'],
   ['faith-joy','88','Double Battle — Kalos Route 5'],
   ['jan-erin','69','Double Battle — Kalos Route 6'],
   ['tierno','438','Multi Battle with Trevor — Kalos Route 7'],
   ['trevor','439','Multi Battle with Tierno — Kalos Route 7'],
   ['howe','20','Sky Battle — Kalos Route 8']
  ]){
   const battle=modernArchivedBattles(name,game).find(r=>r.battle==='modern:'+game+':'+id);
   assert.ok(battle,game+' '+name);
   assert.equal(battle.battleLabel,label);
   assert.equal(battle.verified,true);
   assert.ok(battle.t.extraSources.some(s=>s.includes('Kalos_Route_')));
   assert.ok(battle.t.extraSources.some(s=>s.includes('pokearth/kalos/route')));
  }
 }
});

import {modernSourceCoverage} from '../src/modern-trainer-archive.js';
import {reconcileInventory} from '../src/trainer-source-reconcile.js';
test('independent source inventory matches all eighteen route 9–12 records per Kalos version',()=>{
 for(const game of ['x','y']){
  assert.deepEqual(modernSourceCoverage(game),{matched:18,issues:[]});
  for(const [name,id,label] of [['orion','118','Sky Battle — Kalos Route 9'],['robert','484','First Battle — Kalos Route 10'],['grunt','129','Battle — Kalos Route 10'],['frank-sly','114','Double Battle — Kalos Route 11'],['alessandro','152','First Battle — Kalos Route 12']]){
   const row=modernArchivedBattles(name,game).find(r=>r.battle==='modern:'+game+':'+id);
   assert.ok(row,game+' '+name);
   assert.equal(row.battleLabel,label);
   assert.equal(row.verified,true);
   assert.equal(row.t.extraSources.length,2);
  }
  assert.match(modernArchivedBattles('alessandro',game).find(r=>r.battle.endsWith(':152')).t.condition,/Requires Surf/);
 }
});
test('source reconciliation rejects ambiguous or conflicting records instead of guessing',()=>{
 const e={game:'x',trainer:'test',party:[['Pikachu',5]],kind:'First Battle',location:'Route 1',sources:['https://www.serebii.net/pokearth/']};
 const candidate={id:'1',trainer:'test',party:[['Pikachu',5]]};
 assert.equal(reconcileInventory([e],'x',[candidate,{...candidate,id:'2'}]).issues[0].reason,'ambiguous-match');
 const conflict=reconcileInventory([e,{...e,location:'Route 2'}],'x',[candidate]);
 assert.equal(conflict.matches.size,0);
 assert.equal(conflict.issues[0].reason,'conflicting-encounters');
 assert.equal(reconcileInventory([e],'x',[]).issues[0].reason,'missing-archive-team');
});
