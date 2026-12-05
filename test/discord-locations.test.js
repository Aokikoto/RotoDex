import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {gameChoices,encounterGame,groupedEncounterFields,locationMessage,locationPicker,readLocationControl} from '../src/discord-locations.js';
test('location and events use native Pokemon and game autocomplete',()=>{
 for(const name of ['location','events']){
  const c=commands.find(c=>c.name===name);
  assert.deepEqual(c.options.map(o=>o.name),['pokemon','game']);
  assert.ok(c.options.every(o=>o.autocomplete&&o.required));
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

test('game picker exposes only bundles with recorded games without typing',()=>{
 const owner='123456789012345678',p={id:280,displayName:'Ralts',locations:[row,{...row,game:'ruby'}],events:[]};
 const result=locationPicker(p,false,owner),menus=result.components.flatMap(r=>r.components);
 assert.ok(menus.length<=5);
 assert.ok(menus.every(m=>m.type===3&&m.options.length<=25&&m.custom_id.length<=100));
 const options=menus.flatMap(m=>m.options);
 assert.equal(options.length,3);
 assert.ok(options.some(o=>o.value==='bundle-emerald'));
 assert.ok(!options.some(o=>o.value==='bundle-za'));
 const menu=menus.find(m=>m.options.some(o=>o.value==='bundle-emerald'));
 assert.deepEqual(readLocationControl({custom_id:menu.custom_id,values:['bundle-emerald']},owner),{action:menu.custom_id.split(':')[1],eventOnly:false,id:'280',game:'bundle-emerald',page:1});
 assert.deepEqual(readLocationControl({custom_id:menu.custom_id,values:['bundle-emerald']},'1'),{forbidden:true});
});
test('results have working arrow-only next and previous controls',()=>{
 const owner='123456789012345678',p={id:280,name:'ralts',displayName:'Ralts',game:'emerald',locations:Array.from({length:12},(_,i)=>({...row,location:'route-'+i})),events:[]};
 const buttons=locationMessage(p,'https://example.com',false,1,owner).components[0].components;
 assert.equal(buttons[0].disabled,true);
 assert.equal(buttons[1].disabled,false);
 assert.equal(readLocationControl(buttons[1],owner).page,2);
 assert.equal(buttons.length,2);
 assert.equal(buttons[0].emoji.name,'⬅️');assert.equal(buttons[1].emoji.name,'➡️');
});
