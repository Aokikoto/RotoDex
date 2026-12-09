import test from 'node:test';
import assert from 'node:assert/strict';
import {worldDirectory} from '../public/world-directory.js';
import {worldEncounters} from '../src/world-encounters.js';
import {placesFor,nativeChoices} from '../src/discord-autocomplete.js';
import {guideMessage} from '../src/discord-guides.js';
test('canonical location directory has stable identities independent of language',()=>{
 assert.ok(Object.keys(worldDirectory).length>=1000);
 assert.ok(worldDirectory['cerulean-cave'].id);
 for(const game of ['red','blue','red-japan','green-japan','blue-japan'])assert.ok(placesFor(game).includes('cerulean-cave'));
 assert.ok(!placesFor('emerald').includes('cerulean-cave'));
});
test('encounter summaries remain exact-version records',()=>{
 assert.ok(worldEncounters.black['unova-route-4']);
 assert.ok(!worldEncounters.emerald['unova-route-4']);
 assert.ok(Object.keys(worldEncounters).length>=30);
 const e={key:'unova-route-4',name:'Route 4',data:{name:'unova-route-4',region:{name:'unova'},areas:[]}};
 const guide=guideMessage(e,'black','https://example.com');
 const result=guide.embeds[0];
 assert.ok(result.fields.some(f=>f.name.includes('Recorded Pokémon')));
 assert.match(result.description,/Overview/);
 const encounterPage=guide.pageLabels.findIndex(label=>label.startsWith('Wild Pokémon'))+1;
 assert.ok(encounterPage>1);
 const next=guideMessage(e,'black','https://example.com',encounterPage);
 assert.match(next.embeds[0].description,/Pokémon encounters/);
 assert.ok(next.placeRows.length&&next.placeRows.every(e=>e.thumbnail?.url));
});
test('localized aliases do not create duplicate location identities',()=>{
 const record=Object.entries(worldDirectory).find(([key,r])=>placesFor('red').includes(key)&&r.names['ja-hrkt']);
 if(record){const [key,r]=record;const result=nativeChoices('place',[{name:'game',value:'red'},{name:'name',focused:true,value:r.names['ja-hrkt']}]);assert.ok(result.some(c=>c.value===key));}
});

test('expanded location inventories keep newer regions and DLC in the documented release',()=>{
 assert.ok(placesFor('legends-arceus',{includeMaps:false}).includes('obsidian-fieldlands'));
 assert.ok(placesFor('scarlet',{includeMaps:false}).includes('naranja-academy'));
 assert.ok(!placesFor('violet',{includeMaps:false}).includes('naranja-academy'));
 assert.ok(placesFor('the-teal-mask-violet',{includeMaps:false}).includes('mossui-town'));
 assert.ok(!placesFor('the-indigo-disk-violet',{includeMaps:false}).includes('mossui-town'));
 assert.ok(placesFor('the-indigo-disk-violet',{includeMaps:false}).includes('area-zero-underdepths'));
 assert.ok(placesFor('legends-za',{includeMaps:false}).includes('legends-za-wild-zone-20'));
 assert.ok(!placesFor('x',{includeMaps:false}).includes('legends-za-wild-zone-20'));
 assert.ok(placesFor('mega-dimension',{includeMaps:false}).includes('hyperspace-lumiose'));
 assert.ok(!placesFor('legends-za',{includeMaps:false}).includes('hyperspace-lumiose'));
});
