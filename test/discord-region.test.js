import test from 'node:test';
import assert from 'node:assert/strict';
import {regionChoices,regionResult,readRegionControl} from '../src/discord-region.js';
import {mapGameBundles,mapBundleFor} from '../src/map-game-bundles.js';
import {regions} from '../src/region-data.js';
import {regionReleases} from '../src/region-releases.js';

const owner='123456789012345678';
const embedFor=(region,game,release)=>regionResult(region,owner,{regionBundle:'bundle-'+game,regionRelease:release}).embeds[0];
const field=(embed,name)=>embed.fields.find(entry=>entry.name===name)?.value;
const choice=(menu,value)=>({custom_id:menu.custom_id,values:[value]});
const menus=result=>result.components.map(row=>row.components[0]);

test('region autocomplete includes expansion aliases and existing region IDs',()=>{
 assert.deepEqual(regionChoices('terarium'),[{name:'Blueberry Academy',value:'blueberry-academy'}]);
 assert.deepEqual(regionChoices('10'),[{name:'Paldea',value:'paldea'}]);
 assert.equal(regionResult('9',owner).embeds[0].title,'Hisui');
 assert.throws(()=>regionResult('orre',owner),/main-series region/);
});

test('every region menu and release renders within Discord limits and uses the main-series bundles',()=>{
 const playable=new Set();
 const visitedBundles=new Set();
 for(const {value:region} of regionChoices('')){
  const initial=regionResult(region,owner);
  const [game]=menus(initial);
  assert.equal(initial.embeds.length,1);
  assert.ok(field(initial.embeds[0],'Generations'));
  assert.ok(field(initial.embeds[0],'Games'));
  assert.ok(game.options.length>1&&game.options.length<=25);
  assert.equal(game.options[0].value,'overview');
  for(const option of game.options.slice(1)){
   const id=option.value;
   visitedBundles.add(id);
   const selection=readRegionControl(choice(game,id),owner);
   assert.equal(selection.regionKey,region);
   const firstRelease=regionResult(region,owner,selection);
   const [,releaseMenu]=menus(firstRelease);
   const releaseControls=releaseMenu?.options.map(release=>readRegionControl(choice(releaseMenu,release.value),owner))
    ??[selection];
   for(const control of releaseControls){
    assert.ok(control);
    const bundle=mapBundleFor(id);
    const release=control.regionRelease??(regions[region].games[bundle.key].releases??bundle.editions)[0];
    playable.add(release);
    const payload=regionResult(region,owner,control);
    const [embed]=payload.embeds;
    assert.ok(field(embed,'Generation')&&field(embed,'Platform')&&field(embed,'Original Release'));
    assert.ok(embed.fields.every(entry=>entry.value.length<=1024&&entry.name.length<=256));
    assert.ok(embed.fields.map(entry=>entry.name+entry.value).join('').length<5800);
    assert.ok(payload.components.every(row=>row.components[0].type===3));
    if(region!=='ultra-space')assert.ok(embed.image,region+' '+release);
    if(regionReleases[release].cover)assert.equal(embed.thumbnail.url,regionReleases[release].cover);
   }
  }
 }
 assert.deepEqual([...visitedBundles].sort(),mapGameBundles.map(bundle=>bundle.id).sort());
 assert.deepEqual([...playable].sort(),Object.keys(regionReleases).sort());
});

test('region picks distinguish remakes, editions and game-specific league and gym rosters',()=>{
 const kanto=regionResult('kanto',owner).embeds[0];
 assert.equal(field(kanto,'Generations'),'Generation 1 · Generation 2 · Generation 3 · Generation 4 · Generation 7');
 assert.equal(field(embedFor('kanto','rby','yellow'),'Starters'),'Pikachu');
 assert.match(field(embedFor('kanto','hgss','soulsilver'),'Gym Leaders'),/Janine.*Blue/);
 const emerald=embedFor('hoenn','emerald');
 assert.equal(field(emerald,'Champion'),'Wallace');
 assert.match(field(emerald,'Gym Leaders'),/Juan$/);
 assert.match(field(emerald,'Frontier Brains'),/Anabel/);
 const dp=embedFor('sinnoh','dp','pearl');
 const platinum=embedFor('sinnoh','platinum');
 assert.notEqual(dp.image.url,platinum.image.url);
 assert.match(field(platinum,'Gym Leaders'),/Gardenia, Fantina, Maylene/);
 assert.equal(field(embedFor('sinnoh','bdsp'),'Frontier Brains'),undefined);
 const white=embedFor('unova','bw','white');
 assert.match(field(white,'Gym Leaders'),/Iris$/);
 assert.equal(field(white,'Champion'),'Alder');
 assert.equal(field(embedFor('unova','b2w2'),'Champion'),'Iris');
 assert.match(field(embedFor('galar','swsh','shield'),'Gym Leaders'),/Allister.*Melony/);
 assert.equal(field(embedFor('paldea','sv','violet'),'Professor'),'Professor Turo');
 assert.equal(field(embedFor('hisui','pla'),'Champion'),undefined);
 assert.match(embedFor('kalos','za').image.url,/ZA_Lumiose_City_map/);
});

test('HeartGold and SoulSilver show the selected region’s in-game Pokégear map',()=>{
 for(const [region,name,path] of [['johto','Johto','0/04/Johto.png'],['kanto','Kanto','7/78/Kanto.png']]){
  const [game]=menus(regionResult(region,owner));
  const bundle=regionResult(region,owner,readRegionControl(choice(game,'bundle-hgss'),owner));
  assert.match(bundle.embeds[0].description,/HeartGold/);
  const [,release]=menus(bundle);
  for(const edition of ['heartgold','soulsilver']){
   const selection=readRegionControl(choice(release,edition),owner);
   assert.equal(selection.regionRelease,edition);
   const [embed]=regionResult(region,owner,selection).embeds;
   assert.equal(embed.image.url,'https://archives.bulbagarden.net/media/upload/'+path);
   assert.ok(field(embed,'Sources').includes('['+name+' Pokégear Town Map](https://archives.bulbagarden.net/wiki/File:'+name+'.png)'));
  }
 }
});

test('Sevii Islands Town Maps preserve the selected release and island group',()=>{
 const key='sevii-islands';
 const [game]=menus(regionResult(key,owner));
 const fireRed=regionResult(key,owner,readRegionControl(choice(game,'bundle-frlg'),owner));
 const [, , map]=menus(fireRed);
 assert.equal(map.placeholder,'Choose a Town Map');
 assert.deepEqual(map.options.map(option=>option.label),[
  'All seven islands','One, Two and Three Island','Four and Five Island','Six and Seven Island','Navel Rock','Birth Island',
 ]);
 assert.match(fireRed.embeds[0].image.url,/\/Sevii_Islands_map\.png$/);
 for(const [id,path] of [
  ['one-to-three','6/62/Sevii_Islands_1_2_and_3_Town_Map.png'],
  ['four-and-five','b/bb/Sevii_Islands_4_and_5_Town_Map.png'],
  ['six-and-seven','1/19/Sevii_Islands_6_and_7_Town_Map.png'],
  ['navel-rock','c/cb/Sevii_Islands_Navel_Rock_Map.png'],
  ['birth-island','a/ad/Sevii_Islands_Birth_Island_Map.png'],
 ]){
  const selected=readRegionControl(choice(map,id),owner);
  assert.deepEqual(selected,{regionKey:key,regionBundle:'bundle-frlg',regionRelease:'firered',regionMap:id});
  const page=regionResult(key,owner,selected);
  const [embed]=page.embeds;
  assert.equal(embed.image.url,'https://archives.bulbagarden.net/media/upload/'+path);
  assert.ok(field(embed,'Sources').includes('https://archives.bulbagarden.net/wiki/File:'+path.split('/').at(-1)+')'));
  const [,release,selectedMap]=menus(page);
  assert.equal(selectedMap.options.find(option=>option.default).value,id);
  const leafGreen=regionResult(key,owner,readRegionControl(choice(release,'leafgreen'),owner));
  assert.match(leafGreen.embeds[0].description,/LeafGreen/);
  assert.equal(leafGreen.embeds[0].image.url,embed.image.url);
  const leafGreenMap=menus(leafGreen)[2];
  const allIslands=readRegionControl(choice(leafGreenMap,'all-islands'),owner);
  assert.equal(allIslands.regionRelease,'leafgreen');
  assert.match(regionResult(key,owner,allIslands).embeds[0].image.url,/\/Sevii_Islands_map\.png$/);
 }
 assert.deepEqual(readRegionControl(choice(map,'all-islands'),'555'),{forbidden:true});
 assert.equal(readRegionControl(choice(map,'unknown-island'),owner),null);
 assert.equal(readRegionControl(choice({...map,custom_id:map.custom_id.replace('sevii-islands','kanto')},'all-islands'),owner),null);
 const legacyRelease=readRegionControl({custom_id:'rdregion:sevii-islands:'+owner+':release:bundle-frlg',values:['leafgreen']},owner);
 assert.match(regionResult(key,owner,legacyRelease).embeds[0].image.url,/\/Sevii_Islands_map\.png$/);
});

test('expansion controls validate ownership, area and release and support returning to the overview',()=>{
 const [game]=menus(regionResult('kitakami',owner));
 assert.deepEqual(game.options.map(option=>option.value),['overview','bundle-sv']);
 const select=choice(game,'bundle-sv');
 assert.deepEqual(readRegionControl(select,'555'),{forbidden:true});
 assert.equal(readRegionControl(choice(game,'bundle-za'),owner),null);
 const [selectedGame,edition]=menus(regionResult('kitakami',owner,readRegionControl(select,owner)));
 assert.deepEqual(edition.options.map(option=>option.value),['the-teal-mask-scarlet','the-teal-mask-violet']);
 assert.equal(readRegionControl(choice(edition,'the-indigo-disk-violet'),owner),null);
 assert.equal(readRegionControl(choice(edition,'violet'),owner),null);
 const violet=regionResult('kitakami',owner,readRegionControl(choice(edition,'the-teal-mask-violet'),owner)).embeds[0];
 assert.match(violet.description,/Violet · The Teal Mask/);
 assert.match(violet.image.url,/Kitakami\.png$/);
 assert.match(field(violet,'Original Release'),/Sep 13, 2023/);
 const overview=regionResult('kitakami',owner,readRegionControl(choice(selectedGame,'overview'),owner));
 assert.equal(overview.components.length,1);
 assert.ok(field(overview.embeds[0],'Games'));
});
