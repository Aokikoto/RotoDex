import test from 'node:test';import assert from 'node:assert/strict';
import {rivalBattles,rivalsAt} from '../public/rival-battles.js';
import {guideMessage,trainerMessage} from '../src/discord-guides.js';
import {namesFor} from '../src/discord-autocomplete.js';
const origin='https://example.com';
test('rival records retain version, location, starter and real teams',()=>{
 for(const [game,rival] of [['red','blue'],['gold','silver'],['emerald','may'],['emerald','brendan'],['platinum','barry'],['black','cheren'],['white','bianca'],['black-2','hugh'],['black','n'],['sword','hop'],['scarlet','nemona']])assert.ok(namesFor('trainer',game).includes(rival),game+' '+rival);
 assert.ok(!namesFor('trainer','emerald').includes('cheren'));
 assert.ok(rivalBattles.every(r=>r.team.length&&r.source&&r.games.length));
 const teams=rivalsAt('hoenn-route-110','emerald').filter(r=>r.name==='May');
 assert.equal(teams.length,3);
 assert.ok(teams.find(r=>r.starter==='Torchic').team.some(p=>p.name==='Marshtomp'));
 assert.equal(rivalsAt('hoenn-route-110','black').length,0);
});
test('rival battle available on both trainer and place',()=>{
 const result=trainerMessage('may','emerald',origin,4).embeds[0];
 assert.match(result.description,/Hoenn Route 110/);
 assert.match(result.description,/Player chose/);
 const entry={key:'hoenn-route-110',name:'Route 110',data:{name:'hoenn-route-110',region:{name:'hoenn'},areas:[]}};
 const pages=Array.from({length:8},(_,i)=>guideMessage(entry,'emerald',origin,i+1));
 assert.ok(pages.some(p=>p.embeds[0].description.includes('Battle: May')&&p.embeds[0].description.includes('Player chose')));
});
