import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {gameChoices,encounterGame,groupedEncounterFields,locationMessage,locationPicker,readLocationControl} from '../src/discord-locations.js';
import {eventsFor} from '../src/events.js';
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
test('location grouping adds compatible slots within each encounter table',()=>{
 const f=groupedEncounterFields([row,row,{...row,minLevel:5,maxLevel:5},{...row,chance:10,conditions:['time-night']}],'emerald');
 assert.equal(f.length,1);
 assert.match(f[0].value,/Lv\. 4–5 · 12% chance · Morning \/ Day/);
 assert.match(f[0].value,/Lv\. 4–5 · 22% chance · Night/);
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
 assert.deepEqual(options.map(o=>o.value),['bundle-rs','bundle-emerald']);
 const menu=menus.find(m=>m.options.some(o=>o.value==='bundle-emerald'));
 assert.deepEqual(readLocationControl({custom_id:menu.custom_id,values:['bundle-emerald']},owner),{action:menu.custom_id.split(':')[1],eventOnly:false,id:'280',game:'bundle-emerald',page:1});
 assert.deepEqual(readLocationControl({custom_id:menu.custom_id,values:['bundle-emerald']},'1'),{forbidden:true});
 assert.equal(readLocationControl({custom_id:menu.custom_id,values:['all']},owner).action,'menu');
});

test('location cards omit the probability of guaranteed starters and gifts',()=>{
 const gift={...row,conditions:['story-progress-hall-of-fame'],chance:100};
 const [field]=groupedEncounterFields([
  {...row,method:'starter',chance:100},
  {...gift,method:'gift'},
  {...row,method:'gift-egg',chance:50},
  {...row,method:'surf',chance:100},
 ],'emerald');
 assert.deepEqual(field.value.split('\n'),[
  'Starter · Lv. 4','Gift · Lv. 4 · Story Progress Hall Of Fame','Gift Egg · Lv. 4 · 50% chance','Surf · Lv. 4 · 100% chance',
 ]);
});
test('location pagination names the locations inside each selection',()=>{
 const owner='123456789012345678',p={id:280,name:'ralts',displayName:'Ralts',game:'emerald',locations:Array.from({length:12},(_,i)=>({...row,location:'route-'+i})),events:[]};
 const [menu]=locationMessage(p,'https://example.com',false,1,owner).components[0].components;
 assert.equal(menu.type,3);
 assert.equal(menu.placeholder,'Choose a location');
 assert.deepEqual(menu.options.map(option=>option.label),['Route 0 – Route 4','Route 5 – Route 9','Route 10 – Route 11']);
 assert.equal(menu.options[0].default,true);
 assert.equal(readLocationControl({custom_id:menu.custom_id,values:['3']},owner).page,3);
});

test('event cards show documented distribution stats and keep raids distinct',()=>{
 const origin='https://example.com',homeArtwork=origin+'/home/151.png';
 const game='bundle-sv';
 const p={id:151,name:'mew',displayName:'Mew',game,homeArtwork,locations:[],events:eventsFor('mew','scarlet')};
 const [embed]=locationMessage(p,origin,true).embeds;
 assert.equal(embed.thumbnail.url,homeArtwork);
 assert.equal(embed.fields.length,1);
 const [{value}]=embed.fields;
 assert.match(value,/Ended · <t:1695049140:F>/);
 assert.match(value,/GETY0URMEW/);
 assert.match(value,/Lv\. 5.*Psychic.*Synchronize/);
 assert.match(value,/Tera Type\*\* Random .*\n.*Swift · Light Screen · Life Dew · One move varies by Tera Type/);
 assert.match(value,/Nature\*\* Random · \*\*EVs\*\* 0 in every stat/);
 assert.match(value,/Three guaranteed perfect IVs \(31\)\. The others vary\./);
 assert.match(value,/Player’s trainer name and ID.*Held item\*\* None/);
 assert.match(value,/Classic Ribbon · Shiny-locked/);
 assert.match(value,/Base stats · 600 total\*\*\n\*\*HP\*\* 100 · \*\*Attack\*\* 100 · \*\*Defense\*\* 100\n\*\*Sp\. Atk\*\* 100 · \*\*Sp\. Def\*\* 100 · \*\*Speed\*\* 100/);
 const raid=locationMessage({name:'mewtwo',displayName:'Mewtwo',game,locations:[],events:eventsFor('mewtwo','violet')},origin,true).embeds[0];
 assert.match(raid.fields[0].value,/Limited-time Tera Raid.*\nEnded · <t:1694995140:F>/);
 assert.doesNotMatch(raid.fields[0].value,/Mystery Gift|IVs|Base stats/);
});

test('event pagination exposes every page through ranges and preserves older messages',()=>{
 const owner='123456789012345678',origin='https://example.com';
 const p={id:151,name:'mew',displayName:'Mew',game:'bundle-sv',locations:[],
  events:Array.from({length:130},(_,index)=>({games:['scarlet','violet'],title:'Gift '+index,status:'Ended',location:'Mystery Gift',details:'Fixture'})),
 };
 const first=locationMessage(p,origin,true,1,owner);
 const [range,pages]=first.components.map(row=>row.components[0]);
 assert.deepEqual(range.options.map(option=>option.label),['Gift 0 – Gift 124','Gift 125 – Gift 129']);
 assert.equal(pages.options.length,25);
 const jump=readLocationControl({custom_id:range.custom_id,values:['26']},owner);
 assert.equal(jump.game,'bundle-sv');
 assert.equal(jump.eventOnly,true);
 const last=locationMessage(p,origin,true,jump.page,owner);
 assert.match(last.embeds[0].description,/Page 26 of 26/);
 assert.deepEqual(last.components[1].components[0].options,[{label:'Gift 125 – Gift 129',value:'26',default:true}]);
 assert.equal(readLocationControl({custom_id:'rdloc:page:e:151:'+owner+':bundle-sv:2'},owner).page,2);
});
