import {guideResult} from '../src/discord-game-picker.js';
import {modernEncounterAreaKeys} from '../src/modern-encounters.js';
import test from 'node:test';import assert from 'node:assert/strict';import {createEncyclopedia,summary} from '../src/encyclopedia.js';import {categories,resourceRef} from '../public/catalog.js';import {commands,resourceMessage} from '../src/discord.js';
const mock=async path=>{if(path.includes('?'))return {count:1,results:[{name:'thunder-stone',url:'https://pokeapi.co/api/v2/item/83/'}]};return {id:83,name:'thunder-stone',cost:3000,effect_entries:[{language:{name:'en'},short_effect:'Evolves certain Pokémon.'}]};};
test('catalog and allowed resource references',()=>{assert.ok(categories.length>=49);assert.deepEqual(resourceRef('https://pokeapi.co/api/v2/item/83/'),{category:'item',key:'83'});assert.equal(resourceRef('https://example.com/api/v2/item/83/'),null);});
test('search, browse, item details, character source',async()=>{const api=createEncyclopedia(mock);const r=await api.search('thunder','item');assert.equal(r.results[0].key,'thunder-stone');assert.equal((await api.list('item')).count,1);const d=await api.lookup('item','Thunder Stone');assert.equal(summary(d).fields[0].value,'3000');assert.match(resourceMessage(d,'https://example.com').embeds[0].description,/Evolves/);assert.equal((await api.lookup('character','Cynthia')).data.region,'Sinnoh');await assert.rejects(api.lookup('../x','1'),{status:400});});
test('unnamed resources need IDs and commands are registered',async()=>{const api=createEncyclopedia(mock);await assert.rejects(api.lookup('machine','tm26'),{status:400});assert.ok(commands.some(c=>c.name==='lookup'));assert.ok(commands.some(c=>c.name==='search'));});

test('source-backed locations resolve without an upstream ID and remain searchable',async()=>{
 const dex=createEncyclopedia(async()=>({count:1,results:[{name:'hyperspace-lumiose'}]}));
 const result=await dex.lookup('location','hyperspace-lumiose');
 assert.equal(result.key,'hyperspace-lumiose');
 assert.equal(result.data.region.name,'kalos');
 assert.match(result.source,/bulbapedia/);
 const map = await guideResult({dex},'map','hyperspace-lumiose','mega-dimension','https://example.com');
 assert.match(map.embeds[0].image.url,/Hyperspace_Lumiose_Map\.png$/);
 const place = await guideResult({dex},'place','legends-za-wild-zone-20','legends-za','https://example.com');
 assert.equal(place.embeds[0].title,'Wild Zone 20');
 const matches=await dex.search('hyperspace lumiose','location');
 assert.deepEqual(matches.results,[{category:'location',key:'hyperspace-lumiose',name:'Hyperspace Lumiose'}]);
});

test('main-series geography and release browsing exclude upstream spin-offs before pagination',async()=>{
 const listings={
  location:['pallet-town','outskirt-stand','viridian-city'],
  'location-area':['kanto-route-1-area','outskirt-stand-outside','motostoke-outskirts-area'],
  region:['kanto','orre','paldea'],
  version:['black','colosseum','xd','champions','black-2'],
  'version-group':['black-white','colosseum','xd','champions','black-2-white-2'],
 };
 const dex=createEncyclopedia(async path=>{
  if(path==='location/1095/')return {id:1095,name:'outskirt-stand'};
  const names=listings[path.split('/')[0]];
  return {count:names.length,results:names.map(name=>({name}))};
 });
 for(const [category,names] of Object.entries(listings)){
  const page=await dex.list(category,1,1);
  assert.equal(page.count,category==='location-area'?2+modernEncounterAreaKeys().length:2,category);
  assert.deepEqual(page.results.map(r=>r.key),[names.at(-1)],category);
  for(const name of names.slice(1,-1)){
   assert.deepEqual((await dex.search(name,category)).results,[]);
   await assert.rejects(dex.lookup(category,name),{status:404});
  }
 }
 await assert.rejects(dex.lookup('location','1095'),{status:404});
});
