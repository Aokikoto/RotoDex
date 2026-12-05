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
