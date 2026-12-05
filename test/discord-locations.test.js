import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {gameChoices,encounterGame,groupedEncounterFields,locationMessage} from '../src/discord-locations.js';
test('location and events expose game autocomplete and page',()=>{
 for(const name of ['location','events']){
  const c=commands.find(c=>c.name===name);
  assert.equal(c.options.find(o=>o.name==='game').autocomplete,true);
  assert.equal(c.options.find(o=>o.name==='page').min_value,1);
 }
});
test('game suggestions cover versions and accept friendly names',()=>{
 assert.ok(gameChoices().length<=25);
 assert.ok(gameChoices('emer').some(c=>c.value==='emerald'));
 assert.ok(gameChoices('legends').some(c=>c.value==='legends-za'));
 assert.equal(encounterGame('Omega Ruby'),'omega-ruby');
 assert.equal(encounterGame('all'),null);
 assert.throws(()=>encounterGame('not-a-game'));
});
const row={game:'emerald',location:'hoenn-route-102-area',method:'walk',minLevel:4,maxLevel:4,chance:4,conditions:[]};
test('grouping preserves rates and conditions without inventing totals',()=>{
 const f=groupedEncounterFields([row,row,{...row,minLevel:5,maxLevel:5},{...row,chance:10,conditions:['time-night']}],'emerald');
 assert.equal(f.length,1);
 assert.match(f[0].value,/4% per slot/);
 assert.match(f[0].value,/4 \(×2 slots\), 5/);
 assert.match(f[0].value,/10% per slot • Time Night/);
 assert.doesNotMatch(f[0].value,/Lv\. 4–4/);
});
test('page option reaches all location groups and includes artwork',()=>{
 const p={name:'ralts',displayName:'Ralts',game:'emerald',artwork:'https://example.com/art.png',events:[],locations:Array.from({length:12},(_,i)=>({...row,location:'route-'+i}))};
 const a=locationMessage(p,'https://example.com',false,1).embeds[0],b=locationMessage(p,'https://example.com',false,3).embeds[0];
 assert.match(a.description,/Page 1 of 3/);
 assert.match(b.description,/Page 3 of 3/);
 assert.equal(b.fields.length,2);
 assert.equal(b.thumbnail.url,p.artwork);
 assert.ok(a.fields.every(f=>f.value.length<=1024));
});
