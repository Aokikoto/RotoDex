import test from 'node:test';
import assert from 'node:assert/strict';
import {mapMessage,guideMessage,encounterMessage,trainerMessage,mapsForGame} from '../src/discord-guides.js';
import {commands,resourceMessage,locationMessage} from '../src/discord.js';
import {guideResult,readGuideControl,withGuideControls} from '../src/discord-game-picker.js';
import {mapAssets} from '../public/map-assets.js';
import {nativeChoices,placesFor} from '../src/discord-autocomplete.js';
import {createEncyclopedia} from '../src/encyclopedia.js';
const origin='https://example.com',entry={name:'Mauville City',category:'location',key:'mauville-city',data:{name:'mauville-city'}};
test('shared maps and trainer moves in Discord',()=>{
 assert.match(mapMessage(entry,'emerald',origin).embeds[0].image.url,/hoenn-th\/41\.png$/);
 assert.ok(mapsForGame(entry.key,'ruby').some(asset=>asset.file==='Mauville_City_RS.png'));
 const rendered=Array.from({length:15},(_,i)=>guideMessage(entry,'oras',origin,i+1)).flatMap(x=>x.placeRows);
 assert.ok(rendered.some(e=>e.title.includes('TM58')));
 const t=trainerMessage('wattson','oras',origin).embeds;
 assert.equal(t.length,4);
 assert.match(t[1].description,/Volt Switch/);
 assert.match(t[0].url,/mauville-city/);
 assert.ok(t.slice(1).every(e=>e.thumbnail?.url));
});
test('commands and encounter rows',()=>{for(const n of ['map','place','encounters','trainer','team'])assert.ok(commands.some(c=>c.name===n));const e={name:'Route',key:'route',data:{pokemon_encounters:[{pokemon:{name:'pikachu'},version_details:[{version:{name:'emerald'},encounter_details:[{method:{name:'walk'},min_level:5,max_level:6,chance:20}]}]}]}};assert.match(encounterMessage(e,'emerald',origin).encounterRows[0].details,/20%/);});
test('no third-party source navigation',()=>{const r=resourceMessage({name:'Potion',category:'item',key:'potion',data:{},source:'https://other.example'},origin);assert.doesNotMatch(r.embeds[0].description,/other\.example/);const e=locationMessage({displayName:'Mew',name:'mew',events:[{games:['scarlet'],title:'Gift',status:'Ended',location:'Menu',details:'Gift',source:'https://other.example'}]},origin,true);assert.doesNotMatch(e.embeds[0].description,/other\.example/);});

test('map menus jump by title across Discord option limits and preserve the game',async()=>{
 const name='secret-base',game='omega-ruby',owner='123456789012345678';
 const location={name:'Secret Base',key:name,data:{name}};
 const api={dex:{lookup:async()=>location}};
 const assets=mapsForGame(name,game);
 const first=withGuideControls(await guideResult(api,'map',name,game,origin),'map',name,game,owner,origin);
 assert.ok(first.components.every(row=>row.type===1&&row.components.length===1));
 const menus=first.components.map(row=>row.components[0]);
 assert.deepEqual(menus.map(menu=>menu.options.length),[25,25,1]);
 assert.ok(menus.every(menu=>menu.type===3));
 assert.deepEqual(menus.flatMap(menu=>menu.options.map(option=>option.value)),assets.map(asset=>asset.id));
 assert.ok(menus.flatMap(menu=>menu.options).every(option=>option.label.length<=100&&option.value.length<=100));
 assert.equal(menus[0].options[0].default,true);

 const last=menus[2].options[0],input={custom_id:menus[2].custom_id,values:[last.value]};
 assert.deepEqual(readGuideControl(input,'2',first,origin),{forbidden:true});
 assert.equal(readGuideControl({...input,values:[]},owner,first,origin),null);
 const control=readGuideControl(input,owner,first,origin);
 assert.equal(control.game,game);
 const selected=await guideResult(api,control.cmd,control.name,control.game,origin,control.page,control.filters);
 assert.equal(selected.embeds[0].title,last.label);
 assert.equal(selected.embeds[0].image.url,assets.at(-1).src);
 assert.match(selected.embeds[0].description,/Map 51 of 51/);

 const final=withGuideControls(selected,'map',name,game,owner,origin);
 assert.equal(final.components[2].components[0].options[0].default,true);
 assert.ok(final.components.every(row=>row.components.every(component=>component.type===3)));
 await assert.rejects(guideResult(api,'map',name,game,origin,1,{mapId:'removed-map'}),{status:404});
});

test('large map galleries use a range picker to reach every floor within Discord row limits',t=>{
 const name='test-floor-picker',game='firered',owner='123456789012345678';
 const location={name:'Test Floors',key:name,data:{name}};
 const floors=Array.from({length:126},(_,index)=>({
  id:'test-floor-'+(index+1),location:name,version:'firered',game:'FireRed',
  title:'Floor '+(index+1),src:origin+'/floor-'+(index+1)+'.png',note:'Floor layout',contributor:'Test',
 }));
 const fixtureStart=mapAssets.length;
 mapAssets.push(...floors);
 t.after(()=>mapAssets.splice(fixtureStart,floors.length));

 const first=withGuideControls(mapMessage(location,game,origin),'map',name,game,owner,origin);
 assert.equal(first.components.length,5);
 assert.ok(first.components.every(row=>row.components.every(component=>component.type===3)));
 const range=first.components[0].components[0];
 assert.deepEqual(range.options.map(option=>option.label),['Floor 1 – Floor 100','Floor 101 – Floor 126']);
 const control=readGuideControl({custom_id:range.custom_id,values:[range.options[1].value]},owner,first,origin);
 const next=withGuideControls(mapMessage(location,game,origin,control.page,control.filters.mapId),'map',name,game,owner,origin);
 assert.equal(next.embeds[0].title,'Floor 101');
 assert.deepEqual(next.components.slice(1).flatMap(row=>row.components[0].options.map(option=>option.value)),floors.slice(100).map(floor=>floor.id));
});

test('a single map keeps its existing embed with no navigation rows',()=>{
 const location={name:'Pallet Town',key:'pallet-town',data:{name:'pallet-town'}};
 const map=withGuideControls(mapMessage(location,'firered',origin),'map',location.key,'firered','1',origin);
 assert.deepEqual(map.components,[]);
 assert.match(map.embeds[0].image.url,/Pallet_Town_FRLG\.png$/);
});

test('Lavaridge Town opens on the town and still links to each applicable Gym floor',async()=>{
 const name='lavaridge-town',owner='123456789012345678';
 const api={dex:{lookup:async()=>assert.fail('Lavaridge resolves from the local gallery')}};
 for(const [game,url] of [
  ['bundle-rs',/Lavaridge_Town_RS\.png$/],
  ['bundle-emerald',/hoenn-th\/44\.png$/],
  ['bundle-oras',/hoenn-oras\/44\.jpg$/],
 ]){
  const options=query=>[{name:'game',value:game},{name:'name',value:query,focused:true}];
  assert.deepEqual(nativeChoices('map',options('Lavaridge')),[{name:'Lavaridge Town',value:name}]);
  assert.deepEqual(nativeChoices('map',options('Lavaridge Gym')),[{name:'Lavaridge Gym',value:'lavaridge-gym'}]);
  const town=withGuideControls(await guideResult(api,'map',name,game,origin),'map',name,game,owner,origin);
  assert.match(town.embeds[0].image.url,url);
  const [picker]=town.components[0].components;
  for(const floor of ['Lavaridge Gym 1F','Lavaridge Gym B1F']){
   assert.equal(picker.options.filter(option=>option.label===floor).length,1);
  }
  const gym=await guideResult(api,'map','lavaridge-gym',game,origin);
  assert.match(gym.embeds[0].title,/^Lavaridge Gym\b/);
  if(game!=='bundle-rs')assert.match(town.embeds[0].footer.text,/Serebii\.net Pokéarth/);
 }
});

test('documented map floors resolve directly and preserve the selected release',async()=>{
 const name='rocket-hideout',game='bundle-frlg',owner='123456789012345678';
 const api={dex:{lookup:async()=>assert.fail('Documented maps should resolve through the local gallery')}};
 const payload=withGuideControls(await guideResult(api,'map',name,game,origin),'map',name,game,owner,origin);
 const [menu]=payload.components[0].components;
 assert.deepEqual(menu.options.map(choice=>choice.label),[1,2,3,4].map(floor=>'Team Rocket Hideout B'+floor+'F'));
 const control=readGuideControl({custom_id:menu.custom_id,values:[menu.options[3].value]},owner,payload,origin);
 const next=await guideResult(api,'map',control.name,control.game,origin,control.page,control.filters);
 assert.match(next.embeds[0].image.url,/Rocket_Hideout_B4F_FRLG\.png$/);
 const letsGo=await guideResult(api,'map','silph-co','bundle-lgpe',origin);
 assert.match(letsGo.embeds[0].description,/In-game screenshot/);
 assert.match(letsGo.embeds[0].image.url,/Silph_Co\._1F_LGPE\.png$/);
});

test('Sinnoh League resolves once per game and its gallery follows room progression',async()=>{
 const name='sinnoh-pokemon-league',owner='123456789012345678';
 const api={dex:{lookup:async()=>assert.fail('The League is in the local gallery')}};
 for(const game of ['bundle-dp','bundle-platinum','bundle-bdsp']){
  const choices=nativeChoices('map',[{name:'game',value:game},{name:'name',value:'Pokémon League',focused:true}]);
  assert.deepEqual(choices,[{name:'Pokémon League',value:name}]);
  const result=await guideResult(api,'map',name,game,origin);
  const message=withGuideControls(result,'map',name,game,owner,origin);
  const [picker]=message.components[0].components;
  const rooms=picker.options.map(option=>option.label).filter(label=>label==='Lobby'||label==='Hall of Fame'||label.endsWith('’s chamber'));
  assert.deepEqual(rooms,['Lobby','Aaron’s chamber','Bertha’s chamber','Flint’s chamber','Lucian’s chamber','Cynthia’s chamber','Hall of Fame']);
  assert.equal(picker.options[0].label,game==='bundle-bdsp'?'Exterior':'Approach view');
  assert.match(message.embeds[0].description,/In-game screenshot/);
  const cynthia=picker.options.find(option=>option.label==='Cynthia’s chamber');
  const control=readGuideControl({custom_id:picker.custom_id,values:[cynthia.value]},owner,message,origin);
  const selected=await guideResult(api,control.cmd,control.name,control.game,origin,control.page,control.filters);
  assert.equal(selected.embeds[0].title,'Sinnoh Pokémon League · Cynthia’s chamber');
 }
});

test('Scarlet and Violet galleries open on the area screenshot and offer the locator and building views',async()=>{
 const name='cortondo',game='bundle-sv',owner='123456789012345678';
 const api={dex:{lookup:async()=>assert.fail('Cortondo is in the local gallery')}};
 const initial=withGuideControls(await guideResult(api,'map',name,game,origin),'map',name,game,owner,origin);
 assert.match(initial.embeds[0].image.url,/\/Cortondo\.png$/);
 const [picker]=initial.components[0].components;
 assert.equal(picker.options[0].description,'In-game screenshot');
 assert.ok(picker.options.some(option=>option.label==='Cortondo Gym exterior view'));
 assert.ok(picker.options.some(option=>option.label==='Cortondo Gym battle court view'));
 const locator=picker.options.find(option=>option.label==='Where on the map · Cortondo');
 assert.equal(locator.description,'In-game map location');
 const control=readGuideControl({custom_id:picker.custom_id,values:[locator.value]},owner,initial,origin);
 const selected=await guideResult(api,control.cmd,control.name,control.game,origin,control.page,control.filters);
 assert.match(selected.embeds[0].image.url,/Paldea_Cortondo_Map\.png$/);
});

test('Gym autocomplete opens its floor picker without loading the parent city',async()=>{
 const game='bundle-dp',name='canalave-gym',owner='123456789012345678';
 const options=[{name:'game',value:game},{name:'name',value:'Canalave Gym',focused:true}];
 assert.deepEqual(nativeChoices('map',options),[{name:'Canalave Gym',value:name}]);
 const api={dex:{lookup:async()=>assert.fail('The Gym is in the local gallery')}};
 const message=withGuideControls(await guideResult(api,'map',name,game,origin),'map',name,game,owner,origin);
 const [picker]=message.components[0].components;
 assert.deepEqual(picker.options.map(option=>option.label),[1,2,3,4].map(floor=>'Canalave Gym '+floor+'F'));
 const control=readGuideControl({custom_id:picker.custom_id,values:[picker.options[2].value]},owner,message,origin);
 const selected=await guideResult(api,'map',control.name,control.game,origin,control.page,control.filters);
 assert.match(selected.embeds[0].image.url,/Canalave_Gym_3F_DPPt\.png$/);
});

test('each FireRed and LeafGreen Silph Co. floor opens from the named location',async()=>{
 const name='Silph Co.',key='silph-co',owner='123456789012345678';
 const dex=createEncyclopedia(async()=>assert.fail('Silph Co. should resolve as a source-backed location'));
 for(const game of ['firered','leafgreen']){
  assert.ok(placesFor(game,{includeMaps:false}).includes(key));
  assert.deepEqual(nativeChoices('map',[{name:'game',value:game},{name:'name',value:name,focused:true}]),[{name,value:key}]);
  const floors=mapsForGame('saffron-city',game).filter(map=>map.file.startsWith('Silph_Co_'));
  assert.deepEqual(mapsForGame(key,game),floors);
  assert.deepEqual(floors.map(map=>map.file),Array.from({length:11},(_,index)=>'Silph_Co_'+(index+1)+'F_FRLG.png'));

  const first=withGuideControls(await guideResult({dex},'map',name,game,origin),'map',name,game,owner,origin);
  assert.equal(new URL(first.embeds[0].url).searchParams.get('key'),key);
  const [picker]=first.components[0].components;
  assert.equal(picker.type,3);
  assert.deepEqual(picker.options.map(option=>option.value),floors.map(floor=>floor.id));
  const control=readGuideControl({custom_id:picker.custom_id,values:[picker.options.at(-1).value]},owner,first,origin);
  const selected=await guideResult({dex},control.cmd,control.name,control.game,origin,control.page,control.filters);
  assert.match(selected.embeds[0].image.url,/Silph_Co_11F_FRLG\.png$/);
 }
 assert.ok(mapsForGame(key,'red').every(map=>map.file.endsWith('_RBY.png')));
});

test('the two original Kanto bundles can each select all 11 source-matched Silph Co. floors',async()=>{
 const name='Silph Co.',key='silph-co',owner='123456789012345678';
 const dex=createEncyclopedia(async()=>assert.fail('Silph Co. is a source-backed location'));
 const releases=['red','blue','yellow','red-japan','blue-japan','green-japan'];
 const files=Array.from({length:11},(_,index)=>'Silph_Co_'+(index+1)+'F_RBY.png');
 for(const game of releases){
  assert.ok(placesFor(game,{includeMaps:false}).includes(key));
  assert.deepEqual(mapsForGame(key,game).map(asset=>asset.file),files);
 }
 for(const bundle of ['bundle-rby','bundle-rbg-jp']){
  assert.deepEqual(nativeChoices('map',[{name:'game',value:bundle},{name:'name',value:name,focused:true}]),[{name,value:key}]);
  const result=withGuideControls(await guideResult({dex},'map',name,bundle,origin),'map',name,bundle,owner,origin);
  const [picker]=result.components[0].components;
  assert.deepEqual(picker.options.map(option=>option.label),files.map((_,index)=>'Silph Co. '+(index+1)+'F'));
  const selection=readGuideControl({custom_id:picker.custom_id,values:[picker.options.at(-1).value]},owner,result,origin);
  assert.equal(selection.game,bundle);
  const selected=await guideResult({dex},selection.cmd,selection.name,selection.game,origin,selection.page,selection.filters);
  assert.match(selected.embeds[0].image.url,/Silph_Co_11F_RBY\.png$/);
 }
});

test('shared layouts reuse their image in each supported bundle with a bundle-specific header',()=>{
 for(const [key,first,second,names] of [
  ['hoenn-route-122','bundle-rs','bundle-emerald',['Ruby/Sapphire','Emerald']],
  ['canalave-city','bundle-dp','bundle-platinum',['Diamond/Pearl','Platinum']],
  ['abyssal-ruins','bundle-bw','bundle-b2w2',['Black/White','Black 2/White 2']],
 ]){
  const alternate=mapsForGame(key,second);
  const shared=mapsForGame(key,first).find(asset=>alternate.includes(asset));
  assert.ok(shared,key);
  const location={name:key,key,data:{name:key}};
  for(const [bundle,name] of [[first,names[0]],[second,names[1]]]){
   const {embeds:[embed]}=mapMessage(location,bundle,origin,1,shared.id);
   assert.equal(embed.image.url,shared.src);
   assert.ok(embed.description.startsWith('Pokémon '+name+' • '));
  }
 }
});

test('floor names stay intact for exclusive locations and expansions are named in embeds',()=>{
 const view=(key,game,withControls=false)=>{
  const location={name:key,key,data:{name:key}};
  const response=mapMessage(location,game,origin);
  return withControls?withGuideControls(response,'map',key,game,'1',origin):response;
 };
 const aqua=view('team-aqua-hideout','bundle-rs',true);
 const options=aqua.components[0].components[0].options;
 assert.deepEqual(options.map(option=>option.label),['Aqua Hideout 1F','Aqua Hideout B1F','Aqua Hideout B2F','Where on the map · Aqua Hideout']);
 assert.ok(options.slice(0,3).every(option=>!option.description));
 assert.match(aqua.embeds[0].description,/Ruby\/Sapphire • Sapphire 🟦 \*\*S\*\*/);
 for(const [key,game,expansion] of [
  ['brawlers-cave','bundle-swsh','The Isle of Armor'],
  ['apple-hills','bundle-sv','The Teal Mask'],
  ['hyperspace-lumiose','bundle-za','Mega Dimension'],
 ]){
  assert.ok(view(key,game).embeds[0].description.includes(expansion),key);
 }
 const galar=view('galar','bundle-swsh',true);
 assert.match(galar.embeds[0].title,/Expansion Pass/);
 assert.ok(galar.components[0].components[0].options.every(option=>!JSON.stringify(option).includes('Expansion Pass')));
 const variants=view('reversal-mountain','bundle-b2w2',true).components[0].components[0].options;
 assert.deepEqual(variants.filter(option=>option.label==='Reversal Mountain 1F').map(option=>option.description),['Black 2','White 2']);
});
