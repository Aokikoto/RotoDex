import test from 'node:test';import assert from 'node:assert/strict';
import {modernBattles} from '../public/modern-trainer-battles.js';
import {trainerMessage,trainerRecords} from '../src/discord-guides.js';
import {namesFor} from '../src/discord-autocomplete.js';
const origin='https://example.com';
test('modern sourced records are valid and searchable',()=>{
 assert.equal(modernBattles.length,33);
 assert.ok(modernBattles.every(r=>r.team.length&&r.team.every(p=>p.level>0&&p.moves?.length)&&r.source.startsWith('https://www.serebii.net/')));
 for(const g of ['scarlet','violet'])for(const n of ['katy','brassius','iono','kofu','larry','ryme','tulip','grusha','rika','poppy','hassel','geeta'])assert.ok(namesFor('trainer',g).includes(n));
 assert.ok(trainerRecords('larry','scarlet').length>=2);
 assert.match(trainerMessage('katy','scarlet',origin).embeds[3].description,/Tera type.*Bug/);
 assert.ok(namesFor('trainer','sword').includes('bea')&&!namesFor('trainer','shield').includes('bea'));
 assert.ok(namesFor('trainer','shield').includes('allister')&&!namesFor('trainer','sword').includes('allister'));
 assert.equal(trainerRecords('volo','legends-arceus').length,5);
 assert.equal(trainerMessage('volo','legends-arceus',origin,3).embeds.length,7);
 assert.match(trainerMessage('diantha','x',origin).embeds.at(-1).description,/Gardevoirite/);
});

test('Paldea trainer names retain only their exact documented archive encounter',()=>{
 for(const game of ['scarlet','violet']){
  assert.ok(namesFor('trainer',game).includes('martina'));
  const martina=trainerRecords('martina',game);
  assert.equal(martina.length,1);
  assert.equal(martina[0].battle,'modern:'+game+':118');
  assert.equal(martina[0].verified,true);
  assert.equal(martina[0].t.role,'Student');
  assert.match(martina[0].battleLabel,/South Province Area Three/);
  assert.deepEqual(martina[0].t.team.map(mon=>[mon.name,mon.level]),[['Arrokuda',11]]);
  assert.match(martina[0].t.extraSources[0],/pokearth\/paldea/);
  assert.ok(trainerRecords('schoolgirl',game).some(row=>row.battle===martina[0].battle));
 }
});
