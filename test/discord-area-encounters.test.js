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
 const picker=result.components[0].components[0];
 assert.deepEqual(picker.options.map(option=>option.label),[
  'Regular','Surf','Old Rod','Good Rod','Super Rod','Sinnoh Sounds','Hoenn Sounds',
 ]);
 const [,caterpie,hoothoot,weedle]=result.embeds;
 assert.equal(caterpie.thumbnail.url,'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/10.png');
 assert.match(caterpie.description,/Recorded only in HeartGold for this method/);
 assert.match(weedle.description,/Recorded only in SoulSilver for this method/);
 assert.match(hoothoot.description,/\*\*HeartGold\*\*.*20% per slot \(×2 slots\)/);
 assert.match(hoothoot.description,/\*\*SoulSilver\*\*.*20% per slot · Radio off/);

 const data={custom_id:picker.custom_id,values:['radio-hoenn']};
 assert.deepEqual(readGuideControl(data,'2',result,origin),{forbidden:true});
 const selection=readGuideControl(data,owner,result,origin);
 const radio=encounterMessage(area,selection.game,origin,selection.page,selection.filters.method);
 assert.match(radio.embeds[0].description,/Hoenn Sounds/);
 assert.equal(radio.embeds.length,2);
 assert.match(radio.embeds[1].description,/HeartGold \/ SoulSilver.*20% per slot/);
});

test('Poké Radar and GBA cartridge conditions remain distinct and method survives pagination',()=>{
 const key='sinnoh-route-202-area',bundle='bundle-dp';
 const methods=[slot('walk',['radar-off']),slot('walk',['radar-on']),slot('walk',['slot2-sapphire']),slot('walk',['swarm-yes'])];
 const entry={key,name:'Sinnoh Route 202 Area',data:{pokemon_encounters:
  Array.from({length:7},(_,index)=>pokemon('fixture-'+index,index+1,{diamond:methods,pearl:methods}))}};
 const result=withGuideControls(encounterMessage(entry,bundle,origin,1,'poke-radar'),'encounters',key,bundle,owner,origin);
 assert.match(result.embeds[0].description,/Poké Radar.*\nPage 1 of 2/);
 assert.deepEqual(result.components[0].components[0].options.map(option=>option.label),['Regular','Poké Radar','Swarm','GBA Cartridge']);
 const next=result.components[1].components[1];
 const control=readGuideControl(next,owner,result,origin);
 assert.equal(control.page,2);
 assert.equal(control.filters.method,'poke-radar');
 const second=encounterMessage(entry,bundle,origin,control.page,control.filters.method);
 assert.match(second.embeds[0].description,/Page 2 of 2/);
 assert.equal(second.embeds.length,3);
 assert.ok(second.embeds.slice(1).every(embed=>embed.thumbnail?.url&&embed.description.includes('Diamond / Pearl')));
});
