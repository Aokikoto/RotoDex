import test from 'node:test';
import assert from 'node:assert/strict';
import {itemMessage} from '../src/discord-item.js';
import {resourceMessage} from '../src/discord.js';

const origin='https://example.com';
const owner='123456789012345678';

test('Item bag descriptions use the recorded release instead of an outdated generic effect',()=>{
 const item={key:'fresh-water',name:'Fresh Water',data:{id:30,flavor_text_entries:[
  {version_group:{name:'legends-za'},language:{name:'en'},text:'Restores 30 HP.'},
  {version_group:{name:'legends-za'},language:{name:'ja'},text:'Japanese description'},
  {version_group:{name:'black-white'},language:{name:'en'},text:'Restores 50 HP.'},
 ],effect_entries:[{language:{name:'en'},short_effect:'Restores 50 HP.'}]}};
 const latest=itemMessage(item,origin,owner).embeds[0];
 assert.match(latest.description,/Legends: Z-A\*\*\nRestores 30 HP/);
 assert.match(latest.thumbnail.url,/\/za\/freshwater\.png$/);
 const unova=itemMessage(item,origin,owner,{game:'bundle-bw'}).embeds[0];
 assert.match(unova.description,/Black \/ White\*\*\nRestores 50 HP/);
});

test('Item acquisition can show an edition-only trade and handles missing records',()=>{
 const armor={key:'malicious-armor',name:'Malicious Armor',data:{id:2342}};
 const locations=itemMessage(armor,origin,owner,{view:'locations',game:'bundle-sv',emojiIds:{violet:'12345'}});
 assert.deepEqual(locations.embeds[0].fields,[{name:'Zapapico',value:'Exchange 10 Sinistea Chips · Violet · <:rd_violet:12345>'}]);
 assert.deepEqual(locations.components[1].components[0].options.map(choice=>choice.value),['bundle-sv','bundle-za']);

 const sprite='https://example.com/item.png';
 const unknown={key:'fixture-item',name:'Fixture Item',data:{id:5000,sprites:{default:sprite}}};
 const empty=itemMessage(unknown,origin,owner,{view:'locations'});
 assert.match(empty.embeds[0].description,/No documented acquisition records/);
 assert.equal(empty.embeds[0].thumbnail.url,sprite);
 assert.equal(empty.components.length,1);
});

test('fossil item cards show the revived Pokémon in Details and Where to Obtain',()=>{
 const fossils=[
  ['helix-fossil','Omanyte'],['dome-fossil','Kabuto'],['old-amber','Aerodactyl'],['root-fossil','Lileep'],
  ['claw-fossil','Anorith'],['skull-fossil','Cranidos'],['armor-fossil','Shieldon'],['cover-fossil','Tirtouga'],
  ['plume-fossil','Archen'],['jaw-fossil','Tyrunt'],['sail-fossil','Amaura'],
  ['fossilized-bird','Dracozolt · with Fossilized Drake\nArctozolt · with Fossilized Dino'],
  ['fossilized-fish','Dracovish · with Fossilized Drake\nArctovish · with Fossilized Dino'],
  ['fossilized-drake','Dracozolt · with Fossilized Bird\nDracovish · with Fossilized Fish'],
  ['fossilized-dino','Arctozolt · with Fossilized Bird\nArctovish · with Fossilized Fish'],
 ];
 for(const [key,expected] of fossils){
  const entry={category:'item',key,name:key,data:{id:100,name:key}};
  for(const view of ['details','locations']){
   const result=itemMessage(entry,origin,owner,{view});
   assert.equal(result.embeds[0].fields.find(field=>field.name==='Revives')?.value,expected,key);
  }
  assert.equal(resourceMessage(entry,origin).embeds[0].fields.find(field=>field.name==='Revives')?.value,expected,key);
 }
});
