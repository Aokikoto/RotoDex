import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {emptySlot,moveOptions,exportTeam,teamTypes,teamChoices,teamHeldItemChoices,searchTeamChoices} from '../public/team-model.js';
test('team slots are independent',()=>{const a=emptySlot(),b=emptySlot();a.moves[0]='surf';assert.equal(b.moves[0],'');});
test('game filtered moves and export',()=>{const s=emptySlot();s.pokemon={name:'rotom',types:[{type:{name:'electric'}},{type:{name:'ghost'}}],moves:[{move:{name:'thunderbolt'},version_group_details:[{version_group:{name:'platinum'}}]},{move:{name:'protect'},version_group_details:[{version_group:{name:'scarlet-violet'}}]}]};s.moves[0]='thunderbolt';assert.deepEqual(moveOptions(s.pokemon,'platinum'),['thunderbolt']);assert.deepEqual(teamTypes([s]),{electric:1,ghost:1});assert.match(exportTeam([s]),/Rotom\nLevel: 50\n- Thunderbolt/);});

test('team dropdown search matches display names, IDs and canonical names',()=>{
 const options=teamChoices([
  ['pikachu','25','Pikachu'],['rotom-fan','10011','Fan Rotom'],['rotom','479','Rotom'],
  ['poke-ball','4','Poké Ball'],['nidoran-f','29','Nidoran♀'],['',null,'No held item','none'],
 ]);
 for(const [query,value] of [['25','pikachu'],['ROTOM FAN','rotom-fan'],['Rotom','rotom'],['poke ball','poke-ball'],['nidoran♀','nidoran-f'],['none','']]){
  assert.equal(searchTeamChoices(options,query)[0]?.value,value);
 }
 assert.deepEqual(searchTeamChoices(options,'unlisted'),[]);
});

test('the team held-item menu excludes event crystals and keeps documented held items',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../public/discord-catalog.json',import.meta.url),'utf8'));
 const options=teamHeldItemChoices(catalog);
 const keys=new Set(options.map(choice=>choice.value));
 assert.equal(options[0].name,'No held item');
 assert.equal(keys.size,options.length);
 assert.ok(catalog.item.some(([key])=>key==='dynamax-crystal-aur2095'));
 for(const query of ['Aur2095','Boo5235','dynamax crystal','rotom catalog','legend plate','ability patch']){
  assert.deepEqual(searchTeamChoices(options,query),[],query);
 }
 for(const key of ['light-ball','leftovers','oran-berry','roseli-berry','booster-energy','covert-cloak','reaper-cloth','pikanium-z--held','raichunite-x','griseous-core']){
  assert.ok(keys.has(key),key);
 }
});
