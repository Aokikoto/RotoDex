import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import test from 'node:test';import assert from 'node:assert/strict';import {mapsFor,mapAssets} from '../public/map-assets.js';test('maps respect game labels and preserve provenance',()=>{assert.ok(mapsFor('mauville-city','emerald').some(x=>x.id==='mauville-emerald'));assert.ok(!mapsFor('mauville-city','ruby').some(x=>x.id==='mauville-emerald'));assert.ok(mapsFor('mauville-city','oras').some(a=>a.id==='mauville-oras-inside'));assert.equal(mapsFor('other','oras').length,0);assert.ok(mapAssets.every(x=>x.source&&x.contributor&&x.basis));});
test('registry works across regions',()=>{assert.equal(mapsFor('pallet-town','frlg').length,1);assert.ok(mapsFor('goldenrod-city','hgss').some(a=>a.id==='goldenrod-hgss'));assert.equal(mapsFor('hoenn-route-110','rse').filter(a=>!a.kind).length,2);assert.equal(mapsFor('pallet-town','oras').length,0);});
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
 const route19=mapsFor('kanto-sea-route-19').filter(a=>!a.kind);
 assert.equal(route19.filter(a=>mapSupportsGame(a,'yellow')).length,1);
 assert.equal(route19.filter(a=>mapSupportsGame(a,'red')).length,1);
 assert.notEqual(route19.find(a=>mapSupportsGame(a,'yellow')).src,route19.find(a=>mapSupportsGame(a,'red')).src);
 assert.ok(!namesFor('map','ruby').includes('artisan-cave'));
});
test('expanded maps retain canonical location keys, unique IDs and correct file URL paths',()=>{
 assert.equal(new Set(mapAssets.map(a=>a.id)).size,mapAssets.length);
 for(const a of mapAssets.filter(a=>a.versions)){
  assert.ok(worldDirectory[a.location],a.location);
  if(a.archive==='Serebii.net Pokéarth'){
   assert.match(a.src,/^https:\/\/www\.serebii\.net\/pokearth\/maps\/[a-z0-9-]+\/\d+(?:-gym)?\.(?:png|jpg)$/);
   assert.match(a.source,/^https:\/\/www\.serebii\.net\/pokearth\/[^?#]+\.shtml$/);
   assert.equal(new URL(a.src).pathname.split('/').at(-1),a.file);
   assert.equal(a.areaView,true);
   continue;
  }
  const hash=createHash('md5').update(a.file).digest('hex').slice(0,2);
  const name=encodeURIComponent(a.file);
  const path=hash[0]+'/'+hash+'/'+name;
  const resize=a.src.match(/\/(\d+px)-[^/]+$/)?.[1];
  assert.equal(a.src,'https://archives.bulbagarden.net/media/upload/'+(resize?'thumb/'+path+'/'+resize+'-'+name:path));
 }
 const e={name:'Hoenn Route 101',key:'hoenn-route-101',data:{name:'hoenn-route-101'}};
 assert.match(mapMessage(e,'ruby','https://example.com').embeds[0].image.url,/_RS\.png$/);
 assert.match(mapMessage(e,'emerald','https://example.com').embeds[0].image.url,/hoenn-th\/1\.png$/);
 assert.ok(mapsFor(e.key,'emerald').some(asset=>asset.file.endsWith('_E.png')));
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
 const crystalFloors=mapsFor('ice-path','crystal').filter(a=>!a.kind);
 const goldFloors=mapsFor('ice-path','gold').filter(a=>!a.kind);
 assert.equal(crystalFloors.length,4);
 assert.equal(goldFloors.length,4);
 assert.notEqual(crystalFloors[0].src,goldFloors[0].src);
 assert.equal(mapsFor('saffron-city','firered').filter(a=>a.file.startsWith('Silph_Co_')).length,11);
 assert.equal(mapsFor('cerulean-cave','leafgreen').filter(a=>!a.kind).length,3);
 assert.ok(!namesFor('map','gold').includes('navel-rock'));
 assert.ok(namesFor('map','firered').includes('navel-rock'));
});

test('Sinnoh maps preserve release variants, interiors and special area floors',()=>{
 for(const game of ['diamond','pearl','platinum'])for(let n=201;n<=230;n++){
  if(n===224&&game==='platinum')continue; // Exact Platinum layout is unresolved.
  const key='sinnoh-'+([220,223,226,230].includes(n)?'sea-':'')+'route-'+n;
  assert.ok(namesFor('map',game).includes(key),game+' '+key);
 }
 assert.match(mapsFor('sinnoh-route-202','diamond')[0].file,/_DP\.png$/);
 assert.match(mapsFor('sinnoh-route-202','platinum').find(a=>!a.kind).file,/_Pt\.png$/);
 assert.equal(mapsFor('canalave-city','pearl').filter(a=>a.title.startsWith('Canalave Gym')).length,4);
 assert.equal(mapsFor('distortion-world','diamond').length,0);
 assert.ok(mapsFor('distortion-world','platinum').some(a=>a.title==='Distortion World B4F lower'));
 assert.ok(mapsFor('distortion-world','platinum').some(a=>a.title==='Distortion World B4F upper'));
 assert.equal(mapsFor('sinnoh-route-224','diamond').some(a=>a.title.includes('Oaks Letter')),false);
});

test('Sinnoh landmark maps distinguish Spear Pillar releases and tunnel progression',()=>{
 for(const [game,code] of [['diamond','D'],['pearl','P'],['platinum','Pt']]){
  assert.deepEqual(mapsFor('spear-pillar',game).filter(a=>!a.kind).map(a=>a.file),['Spear_Pillar_'+code+'.png']);
  assert.equal(mapsFor('snowpoint-temple',game).filter(a=>!a.kind).length,6);
  assert.deepEqual(mapsFor('maniac-tunnel',game).filter(a=>!a.kind).map(a=>a.title),['Maniac Tunnel 26-28']);
  assert.deepEqual(mapsFor('ruin-maniac-cave',game).filter(a=>!a.kind).map(a=>a.title),['Maniac Tunnel 0-9','Maniac Tunnel 10-25']);
 }
});

test('HeartGold and SoulSilver map filters preserve numbered routes and conditional chambers',()=>{
 for(const game of ['heartgold','soulsilver']){
  for(let n=29;n<=48;n++){
   const key='johto-'+([40,41].includes(n)?'sea-':'')+'route-'+n;
   assert.ok(namesFor('map',game).includes(key),game+' '+key);
  }
  for(let n=1;n<=28;n++){
   if(n===23)continue;
   const key='kanto-'+([19,20,21].includes(n)?'sea-':'')+'route-'+n;
   assert.ok(namesFor('map',game).includes(key),game+' '+key);
  }
  assert.equal(mapsFor('johto-safari-zone',game).filter(a=>!a.kind).length,12);
  assert.equal(mapsFor('lake-of-rage',game).filter(a=>!a.kind).length,2);
  assert.equal(mapsFor('slowpoke-well',game).filter(a=>a.title.includes('B')).length,2);
 }
 assert.deepEqual(mapsFor('embedded-tower','heartgold').filter(a=>!a.kind).map(a=>a.title),[
  'Embedded Tower Kyogre','Embedded Tower Rayquaza',
 ]);
 assert.deepEqual(mapsFor('embedded-tower','soulsilver').filter(a=>!a.kind).map(a=>a.title),[
  'Embedded Tower Groudon','Embedded Tower Rayquaza',
 ]);
 assert.ok(!mapsFor('embedded-tower','crystal').length);
});

test('Unova map lookups distinguish sequel variants, floors and seasonal layouts',()=>{
 for(const game of ['black','white']){
  const choices=namesFor('map',game);
  for(let n=1;n<=18;n++)assert.ok(choices.includes('unova-route-'+n),game+' '+n);
  assert.ok(!choices.includes('unova-route-19'));
  assert.ok(!choices.includes('unova-victory-road-2'));
 }
 for(const [game,suffix] of [['black-2','B2'],['white-2','W2']]){
  assert.deepEqual(mapsFor('unova-route-4',game).filter(a=>a.kind!=='locator').map(a=>a.file),['Unova_Route_4_'+suffix+'.png']);
  assert.equal(mapsFor('reversal-mountain',game).filter(a=>a.file.endsWith('_'+suffix+'.png')).length,2);
  assert.ok(namesFor('map',game).includes('unova-victory-road-2'));
  assert.equal(mapsFor('unova-victory-road',game).length,0);
 }
 assert.equal(mapsFor('white-forest','black').length,0);
 assert.ok(mapsFor('white-forest','white-2').length);
 assert.ok(mapsFor('dragonspiral-tower','black').some(a=>a.title==='Dragonspiral Tower 7F'));
 assert.ok(mapsFor('unova-route-1','white').some(a=>a.title==='Unova Route 1 Winter'));
});

test('later-region maps keep edition filters, tide states and modern location links',()=>{
 assert.equal(mapsFor('team-aqua-hideout','omega-ruby').length,0);
 assert.ok(mapsFor('team-aqua-hideout','alpha-sapphire').some(a=>a.title.includes('B1F')));
 assert.ok(mapsFor('shoal-cave','omega-ruby').some(a=>a.title.includes('high tide')));
 assert.ok(mapsFor('shoal-cave','omega-ruby').some(a=>a.title.includes('low tide')));
 for(const game of ['x','y'])for(let n=1;n<=22;n++){
  assert.ok(namesFor('map',game).includes('kalos-route-'+n));
 }
 assert.equal(mapsFor('team-rockets-castle','sun').length,0);
 assert.ok(mapsFor('team-rockets-castle','ultra-moon').some(a=>a.title.includes('Lysandre')));
 assert.deepEqual(mapsFor('galar','shield').map(a=>a.file),['Galar_Sh.png']);
 assert.deepEqual(mapsFor('galar','sword').map(a=>a.file),['Galar_Sw_DLC.png']);
 for(let zone=1;zone<=20;zone++){
  const gallery=mapsFor('legends-za-wild-zone-'+zone,'legends-za');
  assert.match(gallery[0].file,new RegExp('^Wild_Zone_'+zone+'_ZA\\.(?:jpg|png)$'));
  assert.equal(gallery[0].areaView,true);
  assert.ok(gallery.some(asset=>asset.kind==='locator'));
 }
});

test('Game Boy layouts retain Japanese Cerulean Cave variants and Advance version distinctions',()=>{
 for(const release of ['red-japan','green-japan','blue-japan','yellow']){
  const cave=mapsFor('cerulean-cave',release);
  const suffix={ 'red-japan':'RG', 'green-japan':'RG', 'blue-japan':'RB', yellow:'Y' }[release];
  assert.equal(cave.length,3);
  assert.ok(cave.every(a=>a.file.endsWith('_'+suffix+'.png')));
 }
 assert.ok(namesFor('map','blue-japan').includes('kanto-sea-route-19'));
 assert.equal(mapsFor('team-magma-hideout','sapphire').length,0);
 assert.ok(mapsFor('team-magma-hideout','ruby').length);
 assert.ok(mapsFor('magma-hideout','emerald').length);
 assert.equal(mapsFor('seafoam-islands','firered').filter(a=>a.file.includes('_FRLG.')).length,5);
});

test('DLC locators render inline and stay tied to the documented release',()=>{
 const game='the-isle-of-armor-sword';
 const key='soothing-wetlands';
 const entry={name:'Soothing Wetlands',key,data:{name:key}};
 const assets=mapsFor(key,game);
 assert.equal(assets.length,1);
 assert.equal(assets[0].kind,'locator');
 assert.equal(mapsFor(key,'sword').length,0);
 const map=mapMessage(entry,game,'https://example.com').embeds[0];
 assert.match(map.title,/Location on the region map/);
 assert.match(map.description,/The in-game map highlights Soothing Wetlands/);
 assert.equal(map.image.url,assets[0].src);
});

test('the map audit counts locators and in-game views separately from layouts',()=>{
 const script=fileURLToPath(new URL('../scripts/audit-map-coverage.mjs',import.meta.url));
 const report=JSON.parse(execFileSync(process.execPath,[script,'--json'],{encoding:'utf8'}));
 const sword=report.find(r=>r.game==='the-isle-of-armor-sword');
 assert.ok(sword.locatorOnly.includes('soothing-wetlands'));
 assert.ok(sword.missing.includes('soothing-wetlands'));
 assert.ok(!sword.empty.includes('soothing-wetlands'));
 const red=report.find(r=>r.game==='red');
 assert.ok(!red.missing.includes('cerulean-cave'));
 assert.ok(!red.missing.includes('rocket-hideout'));
 const letsGo=report.find(r=>r.game==='lets-go-pikachu');
 assert.ok(letsGo.viewOnly.includes('rocket-hideout'));
 assert.ok(letsGo.viewOnly.includes('silph-co'));
 assert.ok(letsGo.missing.includes('silph-co'));
 assert.ok(!letsGo.empty.includes('silph-co'));
 assert.equal(red.inventoryComplete,false);
});

test('Alola locators fill version gaps alongside existing layouts',()=>{
 const sun=mapsFor('alola-route-2','sun');
 const ultraSun=mapsFor('alola-route-2','ultra-sun');
 assert.ok(sun.some(a=>a.file==='Alola_Route_2_SM.png'));
 assert.deepEqual(ultraSun.map(a=>[a.file,a.kind]),[['Alola_Route_2_Map.png','locator']]);
 assert.ok(mapsFor('alola-route-14','ultra-moon').some(a=>a.kind==='locator'));
 assert.equal(mapsFor('lake-of-the-sunne','ultra-moon').length,0);
});

test('shared layouts resolve under both the location and the documented subarea',()=>{
 const chamber=mapsFor('guidance-chamber','white-2');
 assert.deepEqual(chamber.map(a=>a.file),['Mistralton_Cave_3F_B2W2.png']);
 assert.ok(mapsFor('mistralton-cave','white-2').includes(chamber[0]));
 assert.ok(namesFor('map','black').includes('guidance-chamber'));
 const route14=mapsFor('kanto-route-14','red-japan');
 assert.deepEqual(route14.map(a=>a.file),['RG_Route_14_15_Map.png']);
 assert.ok(mapsFor('kanto-route-15','red-japan').includes(route14[0]));
 assert.ok(!mapsFor('kanto-route-15','blue-japan').includes(route14[0]));
});

test('Johto floors and Platinum event layouts retain their release filters',()=>{
 assert.equal(mapsFor('whirl-islands','crystal').filter(a=>!a.kind).length,9);
 assert.equal(mapsFor('kanto-victory-road-1','gold').filter(a=>!a.kind).length,3);
 assert.deepEqual(mapsFor('violet-city','gold').filter(a=>a.title==='Violet City').map(a=>a.file),['Violet_City_GS.png']);
 assert.deepEqual(mapsFor('violet-city','crystal').filter(a=>a.title==='Violet City').map(a=>a.file),['Violet_City_C.png']);
 assert.ok(mapsFor('newmoon-island','platinum').every(a=>a.note.includes('Member Card')));
 assert.equal(mapsFor('newmoon-island','pearl').length,0);
});

test('reviewed maps keep distinct hideouts, headquarters layouts and League rooms in their own games',()=>{
 assert.equal(mapsFor('rocket-hideout','red').filter(a=>!a.kind).length,4);
 assert.equal(mapsFor('rocket-hideout','leafgreen').length,4);
 assert.equal(mapsFor('rocket-hideout','heartgold').length,0);
 assert.equal(mapsFor('team-rocket-hq','heartgold').length,3);
 assert.equal(mapsFor('silph-co','lets-go-eevee').length,11);
 assert.ok(mapsFor('galactic-hq','platinum').some(asset=>asset.file==='Galactic_HQ_Hall_Pt.png'));
 assert.ok(mapsFor('galactic-hq','diamond').every(asset=>!asset.file.endsWith('_Pt.png')));
 assert.ok(mapsFor('galactic-warehouse','pearl').some(asset=>asset.file==='Galactic_Warehouse_B2F_DP.png'));
 assert.equal(mapsFor('galactic-warehouse','platinum').some(asset=>asset.file==='Galactic_Warehouse_B2F_DP.png'),false);
 assert.ok(mapsFor('unova-pokemon-league','white').some(asset=>asset.file==='Caitlin_Room_BW.png'));
 assert.ok(mapsFor('unova-pokemon-league','white-2').some(asset=>asset.file==='Caitlin_Room_B2W2.png'));
 assert.ok(mapsFor('mossdeep-space-center','emerald').some(asset=>asset.file==='Mossdeep_City_Space_Center_2F_RSE.png'));
 assert.ok(mapsFor('team-magma-hideout','emerald').some(asset=>asset.file==='Magma_Hideout_4F_E.png'));
 assert.ok(mapsFor('sinnoh-route-230','pearl').some(asset=>asset.file==='Sinnoh_Route_230_DP.png'));
});

test('3D-era galleries distinguish full layouts from reference views and keep DLC membership',()=>{
 assert.deepEqual(mapsFor('lysandre-labs','x').filter(asset=>!asset.kind).map(asset=>asset.file),
  [1,2,3].map(floor=>'XY_Lysandre_Labs_B'+floor+'F.png'));
 assert.deepEqual(mapsFor('lysandre-labs','legends-za').map(asset=>asset.file),
  [1,2,3].map(floor=>'ZA_Lysandre_Labs_B'+floor+'F.png'));
 const sewers=mapsFor('the-sewers-main-access','legends-za');
 assert.equal(sewers.length,2);
 assert.ok(sewers.every(asset=>!asset.kind));
 assert.equal(mapsFor('the-sewers-main-access','mega-dimension').length,0);
 assert.ok(mapsFor('terarium','the-indigo-disk-violet').some(asset=>asset.file==='Blueberry_Academy.png'&&!asset.kind));
 assert.equal(mapsFor('terarium','violet').length,0);
 assert.ok(mapsFor('master-dojo','the-isle-of-armor-shield').some(asset=>asset.kind==='view'));
 assert.equal(mapsFor('master-dojo','shield').length,0);
 assert.ok(mapsFor('pokemon-tower','lets-go-pikachu').every(asset=>asset.kind==='view'));
 assert.equal(mapsFor('pokemon-tower','lets-go-pikachu').length,7);
 assert.ok(mapsFor('royal-avenue','sun').some(asset=>asset.title==='Royal Avenue'&&!asset.kind));
 assert.ok(mapsFor('hyperspace-lumiose','mega-dimension').some(asset=>/Jaune Sector 1/.test(asset.title)));
 assert.deepEqual(mapsFor('naranja-academy','scarlet').map(asset=>asset.file),[
  'Naranja_Academy.png',
  'Paldea_Naranja_and_Uva_Academy_Map.png',
 ]);
 assert.equal(mapsFor('naranja-academy','violet').length,0);
 assert.equal(mapsFor('uva-academy','scarlet').length,0);
 assert.equal(mapsFor('pokemon-mansion','lets-go-eevee').length,6);
 assert.ok(mapsFor('east-province-area-three','violet').some(asset=>asset.kind==='view'));
 assert.ok(mapsFor('ultra-space-wilds','ultra-sun').every(asset=>asset.kind==='view'));
 assert.ok(mapsFor('nature-sanctuary','white-2').some(asset=>asset.file==='Nature_Preserve_Summer_B2W2.png'));
});

test('locators keep provenance, release membership and broader area labels',()=>{
 const locators=(key,game)=>mapsFor(key,game).filter(asset=>asset.kind==='locator');
 assert.ok(locators('pallet-town','heartgold').some(asset=>asset.file==='Kanto_Pallet_Town_Map.png'));
 assert.deepEqual(locators('pallet-town','firered'),[]);
 assert.deepEqual(locators('sinnoh-pokemon-league','diamond'),[]);
 assert.ok(locators('sinnoh-pokemon-league','platinum').some(asset=>asset.file==='Sinnoh_Pokémon_League_Map.png'));
 assert.equal(locators('area-zero-underdepths','scarlet').length,0);
 assert.equal(locators('area-zero-underdepths','the-indigo-disk-violet')[0].contextOnly,true);
 assert.equal(locators('cortondo-gym','scarlet')[0].location,'cortondo');
 assert.equal(mapsFor('paldea','scarlet')[0].file,'Paldea.png');
 assert.equal(mapsFor('mesagoza','violet')[0].file,'NM_SV_Mesagoza.jpg');
 assert.ok(mapsFor('mesagoza','violet').some(asset=>asset.file==='Uva_Academy.png'));
 assert.ok(!mapsFor('mesagoza','violet').some(asset=>asset.file==='Naranja_Academy.png'));
});

test('older gameplay screenshots open first in their documented versions',()=>{
 for(const [location,edition,image] of [
  ['pallet-town','red','kanto-rby/29.png'],
  ['pallet-town','crystal','kanto2nd/29.png'],
  ['new-bark-town','heartgold','johto-hgss/19.png'],
  ['twinleaf-town','platinum','sinnoh-pt/31.png'],
  ['aspertia-city','black-2','unova/72.png'],
  ['vaniville-town','x','kalos/23.jpg'],
 ]){
  const [cover]=mapsFor(location,edition);
  assert.equal(cover?.areaView,true);
  assert.ok(cover.src.endsWith(image),location);
 }
 assert.ok(mapsFor('twinleaf-town','diamond').every(a=>!a.src.includes('/sinnoh-pt/')));
 assert.ok(mapsFor('unova-victory-road','black').some(a=>a.src.endsWith('/unova/47.png')));
 assert.ok(mapsFor('unova-victory-road-2','black-2').some(a=>a.src.endsWith('/unova/92.png')));
});

test('Gym and League galleries resolve individual venues, rooms and release variants',()=>{
 const named=mapsFor('violet-gym','crystal');
 assert.equal(named.length,1);
 assert.ok(mapsFor('violet-city','crystal').includes(named[0]));
 assert.equal(mapsFor('pewter-gym','red')[0].file,'Pewter_Gym_RBY.png');
 assert.equal(mapsFor('pewter-gym','red-japan').length,0);
 assert.ok(mapsFor('indigo-plateau','red-japan').some(asset=>asset.title==='Hall of Fame'));
 assert.deepEqual(mapsFor('canalave-gym','pearl').map(asset=>asset.title),
  [1,2,3,4].map(floor=>'Canalave Gym '+floor+'F'));
 assert.ok(mapsFor('hoenn-pokemon-league','ruby').some(asset=>asset.title==='Champion’s room · Steven'));
 assert.ok(mapsFor('hoenn-pokemon-league','emerald').some(asset=>asset.title==='Champion’s room · Wallace'));
 assert.ok(mapsFor('alola-pokemon-league','sun').some(asset=>asset.title==='Hala’s chamber view'));
 assert.ok(mapsFor('alola-pokemon-league','ultra-sun').some(asset=>asset.title==='Molayne’s chamber view'));
 assert.ok(!mapsFor('alola-pokemon-league','ultra-sun').some(asset=>asset.title==='Hala’s chamber view'));
 assert.ok(mapsFor('stow-on-side-gym','shield').some(asset=>asset.file==='Stow-on-Side_Stadium_Sh.png'));
 assert.ok(!mapsFor('stow-on-side-gym','shield').some(asset=>asset.file==='Stow-on-Side_Stadium_Sw.png'));
 assert.ok(mapsFor('cortondo-gym','violet').some(asset=>asset.title.includes('battle court')&&asset.kind==='view'));
 assert.ok(!mapsFor('cortondo-gym','sword').length);
 assert.ok(mapsFor('savanna-plaza','the-indigo-disk-violet').some(asset=>asset.file==='Savanna_Plaza_SV.png'));
 assert.ok(!mapsFor('savanna-plaza','violet').length);
});

test('venue audit distinguishes a room layout, a partial view and a source gap',()=>{
 const script=fileURLToPath(new URL('../scripts/audit-battle-venue-maps.mjs',import.meta.url));
 const rows=JSON.parse(execFileSync(process.execPath,[script,'--json'],{encoding:'utf8'}));
 const status=(game,venue,section)=>rows.find(row=>row.game===game&&row.venue===venue&&row.section===section)?.status;
 assert.equal(status('red','indigo-plateau','Lorelei chamber'),'layout');
 assert.equal(status('pearl','canalave-gym','4F'),'layout');
 assert.equal(status('white-2','unova-pokemon-league','Lobby'),'layout');
 assert.equal(status('lets-go-pikachu','indigo-plateau','Hall of Fame'),'view');
 assert.equal(status('violet','cortondo-gym','Battle court'),'view');
 assert.equal(status('violet','cortondo-gym','Gym reception'),'missing');
 assert.equal(status('sword','wyndon-stadium','Stadium lobby'),'missing');
});

test('regional audit counts each documented pair and keeps outstanding regions visible',()=>{
 const script=fileURLToPath(new URL('../scripts/audit-map-coverage.mjs',import.meta.url));
 const read=(args)=>JSON.parse(execFileSync(process.execPath,[script,'--json',...args],{encoding:'utf8'}));
 const releases=read([]);
 const regions=read(['--regions']);
 for(const field of ['knownLocations','mappedLocations','locatorOnlyCount','viewOnlyCount','emptyCount']){
  const total=rows=>rows.reduce((sum,r)=>sum+r[field],0);
  assert.equal(total(regions),total(releases),field);
 }
 const byRegion=Object.fromEntries(regions.map(row=>[row.region,row]));
 assert.ok(byRegion.kanto.games.includes('heartgold'));
 assert.ok(byRegion.johto.games.includes('heartgold'));
 assert.ok(byRegion['sevii-islands'].games.includes('firered'));
 assert.ok(byRegion.kitakami.games.includes('the-teal-mask-scarlet'));
 assert.ok(byRegion['blueberry-academy'].games.includes('the-indigo-disk-violet'));
 assert.ok(byRegion['hyperspace-lumiose'].games.includes('mega-dimension'));
 assert.ok(regions.every(row=>row.catalogued));
 assert.equal(byRegion.orre,undefined);
 assert.ok(releases.every(({game})=>game!=='colosseum'&&game!=='xd'));
});
