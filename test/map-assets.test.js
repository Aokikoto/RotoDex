import test from 'node:test';import assert from 'node:assert/strict';import {mapsFor,mapAssets} from '../public/map-assets.js';test('maps respect game labels and preserve provenance',()=>{assert.equal(mapsFor('mauville-city','rse').length,2);assert.ok(mapsFor('mauville-city','rse').every(x=>x.game==='Emerald'));assert.equal(mapsFor('mauville-city','oras').length,1);assert.equal(mapsFor('other','oras').length,0);assert.ok(mapAssets.every(x=>x.source&&x.contributor&&x.basis));});
test('registry works across regions',()=>{assert.equal(mapsFor('pallet-town','frlg').length,1);assert.equal(mapsFor('goldenrod-city','hgss').length,1);assert.equal(mapsFor('hoenn-route-110','rse').length,2);assert.equal(mapsFor('pallet-town','oras').length,0);});
import {mapSupportsGame,mapMessage} from '../src/discord-guides.js';
import {namesFor} from '../src/discord-autocomplete.js';
import {worldDirectory} from '../public/world-directory.js';
import {createHash} from 'node:crypto';
test('numbered Kanto and Hoenn routes have version-correct maps',()=>{
 for(const game of ['ruby','sapphire','emerald'])for(let n=101;n<=134;n++){
  const key='hoenn-route-'+n;
  assert.ok(namesFor('map',game).includes(key),game+' '+key);
  assert.ok(mapsFor(key).some(a=>mapSupportsGame(a,game)));
 }
 for(const game of ['red','blue','yellow'])for(let n=1;n<=25;n++){
  const key='kanto-'+([19,20,21].includes(n)?'sea-':'')+'route-'+n;
  assert.ok(namesFor('map',game).includes(key),game+' '+key);
 }
 const route19=mapsFor('kanto-sea-route-19');
 assert.equal(route19.filter(a=>mapSupportsGame(a,'yellow')).length,1);
 assert.equal(route19.filter(a=>mapSupportsGame(a,'red')).length,1);
 assert.notEqual(route19.find(a=>mapSupportsGame(a,'yellow')).src,route19.find(a=>mapSupportsGame(a,'red')).src);
 assert.ok(!namesFor('map','ruby').includes('artisan-cave'));
});
test('expanded maps retain canonical location keys, unique IDs and correct file URL paths',()=>{
 assert.equal(new Set(mapAssets.map(a=>a.id)).size,mapAssets.length);
 for(const a of mapAssets.filter(a=>a.versions)){
  assert.ok(worldDirectory[a.location],a.location);
  const hash=createHash('md5').update(a.file).digest('hex').slice(0,2);
  assert.equal(a.src,'https://archives.bulbagarden.net/media/upload/'+hash[0]+'/'+hash+'/'+encodeURIComponent(a.file));
 }
 const e={name:'Hoenn Route 101',key:'hoenn-route-101',data:{name:'hoenn-route-101'}};
 assert.match(mapMessage(e,'ruby','https://example.com').embeds[0].image.url,/_RS\.png$/);
 assert.match(mapMessage(e,'emerald','https://example.com').embeds[0].image.url,/_E\.png$/);
});

test('classic map expansion preserves exact version membership and distinct floors',()=>{
 for(const game of ['gold','silver','crystal'])for(let n=29;n<=46;n++){
  const key='johto-'+([40,41].includes(n)?'sea-':'')+'route-'+n;
  assert.ok(namesFor('map',game).includes(key),game+' '+key);
 }
 for(const game of ['firered','leafgreen'])for(let n=1;n<=25;n++){
  const key='kanto-'+([19,20,21].includes(n)?'sea-':'')+'route-'+n;
  assert.ok(namesFor('map',game).includes(key),game+' '+key);
 }
 assert.equal(mapsFor('ice-path','crystal').length,4);
 assert.equal(mapsFor('ice-path','gold').length,4);
 assert.notEqual(mapsFor('ice-path','crystal')[0].src,mapsFor('ice-path','gold')[0].src);
 assert.equal(mapsFor('saffron-city','firered').filter(a=>a.file.startsWith('Silph_Co_')).length,11);
 assert.equal(mapsFor('cerulean-cave','leafgreen').length,3);
 assert.ok(!namesFor('map','gold').includes('navel-rock'));
 assert.ok(namesFor('map','firered').includes('navel-rock'));
});
