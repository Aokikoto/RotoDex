import test from 'node:test';import assert from 'node:assert/strict';
import {archiveNames,archivedBattles} from '../src/trainer-archive.js';
import {trainerRecords,trainerMessage} from '../src/discord-guides.js';
import {nativeChoices,namesFor} from '../src/discord-autocomplete.js';
import {withGuideControls,readGuideControl} from '../src/discord-game-picker.js';
const origin='https://example.com',owner='123456789012345678';
test('archive makes major trainers and grunts searchable in their games',()=>{
 for(const [g,n] of [['red','brock'],['emerald','steven'],['emerald','team-aqua-grunt'],['heartgold','red'],['platinum','cynthia'],['black','ghetsis'],['black-2','benga']])assert.ok(namesFor('trainer',g).includes(n),g+' '+n);
 assert.ok(!archiveNames('scarlet').length);
 assert.ok(nativeChoices('trainer',[{name:'game',value:'emerald'},{name:'name',value:'steven',focused:true}]).some(c=>c.value==='steven'));
});
test('Steven in Emerald has six Pokémon, and real held items survive import',()=>{
 const r=trainerMessage('steven','emerald',origin);
 assert.equal(r.embeds.length,7);
 assert.ok(r.embeds.some(e=>e.title.includes('Metagross')));
 assert.match(r.embeds[0].description,/Meteor Falls/);
 const rox=archivedBattles('roxanne','emerald');assert.ok(rox.some(r=>r.t.team.some(p=>p.heldItem==='Oran Berry')));
});
test('PWT and archive version limitations remain visible; navigation uses archive IDs',()=>{
 const p=trainerRecords('red','black-2').find(r=>r.battle.includes('_pwt:'));
 assert.ok(p);assert.match(p.t.condition,/provisional/);
 const raw=trainerMessage('red','black-2',origin,1,{battle:p.battle});
 assert.match(raw.embeds[0].description,/Pool, not a fixed party/);
 const r=trainerMessage('n','black',origin),payload=withGuideControls(r,'trainer','n','black',owner,origin);
 assert.equal(readGuideControl(payload.components[0].components.at(-1).components[1],owner,payload,origin).page,2);
});

test('Lance HGSS battle labels expose verified locations and no ROM IDs',()=>{
 const choices=nativeChoices('trainer',[{name:'game',value:'heartgold'},{name:'name',value:'lance'},{name:'battle',value:'',focused:true}]);
 assert.deepEqual(choices.map(c=>c.name),['First Battle — Indigo Plateau','Double Battle with Player — Team Rocket HQ','Rematch — Indigo Plateau','Double Battle with Clair — Dragon’s Den']);
 for(const choice of choices){
  const r=trainerMessage('lance','heartgold',origin,1,{battle:choice.value});
  assert.ok(r.embeds[0].description.includes(choice.name));
 }
 assert.ok(nativeChoices('trainer',[{name:'game',value:'soulsilver'},{name:'name',value:'clair'},{name:'battle',value:'',focused:true}]).some(c=>c.name==='Double Battle with Lance — Dragon’s Den'));
 assert.ok(archivedBattles('falkner','heartgold').some(r=>r.battleLabel==='Rematch — Fighting Dojo, Saffron City'));
 assert.ok(archivedBattles('red','heartgold').some(r=>r.battleLabel==='First Battle — Mt. Silver'));
});

test('encounter-specific trainer titles are visible without changing lookup values or battle labels',()=>{
 const cases=[['emerald','roxanne','Gym Leader Roxanne'],['heartgold','lance','Champion Lance'],['platinum','cynthia','Champion Cynthia'],['black','ghetsis','Team Plasma Boss Ghetsis'],['emerald','archie','Team Aqua Boss Archie'],['emerald','team-aqua-grunt','Team Aqua Grunt'],['emerald','salon-maiden-anabel','Salon Maiden Anabel'],['heartgold','executive-ariana','Team Rocket Executive Ariana'],['scarlet','katy','Gym Leader Katy']];
 for(const [game,name,title] of cases){
  assert.equal(trainerMessage(name,game,origin).embeds[0].title,title,game+' '+name);
  const suggestions=nativeChoices('trainer',[{name:'game',value:game},{name:'name',value:title,focused:true}]);
  assert.ok(suggestions.some(c=>c.value===name&&c.name===title),title);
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
