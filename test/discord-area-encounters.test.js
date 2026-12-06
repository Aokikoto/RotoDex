import test from 'node:test';
import assert from 'node:assert/strict';
import {encounterMessage} from '../src/discord-area-encounters.js';
import {readGuideControl,withGuideControls} from '../src/discord-game-picker.js';

const origin='https://example.com',owner='123456789012345678';
const slot=(method,conditions=[],chance=20)=>({
 method:{name:method},min_level:8,max_level:10,chance,condition_values:conditions.map(name=>({name})),
});
const pokemon=(name,id,versions)=>({
 pokemon:{name,url:'https://pokeapi.co/api/v2/pokemon/'+id+'/'},
 version_details:Object.entries(versions).map(([name,encounter_details])=>({version:{name},encounter_details})),
});
const normal=slot('walk',['radio-off']);
const area={key:'johto-route-31-area',name:'Johto Route 31 Area',data:{pokemon_encounters:[
 pokemon('hoothoot',163,{
  heartgold:[normal,normal,slot('walk',['radio-hoenn']),slot('old-rod'),slot('good-rod'),slot('super-rod'),slot('surf')],
  soulsilver:[normal,slot('walk',['radio-hoenn']),slot('walk',['radio-sinnoh'])],
 }),
 pokemon('caterpie',10,{heartgold:[normal]}),
 pokemon('weedle',13,{soulsilver:[normal]}),
]}};

test('the method picker separates radio conditions, fishing rods, and surf from regular slots',()=>{
 const bundle='bundle-hgss';
 const result=withGuideControls(encounterMessage(area,bundle,origin),'encounters',area.key,bundle,owner,origin);
 assert.equal(result.embeds,null);
 assert.equal(result.flags,32768);
 assert.equal(result.components.length,1);
 const [container]=result.components;
 assert.equal(container.type,17);
 const [picker]=container.components.find(component=>component.type===1).components;
 assert.deepEqual(picker.options.map(option=>option.label),[
  'Regular','Surf','Old Rod','Good Rod','Super Rod','Sinnoh Sounds','Hoenn Sounds',
 ]);
 const [caterpie,hoothoot,weedle]=container.components.filter(component=>component.type===9);
 assert.equal(caterpie.accessory.media.url,'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/10.png');
 assert.match(caterpie.components[0].content,/Recorded only in HeartGold for this method/);
 assert.match(weedle.components[0].content,/Recorded only in SoulSilver for this method/);
 assert.match(caterpie.components[0].content,/🟨 \*\*HG\*\*/);
 assert.match(weedle.components[0].content,/⬜ \*\*SS\*\*/);
 assert.match(hoothoot.components[0].content,/\*\*HeartGold\*\*.*40% chance/);
 assert.match(hoothoot.components[0].content,/\*\*SoulSilver\*\*.*20% chance/);

 const data={custom_id:picker.custom_id,values:['radio-hoenn']};
 assert.deepEqual(readGuideControl(data,'2',result,origin),{forbidden:true});
 const selection=readGuideControl(data,owner,result,origin);
 const radio=encounterMessage(area,selection.game,origin,selection.page,selection.filters.method);
 assert.match(radio.embeds[0].description,/Hoenn Sounds · Wednesdays/);
 assert.equal(radio.encounterRows.length,1);
 assert.match(radio.encounterRows[0].details,/HeartGold \/ SoulSilver.*20% chance/);
 const sinnoh=encounterMessage(area,bundle,origin,1,'radio-sinnoh');
 assert.match(sinnoh.embeds[0].description,/Sinnoh Sounds · Thursdays/);
});

test('Route 110 combines each Pokémon’s regular slots across levels',()=>{
 const entry={key:'hoenn-route-110-area',name:'Hoenn Route 110 Area',data:{pokemon_encounters:[
  pokemon('electrike',309,{emerald:[
   {...slot('walk',[],10),min_level:13,max_level:13},
   {...slot('walk',[],20),min_level:12,max_level:12},
  ]}),
  pokemon('gulpin',316,{emerald:[
   {...slot('walk',[],10),min_level:12,max_level:12},
   {...slot('walk',[],5),min_level:13,max_level:13},
  ]}),
 ]}};
 const result=encounterMessage(entry,'bundle-emerald',origin);
 assert.deepEqual(result.encounterRows.map(row=>[row.name,row.details]),[
  ['Electrike','**Emerald** · Lv. 12–13 · 30% chance'],
  ['Gulpin','**Emerald** · Lv. 12–13 · 15% chance'],
 ]);
});

test('Hoenn first partners have a Starter picker separate from later gifts',()=>{
 const entry={key:'hoenn-route-101-area',name:'Hoenn Route 101 Area',data:{pokemon_encounters:[
  pokemon('torchic',255,{'omega-ruby':[slot('gift',[],100)]}),
  pokemon('cyndaquil',155,{'omega-ruby':[slot('gift',['story-progress-hall-of-fame'],100)]}),
 ]}};
 const starter=encounterMessage(entry,'bundle-oras',origin,1,'starter');
 assert.deepEqual(starter.encounterOptions.map(option=>option.label),['Starter','Gift']);
 assert.deepEqual(starter.encounterRows.map(row=>[row.name,row.details]),[['Torchic','**Omega Ruby** · Lv. 8–10']]);
 const gift=encounterMessage(entry,'bundle-oras',origin,1,'gift');
 assert.deepEqual(gift.encounterRows.map(row=>[row.name,row.details]),[['Cyndaquil','**Omega Ruby** · Lv. 8–10 · Story Progress Hall Of Fame']]);
});

test('combined totals preserve distinct conditions, gaps in levels, and missing rates',()=>{
 const day=['time-day','radio-off'];
 const entry={...area,data:{pokemon_encounters:[pokemon('hoothoot',163,{heartgold:[
  {...slot('walk',day,10),min_level:8,max_level:8},
  {...slot('walk',[...day].reverse(),15),min_level:10,max_level:11},
  slot('walk',['time-night','radio-off'],10),
  {...slot('walk',['time-night','radio-off'],null),min_level:12,max_level:14},
  slot('walk',['time-morning','radio-off'],null),
 ]})]}};
 const result=encounterMessage(entry,'bundle-hgss',origin);
 assert.deepEqual(result.encounterRows[0].details.split('\n'),[
  '**HeartGold** · Lv. 8–10 · Rate unavailable · Morning',
  '**HeartGold** · Lv. 8, 10–11 · 25% chance · Day',
  '**HeartGold** · Lv. 8–10, 12–14 · 10% recorded · rate incomplete · Night',
 ]);
});

test('Route 8 combines default-radio slots and folds matching times without adding their rates',()=>{
 const clock=['time-morning','time-day'];
 const pidgeotto=(extra)=>clock.flatMap(time=>[
  {...slot('walk',[time],extra),min_level:17,max_level:17},
  {...slot('walk',[time],20),min_level:19,max_level:19},
  {...slot('walk',[time,'radio-off'],10),min_level:19,max_level:19},
 ]);
 const entry={key:'kanto-route-8-area',name:'Kanto Route 8 Area',data:{pokemon_encounters:[
  pokemon('pidgeotto',17,{heartgold:pidgeotto(35),soulsilver:pidgeotto(5)}),
 ]}};
 const ids={heartgold:'123456789012345678',soulsilver:'123456789012345679'};
 const card=encounterMessage(entry,'bundle-hgss',origin,1,'walk',ids);
 assert.deepEqual(card.encounterRows[0].details.split('\n'),[
  '**HeartGold** <:rd_heartgold:123456789012345678> · Lv. 17, 19 · 65% chance · Morning / Day',
  '**SoulSilver** <:rd_soulsilver:123456789012345679> · Lv. 17, 19 · 35% chance · Morning / Day',
 ]);
});

test('Poké Radar and GBA cartridge conditions remain distinct and method survives pagination',()=>{
 const key='sinnoh-route-202-area',bundle='bundle-dp';
 const methods=[slot('walk',['radar-off']),slot('walk',['radar-on']),slot('walk',['slot2-sapphire']),slot('walk',['swarm-yes'])];
 const entry={key,name:'Sinnoh Route 202 Area',data:{pokemon_encounters:
  Array.from({length:10},(_,index)=>pokemon('fixture-'+index,index+1,{diamond:methods,pearl:methods}))}};
 const result=withGuideControls(encounterMessage(entry,bundle,origin,1,'poke-radar'),'encounters',key,bundle,owner,origin);
 const sections=result.components[0].components;
 assert.match(sections[0].content,/Poké Radar/);
 assert.equal(sections.filter(section=>section.type===9).length,8);
 assert.ok(sections.some(section=>section.content?.includes('Page 1 of 2')));
 const [method,pages]=sections.filter(component=>component.type===1).map(row=>row.components[0]);
 assert.deepEqual(method.options.map(option=>option.label),['Regular','Poké Radar','Swarm','GBA Cartridge']);
 assert.deepEqual(pages.options.map(option=>option.label),['Fixture 0 – Fixture 7','Fixture 8 – Fixture 9']);
 const control=readGuideControl({custom_id:pages.custom_id,values:['2']},owner,result,origin);
 assert.equal(control.page,2);
 assert.equal(control.filters.method,'poke-radar');
 const second=encounterMessage(entry,bundle,origin,control.page,control.filters.method);
 assert.match(second.embeds[0].description,/Page 2 of 2/);
 assert.equal(second.encounterRows.length,2);
 assert.ok(second.encounterRows.every(row=>row.sprite&&row.details.includes('Diamond / Pearl')));
});

test('a large encounter list stays within the component limit with both sets of dropdowns',()=>{
 const key='fixture-area',game='bundle-hgss';
 const extraMethods=Array.from({length:65},(_,index)=>slot('fixture-method-'+index));
 const entry={key,name:'Fixture Area',data:{pokemon_encounters:
  Array.from({length:201},(_,index)=>pokemon('fixture-'+index,index+1,{
   heartgold:index===0?[slot('walk'),...extraMethods]:[slot('walk')],
  })),
 }};
 const result=withGuideControls(encounterMessage(entry,game,origin),'encounters',key,game,owner,origin);
 const count=component=>1+(component.components??[]).reduce((total,child)=>total+count(child),0)
  +(component.accessory?count(component.accessory):0);
 const [container]=result.components;
 assert.ok(count(container)<=40);
 assert.equal(container.components.filter(component=>component.type===9).length,8);
 const menus=container.components.filter(component=>component.type===1).flatMap(row=>row.components);
 assert.deepEqual(menus.map(menu=>menu.options.length),[25,25,16,2,25]);
 assert.ok(menus.every(menu=>menu.type===3));
});

test('long encounter conditions paginate before reaching the total text limit',()=>{
 const key='fixture-area',game='bundle-hgss';
 const conditions=Array.from({length:6},(_,index)=>slot('walk',['fixture-condition-'+index+'-'+'detail'.repeat(16)]));
 const entry={key,name:'Fixture Area',data:{pokemon_encounters:
  Array.from({length:10},(_,index)=>pokemon('fixture-'+index,index+1,{heartgold:conditions}))}};
 const first=withGuideControls(encounterMessage(entry,game,origin),'encounters',key,game,owner,origin);
 const [container]=first.components;
 assert.ok(container.components.filter(component=>component.type===9).length<8);
 const pageMenu=container.components.at(-1).components[0];
 assert.ok(pageMenu.options.length>1);
 const textSize=component=>(component.content?.length??0)+(component.components??[]).reduce((sum,child)=>sum+textSize(child),0);
 let total=0;
 for(const option of pageMenu.options){
  const page=withGuideControls(encounterMessage(entry,game,origin,Number(option.value)),'encounters',key,game,owner,origin);
  assert.ok(textSize(page.components[0])<=4000);
  total+=page.components[0].components.filter(component=>component.type===9).length;
 }
 assert.equal(total,10);
});
