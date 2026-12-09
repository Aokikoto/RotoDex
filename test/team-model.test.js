import test from 'node:test';import assert from 'node:assert/strict';import {emptySlot,moveOptions,exportTeam,teamTypes,teamChoices,searchTeamChoices} from '../public/team-model.js';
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
