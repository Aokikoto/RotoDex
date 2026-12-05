import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/discord.js';
import {guidePicker,readGuideControl,resolvePlace,withGuideControls,availableGuideGames} from '../src/discord-game-picker.js';
import {mapMessage} from '../src/discord-guides.js';
import {LookupError} from '../src/pokeapi.js';
const origin='https://example.com',owner='123456789012345678';
test('every game-dependent slash command has native game suggestions and no page option',()=>{
 for(const name of ['map','place','encounters','trainer','location','events','game']){
  const c=commands.find(c=>c.name===name);
  assert.ok(c);
  assert.ok(c.options.find(o=>o.name==='game').autocomplete);
  assert.ok(!c.options.some(o=>o.name==='page'));
 }
 assert.deepEqual(commands.find(c=>c.name==='game').options.map(o=>o.name),['game']);
 assert.deepEqual(commands.find(c=>c.name==='place').options.map(o=>o.name),['game','category','name']);
});
test('game dropdowns preserve query and reject other users',()=>{
 const name='Route 4',p=guidePicker('place',name,owner,origin,['black','white']);
 const m=p.components.flatMap(r=>r.components).find(m=>m.options.some(o=>o.value==='black'));
 assert.ok(m);assert.ok(p.components.every(r=>r.components[0].options.length<=25));
 const data={custom_id:m.custom_id,values:['black']};
 assert.deepEqual(readGuideControl(data,owner,p,origin),{cmd:'place',name:'route-4',action:m.custom_id.split(':')[3],game:'black',page:1});
 assert.deepEqual(readGuideControl(data,'1',p,origin),{forbidden:true});
});
test('route lookup uses selected game region and does not silently choose a different region',async()=>{
 const seen=[],dex={lookup:async(c,k)=>{seen.push(k);if(k==='unova-route-4')return {key:k,data:{}};throw new LookupError('not found',404);}};
 assert.equal((await resolvePlace(dex,'location','Route 4','black')).key,'unova-route-4');
 assert.deepEqual(seen,['unova-route-4']);
 await assert.rejects(resolvePlace(dex,'location','Route 4',null),/specific game/);
 await assert.rejects(resolvePlace(dex,'location','Route 4','emerald'),/No matching location/);
});
test('map selections keep the original query and selected game',()=>{
 const location={name:'Unova Route 1',key:'unova-route-1',data:{name:'unova-route-1'}};
 const result=withGuideControls(mapMessage(location,'black',origin),'map','route-1','black',owner,origin);
 const [menu]=result.components[0].components;
 const id=menu.options[1].value;
 assert.deepEqual(readGuideControl({custom_id:menu.custom_id,values:[id]},owner,result,origin),{
  cmd:'map',name:'route-1',action:'map',game:'black',page:1,filters:{mapId:id},
 });
});

test('route picker excludes versions without matching geographic records',async()=>{
 const dex={lookup:async(c,k)=>{if(k==='unova-route-4')return {key:k,data:{version_groups:[{name:'black-white'},{name:'black-2-white-2'}]}};throw new LookupError('not found',404);}};
 const games=await availableGuideGames({dex},'place','Route 4');
 assert.deepEqual(games,['black','white','black-2','white-2']);
 assert.ok(!games.includes('emerald')&&!games.includes('platinum'));
});
test('maps list only versions with matching map assets',async()=>{
 const dex={lookup:async(c,k)=>({key:k,data:{version_groups:[{name:'ruby-sapphire'},{name:'emerald'},{name:'omega-ruby-alpha-sapphire'}]}})};
 assert.deepEqual(await availableGuideGames({dex},'map','mauville-city'),['ruby','sapphire','emerald','omega-ruby','alpha-sapphire']);
});
