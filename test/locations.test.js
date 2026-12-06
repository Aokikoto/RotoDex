import test from 'node:test';import assert from 'node:assert/strict';import {createPokeAPI,flattenEncounters} from '../src/pokeapi.js';import {locationMessage,commands} from '../src/discord.js';
const detail=(method,chance)=>({method:{name:method},min_level:10,max_level:12,chance,condition_values:[{name:'time-night'}]});
const data=[{location_area:{name:'route-4',url:'https://pokeapi.co/api/v2/location-area/123/'},version_details:[{version:{name:'black'},encounter_details:[detail('walk',20),detail('gift',100)]},{version:{name:'white'},encounter_details:[detail('unknown-method',10)]}]}];
test('encounters retain map join ID, game, method and conditions',()=>{const rows=flattenEncounters(data);assert.equal(rows.length,3);assert.equal(rows[0].locationId,'123');assert.equal(rows[0].category,'wild');assert.equal(rows[1].category,'special');assert.equal(rows[2].category,'other');assert.deepEqual(rows[0].conditions,['time-night']);});
test('Pokémon location data identifies the Let’s Go starter and retains Bill’s gift',async()=>{
 const encounters=[['pallet-town-area','lets-go-eevee'],['goldenrod-city-bills-house','heartgold']].map(([name,version])=>({
  location_area:{name},version_details:[{version:{name:version},encounter_details:[detail('gift',100)]}],
 }));
 const api=createPokeAPI(async url=>Response.json(url.endsWith('/encounters')?encounters:{id:133,name:'eevee'}));
 const result=await api.locations('eevee');
 assert.deepEqual(result.locations.filter(r=>r.game==='lets-go-eevee'||r.game==='heartgold').map(r=>[r.method,r.category]),[['starter','special'],['gift','special']]);
});
test('game filter and historical events are separate',async()=>{const api=createPokeAPI(async url=>Response.json(url.endsWith('/encounters')?data:{id:151,name:'mew',location_area_encounters:'https://pokeapi.co/api/v2/pokemon/151/encounters'}));const b=await api.locations('mew','black');assert.equal(b.locations.length,2);assert.equal(b.events.length,0);const s=await api.locations('mew','scarlet');assert.equal(s.locations.length,0);assert.equal(s.events.length,1);assert.equal(s.events[0].status,'Ended');const eventEmbed=locationMessage(s,'https://example.com',true).embeds[0];assert.match(eventEmbed.fields.map(f=>f.name+' '+f.value).join(' '),/Mystery Gift/);assert.ok(commands.some(c=>c.name==='location'));});
