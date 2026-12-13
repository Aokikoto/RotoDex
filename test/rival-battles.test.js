import test from 'node:test';import assert from 'node:assert/strict';
import {rivalBattles,rivalsAt} from '../public/rival-battles.js';
import {guideMessage,trainerMessage,trainerRecords} from '../src/discord-guides.js';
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
 const result=trainerMessage('may','emerald',origin,7).embeds[0];
 assert.match(result.description,/Hoenn Route 110/);
 assert.match(result.description,/Player chose/);
 const entry={key:'hoenn-route-110',name:'Route 110',data:{name:'hoenn-route-110',region:{name:'hoenn'},areas:[]}};
 const pages=Array.from({length:8},(_,i)=>guideMessage(entry,'emerald',origin,i+1));
 assert.ok(pages.some(p=>p.embeds[0].description.includes('Battle: May')&&p.embeds[0].description.includes('Player chose')));
});

test('Emerald May and Brendan have all five story encounters, with alternate Rustboro location and correct variant distinctions',()=>{
 for(const rival of ['May','Brendan']){
  const records=rivalBattles.filter(r=>r.name===rival&&r.games.includes('emerald'));
  assert.equal(records.length,15);
  for(let i=1;i<=5;i++)assert.equal(records.filter(r=>r.order===i).length,3);
  assert.equal(rivalsAt('hoenn-route-104','emerald').filter(r=>r.name===rival&&r.order===2).length,3);
  assert.equal(rivalsAt('lilycove-city','emerald').filter(r=>r.name===rival&&r.order===5).length,3);
  assert.equal(records.find(r=>r.order===2&&r.starter==='Torchic').team[0].name,rival==='May'?'Torkoal':'Slugma');
  assert.equal(records.find(r=>r.order===4&&r.starter==='Mudkip').team[1].name,rival==='May'?'Lombre':'Pelipper');
 }
});

test('trainer party sprites preserve team order and selected battle data',()=>{
 const result=trainerMessage('brendan','emerald',origin,1,{battle:'hoenn-route-110:3:route-110',starter:'mudkip'});
 const [header,...team]=result.embeds;
 assert.match(header.description,/Rematch — Route 110/);
 assert.match(header.description,/Player chose Mudkip/);
 assert.deepEqual(team.map(e=>e.title),['Slugma • Lv. 18','Wingull • Lv. 18','Grovyle • Lv. 20']);
 assert.deepEqual(team.map(e=>e.thumbnail.url.split('/').at(-1)),['218.png','278.png','253.png']);
 assert.match(team[0].description,/Magma Armor/);
 assert.match(team[2].description,/Leaf Blade|Absorb/);
 assert.ok(result.embeds.length<=10);
 assert.ok(result.embeds.reduce((n,e)=>n+(e.title||'').length+(e.description||'').length+(e.footer?.text||'').length,0)<=6000);
});

test('Isle of Armor rival battles preserve scaling, rematches and form sprites',()=>{
 const sword='the-isle-of-armor-sword',shield='the-isle-of-armor-shield';
 assert.ok(namesFor('trainer',sword).includes('klara'));
 assert.ok(!namesFor('trainer',shield).includes('klara'));
 assert.ok(namesFor('trainer',shield).includes('avery'));
 const variants=rivalsAt('fields-of-honor',shield);
 assert.deepEqual(variants.map(r=>r.team[1].level),[12,60]);
 const battle=trainerMessage('avery',shield,origin,1,{battle:'fields-of-honor:2:fields-of-honor'});
 assert.ok(battle.embeds.some(e=>e.title==='Galarian Slowpoke • Lv. 60'&&e.thumbnail?.url.endsWith('/10164.png')));
 const rematches=rivalsAt('master-dojo',shield).filter(r=>r.name==='Avery'&&r.order>=7);
 assert.equal(rematches.length,2);
 assert.equal(rematches[1].team.at(-1).id,10172);
 assert.match(rematches[1].condition,/Galarian Star Tournament/);
 for(const [edition,trainer] of [[sword,'klara'],[shield,'avery']]){
  const battles=trainerRecords(trainer,edition).filter(row=>!row.t.variableLevels);
  assert.equal(battles.length,8);
  assert.equal(new Set(battles.map(row=>row.battle)).size,8);
  assert.deepEqual(battles.slice(0,2).map(row=>row.choiceLabel),[
   'First Battle (Before Darkest Day) — Fields of Honor',
   'First Battle (After Darkest Day) — Fields of Honor',
  ]);
  assert.ok(battles.slice(0,-1).every(row=>row.t.role==='Pokémon Trainer'));
  assert.equal(battles.at(-1).t.role,'Gym Leader');
 }
 assert.deepEqual(trainerRecords('klara','sword'),[]);
 assert.deepEqual(trainerRecords('avery','shield'),[]);
});
